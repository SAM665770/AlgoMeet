import { randomBytes } from "node:crypto";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import { chatClient, streamClient } from "../lib/stream.js";
import { Session } from "../models/session.model.js";
import { CodeSnapshot } from "../models/codeSnapshot.model.js";
import { isSupportedLanguage } from "../lib/judge0.js";
import { ENV } from "../lib/env.js";
import { findProblem } from "../data/problemTests.js";
import {
  draftScorecard,
  isScorecardConfigured,
  normalizeScorecard,
} from "../lib/scorecard.js";

// ? fields of a user that the frontend needs (clerkId tells host from participant)
const USER_FIELDS = "name profileImage clerkId";
const DURATIONS = [30, 45, 60];
const MAX_SNAPSHOTS_PER_REQUEST = 60;
const MAX_SNAPSHOTS_PER_SESSION = 5000;
const MAX_SCORECARD_DRAFTS = 3;

// ? "host", "participant" or null for this user in this session
const roleIn = (session, userId) => {
  const id = userId.toString();
  const hostId = (session.host?._id || session.host)?.toString();
  const participantId = (session.participant?._id || session.participant)?.toString();
  if (hostId === id) return "host";
  if (participantId === id) return "participant";
  return null;
};

// ? loads a session (or answers 404); host/participant only when `members` is set
const loadSession = async (req, res, { members = false, select = "" } = {}) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ message: "Session Not Found!!!" });
    return null;
  }
  const session = await Session.findById(id).select(select);
  if (!session || (members && !roleIn(session, req.user._id))) {
    res.status(404).json({ message: "Session Not Found!!!" });
    return null;
  }
  return session;
};

export const createSession = asyncHandler(async (req, res) => {
  const { problemTitle, difficulty } = req.body;
  const durationMinutes = DURATIONS.includes(Number(req.body.durationMinutes))
    ? Number(req.body.durationMinutes)
    : 45;
  const focusMode = req.body.focusMode === true;
  // ? private unless the host explicitly makes it public; 12 random bytes can't be guessed
  const inviteCode = req.body.isPrivate === false ? null : randomBytes(12).toString("base64url");
  const userId = req.user._id;
  const clerkId = req.user.clerkId;

  if (!problemTitle || !difficulty)
    return res
      .status(400)
      .json({ message: "ProblemTitle and Difficulty are required!!!" });

  // ! generate a unique callId for Stream video call
  const callId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;

  // ! save session in DB
  const session = await Session.create({
    problemTitle,
    difficulty,
    host: userId,
    callId,
    durationMinutes,
    focusMode,
    inviteCode,
  });

  try {
    // ! create Stream video call
    await streamClient.video.call("default", callId).getOrCreate({
      data: {
        created_by_id: clerkId,
        custom: { problemTitle, difficulty, sessionId: session._id.toString() },
      },
    });

    // ! create Stream Chat messaging
    const channel = chatClient.channel("messaging", callId, {
      name: `${problemTitle} Session`,
      created_by_id: clerkId,
      members: [clerkId],
    });
    await channel.create();
  } catch (err) {
    console.error("Stream setup failed for session", session._id, err);
    // ! rollback DB session if Stream fails
    await Session.findByIdAndDelete(session._id);
    return res.status(500).json({
      message: "Failed to create Stream resources, session rolled back",
    });
  }

  res.status(201).json({ session });
});

// ! close the Stream call and chat, but keep them: deleting the call would also
// ! delete its recordings, and the chat feeds the AI scorecard.
// ? Our DB is the source of truth, so a Stream failure is only logged.
const closeStreamResources = async (callId) => {
  try {
    // ! end the call for everyone (no one can rejoin; recordings are kept)
    await streamClient.video.call("default", callId).end();

    // ! freeze the chat: readable, but no new messages
    await chatClient
      .channel("messaging", callId)
      .updatePartial({ set: { frozen: true } });
  } catch (error) {
    console.log("Error closing Stream resources:", error.message);
  }
};

const STALE_CHECK_EVERY_MS = 60 * 1000;
const EMPTY_FOR_MS = 10 * 60 * 1000;
const MAX_SESSION_MS = 4 * 60 * 60 * 1000;
let lastStaleCheck = 0;
// ? callId -> when this server first saw the call empty (a dropped connection
// ? that rejoins within the window resets it)
const emptySince = new Map();

// ? a session nobody ended: its call has been empty for 10+ minutes, or it's 4+ hours old
const isStale = async (session, now) => {
  const created = new Date(session.createdAt).getTime();
  if (now - created > MAX_SESSION_MS) return true;
  if (now - created < EMPTY_FOR_MS) return false;

  try {
    const { call } = await streamClient.video.call("default", session.callId).get();
    if (call.ended_at) return true;
    if (call.session?.participants?.length) {
      emptySince.delete(session.callId);
      return false;
    }
    // ? empty since: Stream's end time for the call session; the session's creation
    // ? if no one ever joined the call; else when this server first saw it empty
    if (!emptySince.has(session.callId)) emptySince.set(session.callId, now);
    let emptyFrom = emptySince.get(session.callId);
    if (call.session?.ended_at) emptyFrom = new Date(call.session.ended_at).getTime();
    else if (!call.session?.started_at) emptyFrom = created;
    return now - emptyFrom > EMPTY_FOR_MS;
  } catch (error) {
    // ? the call is gone (or Stream is down): keep the session, try again later
    console.log("Stale check failed for session", session._id.toString(), error.message);
    return false;
  }
};

// ! ends sessions that were left open; runs at most once a minute, on lobby loads
const endStaleSessions = async () => {
  const now = Date.now();
  if (now - lastStaleCheck < STALE_CHECK_EVERY_MS) return;
  lastStaleCheck = now;

  const active = await Session.find({ status: "active" }).select("callId createdAt").limit(50);
  const stale = [];
  for (const session of active) {
    if (await isStale(session, now)) stale.push(session);
  }
  // ? forget calls of sessions that were ended normally
  const activeCallIds = new Set(active.map((s) => s.callId));
  for (const callId of emptySince.keys()) {
    if (!activeCallIds.has(callId)) emptySince.delete(callId);
  }

  await Promise.all(
    stale.map(async (session) => {
      // ? only if still active, so it can't race the host's own "End session"
      const ended = await Session.findOneAndUpdate(
        { _id: session._id, status: "active" },
        { status: "completed", endedAt: new Date() },
      );
      emptySince.delete(session.callId);
      if (!ended) return;
      console.log("Ended stale session", session._id.toString());
      await closeStreamResources(session.callId);
    }),
  );
};

export const getActiveSessions = asyncHandler(async (req, res) => {
  try {
    await endStaleSessions();
  } catch (error) {
    // ? clean-up must never break the lobby
    console.error("Stale session clean-up failed:", error);
  }

  const userId = req.user._id;
  // ! public sessions, plus private ones this user is already in
  // ? { inviteCode: null } also matches sessions created before invite links
  const sessions = await Session.find({
    status: "active",
    $or: [{ inviteCode: null }, { host: userId }, { participant: userId }],
  })
    .select("+inviteCode")
    .populate("host", USER_FIELDS)
    .populate("participant", USER_FIELDS) // ? to show FULL and "Rejoin"
    .sort({ createdAt: -1 })
    .limit(20);

  // ? say whether it's private, never the code itself
  res.status(200).json({
    sessions: sessions.map((s) => {
      const { inviteCode, ...rest } = s.toObject();
      return { ...rest, isPrivate: !!inviteCode };
    }),
  });
});

export const getMyRecentSessions = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // ! get session where user is either 'host' or 'participant'
  const sessions = await Session.find({
    status: "completed",
    $or: [{ host: userId }, { participant: userId }],
  })
    .sort({ createdAt: -1 })
    .limit(20);

  res.status(200).json({ sessions });
});

export const getSessionById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // ? a malformed id would make Mongoose throw a CastError (500): answer 404
  if (!mongoose.isValidObjectId(id))
    return res.status(404).json({ message: "Session Not Found!!!" });

  const session = await Session.findById(id)
    .select("+notes +scorecard +focusEvents +inviteCode +submissions.hiddenDetails")
    .populate("host", USER_FIELDS)
    .populate("participant", USER_FIELDS);

  if (!session)
    return res.status(404).json({ message: "Session Not Found!!!" });

  const role = roleIn(session, req.user._id);

  // ! a private session is invisible without its invite link (same 404 as a
  // ! missing one, so nobody can tell it exists)
  if (!role && session.inviteCode && req.query.invite !== session.inviteCode)
    return res.status(404).json({ message: "Session Not Found!!!" });

  // ! notes, scorecard, focus alerts and the invite code are the host's alone
  const result = session.toObject();
  result.isPrivate = !!session.inviteCode;
  if (role !== "host") {
    delete result.notes;
    delete result.scorecard;
    delete result.focusEvents;
    delete result.inviteCode;
  }
  // ! hidden tests' details: the host always; the candidate only once the
  // ! session is over, so they can learn from it; never anyone else
  const seesHidden =
    role === "host" || (role === "participant" && session.status !== "active");
  if (!seesHidden) {
    for (const submission of result.submissions || []) delete submission.hiddenDetails;
  }

  // ? serverNow lets the timer use the server's clock, not a laptop's drifting one
  res.status(200).json({
    session: result,
    serverNow: Date.now(),
    scorecardEnabled: isScorecardConfigured(),
  });
});

export const joinSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const clerkId = req.user.clerkId;

  if (!mongoose.isValidObjectId(id))
    return res.status(404).json({ message: "Session Not Found!!!" });

  // ? the invite code from the link, if any (a missing one must never match
  // ? "anything": Mongoose drops undefined filters)
  const invite = typeof req.body?.invite === "string" ? req.body.invite : "";

  // ! single atomic operation — find and update only if all conditions pass
  const session = await Session.findOneAndUpdate(
    {
      _id: id,
      status: "active", // must be active session
      participant: null, // must have no participant yet
      host: { $ne: userId }, // user cannot join their own session
      // ! public, or private with the right invite code
      $or: [{ inviteCode: null }, ...(invite ? [{ inviteCode: invite }] : [])],
    },
    { participant: userId, startedAt: new Date() }, // ? the timer starts now
    { returnDocument: "after" }, // return the updated document
  );

  // ! if null — session not found, full, ended, or user is the host
  if (!session) {
    // ? the candidate coming back: the seat is already theirs, so this is a
    // ? rejoin, not an error (the timer keeps its original start)
    const mine = await Session.findOne({ _id: id, status: "active", participant: userId });
    if (mine) return res.status(200).json({ session: mine });

    return res
      .status(400)
      .json({ message: "Session not found, full, or already ended" });
  }

  const channel = chatClient.channel("messaging", session.callId);
  await channel.addMembers([clerkId]);

  res.status(200).json({ session });
});

export const endSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  if (!mongoose.isValidObjectId(id))
    return res.status(404).json({ message: "Session Not Found!!!" });

  const session = await Session.findById(id);

  if (!session)
    return res.status(404).json({ message: "Session Not Found!!!" });

  if (session.host.toString() !== userId.toString())
    return res.status(403).json({ message: "Only host can end the session" });

  if (session.status === "completed")
    return res.status(400).json({ message: "Session has already ended!!!" });

  // ! await the save before touching Stream resources
  session.status = "completed";
  session.endedAt = new Date();
  await session.save();

  await closeStreamResources(session.callId);

  // ! send success response
  res.status(200).json({ message: "Session ended successfully" });
});

// ! private interviewer notes (host only), saved as they type
export const updateNotes = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, { members: true });
  if (!session) return;
  if (roleIn(session, req.user._id) !== "host")
    return res.status(403).json({ message: "Only the host can write notes" });

  const notes = typeof req.body.notes === "string" ? req.body.notes : "";
  if (notes.length > 20000)
    return res.status(413).json({ message: "Notes are too long" });

  await Session.updateOne({ _id: session._id }, { notes });
  res.status(200).json({ message: "Notes saved" });
});

const FOCUS_TYPES = ["tab", "window", "fullscreen-exit"];
const MAX_FOCUS_EVENTS = 200;
const MAX_AWAY_MS = 6 * 60 * 60 * 1000;

// ! focus mode: the candidate's browser reports leaving the tab or fullscreen
// ? sent when they come back, with how long they were away; the time is the
// ? server's (now - away), so a wrong laptop clock doesn't matter
export const addFocusEvent = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, { members: true });
  if (!session) return;
  if (roleIn(session, req.user._id) !== "participant")
    return res.status(403).json({ message: "Only the candidate's focus is tracked" });
  if (!session.focusMode)
    return res.status(400).json({ message: "Focus mode is off for this session" });

  // ? the last report can arrive just after the host ends the session
  const endedLongAgo =
    session.status === "completed" &&
    Date.now() - new Date(session.endedAt || session.updatedAt).getTime() > 2 * 60 * 1000;
  if (endedLongAgo)
    return res.status(400).json({ message: "Session has already ended!!!" });

  const { type } = req.body;
  if (!FOCUS_TYPES.includes(type))
    return res.status(400).json({ message: "Unknown focus event" });

  const away = Number(req.body.durationMs);
  const durationMs =
    type === "fullscreen-exit" || !Number.isFinite(away)
      ? 0
      : Math.min(Math.max(0, Math.round(away)), MAX_AWAY_MS);

  await Session.updateOne(
    { _id: session._id },
    {
      $push: {
        focusEvents: {
          $each: [{ type, at: new Date(Date.now() - durationMs), durationMs }],
          $slice: -MAX_FOCUS_EVENTS,
        },
      },
    },
  );
  res.status(201).json({ message: "Focus event saved" });
});

// ! code replay: each person's browser sends its own edits in small batches
export const saveSnapshots = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, { members: true });
  if (!session) return;

  // ? the last batch can arrive just after the host ends the session
  const endedLongAgo =
    session.status === "completed" &&
    Date.now() - new Date(session.endedAt || session.updatedAt).getTime() > 2 * 60 * 1000;
  if (endedLongAgo)
    return res.status(400).json({ message: "Session has already ended!!!" });

  const incoming = Array.isArray(req.body.snapshots) ? req.body.snapshots : [];
  if (incoming.length > MAX_SNAPSHOTS_PER_REQUEST)
    return res.status(413).json({ message: "Too many snapshots in one request" });

  const stored = await CodeSnapshot.countDocuments({ session: session._id });
  if (stored + incoming.length > MAX_SNAPSHOTS_PER_SESSION)
    return res.status(200).json({ saved: 0, message: "Replay limit reached" });

  const now = Date.now();
  const earliest = new Date(session.createdAt).getTime();
  const docs = incoming
    .filter(
      (s) =>
        typeof s?.code === "string" &&
        s.code.length <= 20000 &&
        isSupportedLanguage(s.language),
    )
    .map((s) => {
      // ? trust the browser's time only within the session's lifetime
      const at = Number(s.at);
      const valid = Number.isFinite(at) && at >= earliest && at <= now + 60 * 1000;
      return {
        session: session._id,
        author: req.user.clerkId,
        at: new Date(valid ? at : now),
        code: s.code,
        language: s.language,
      };
    });

  if (docs.length) await CodeSnapshot.insertMany(docs);
  res.status(201).json({ saved: docs.length });
});

export const getReplay = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, { members: true });
  if (!session) return;

  const snapshots = await CodeSnapshot.find({ session: session._id })
    .sort({ at: 1 })
    .limit(MAX_SNAPSHOTS_PER_SESSION)
    .select("author at code language -_id")
    .lean();

  res.status(200).json({ snapshots });
});

// ! recordings stay with Stream; links are signed and expire, so fetch fresh ones
export const getRecordings = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, { members: true });
  if (!session) return;

  try {
    const { recordings } = await streamClient.video
      .call("default", session.callId)
      .listRecordings();
    res.status(200).json({
      recordings: (recordings || []).map((r) => ({
        filename: r.filename,
        url: r.url,
        startTime: r.start_time,
        endTime: r.end_time,
      })),
    });
  } catch (error) {
    // ? sessions ended before recordings were kept had their call deleted
    console.log("Error listing recordings:", error.message);
    res.status(200).json({ recordings: [] });
  }
});

// ? the chat as "Name: message" lines (empty if the channel is gone)
const chatTranscript = async (callId) => {
  try {
    const { messages = [] } = await chatClient
      .channel("messaging", callId)
      .query({ messages: { limit: 100 } });
    return messages
      .filter((m) => m.text && m.type === "regular")
      .map((m) => `${m.user?.name || "Someone"}: ${m.text.slice(0, 500)}`);
  } catch (error) {
    console.log("Error reading chat for scorecard:", error.message);
    return [];
  }
};

// ! AI scorecard: Gemini drafts it, the host edits and saves it
export const generateScorecard = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, {
    members: true,
    select: "+notes +scorecardGenerations",
  });
  if (!session) return;
  if (roleIn(session, req.user._id) !== "host")
    return res.status(403).json({ message: "Only the host can create the scorecard" });

  if (!isScorecardConfigured())
    return res
      .status(503)
      .json({ message: "The AI scorecard isn't set up yet (no GEMINI_API_KEY)." });

  if (session.scorecardGenerations >= MAX_SCORECARD_DRAFTS)
    return res.status(429).json({
      message: `You can draft at most ${MAX_SCORECARD_DRAFTS} AI scorecards per session.`,
    });

  const problem = findProblem({ title: session.problemTitle });
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  // ! the final code is the newest replay snapshot (whoever typed it)
  const latest = await CodeSnapshot.findOne({ session: session._id })
    .sort({ at: -1 })
    .lean();
  if (!latest)
    return res.status(400).json({ message: "No code was written in this session yet." });

  // ? count the attempt before calling the AI, so failures still use one up
  await Session.updateOne({ _id: session._id }, { $inc: { scorecardGenerations: 1 } });

  let draft;
  try {
    draft = await draftScorecard({
      problem,
      code: latest.code,
      language: latest.language,
      submission: session.submissions.at(-1),
      chat: await chatTranscript(session.callId),
      notes: session.notes,
      durationMinutes: session.durationMinutes,
    });
  } catch (error) {
    console.error("Scorecard draft failed:", error);
    return res
      .status(502)
      .json({ message: "The AI couldn't draft a scorecard. Try again in a minute." });
  }

  const scorecard = {
    ...draft,
    status: "draft",
    model: ENV.GEMINI_MODEL,
    generatedAt: new Date(),
  };
  await Session.updateOne({ _id: session._id }, { scorecard });

  res.status(200).json({
    scorecard,
    draftsLeft: MAX_SCORECARD_DRAFTS - session.scorecardGenerations - 1,
  });
});

export const saveScorecard = asyncHandler(async (req, res) => {
  const session = await loadSession(req, res, { members: true, select: "+scorecard" });
  if (!session) return;
  if (roleIn(session, req.user._id) !== "host")
    return res.status(403).json({ message: "Only the host can save the scorecard" });

  // ? the same limits as the AI's output; the interviewer's edit becomes final
  const scorecard = {
    ...normalizeScorecard(req.body.scorecard),
    status: "final",
    model: session.scorecard?.model,
    generatedAt: session.scorecard?.generatedAt,
  };
  await Session.updateOne({ _id: session._id }, { scorecard });

  res.status(200).json({ scorecard });
});

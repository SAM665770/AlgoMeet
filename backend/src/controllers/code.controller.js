import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import { isSupportedLanguage, runOnJudge0 } from "../lib/judge0.js";
import { buildTestProgram, gradeOutput } from "../lib/testHarness.js";
import { findProblem } from "../data/problemTests.js";
import { Session } from "../models/session.model.js";
import { Progress } from "../models/progress.model.js";

const MAX_CODE_LENGTH = 20000; // characters
const RUNS_PER_MINUTE = 10;

// ? simple in-memory rate limit per user: the public Judge0 instance is shared,
// ? so one user can't flood it. (With several servers this would move to Redis.)
const recentRuns = new Map(); // clerkId -> timestamps of runs in the last minute

const isRateLimited = (userId) => {
  const now = Date.now();
  const runs = (recentRuns.get(userId) || []).filter((t) => now - t < 60000);
  if (runs.length >= RUNS_PER_MINUTE) {
    recentRuns.set(userId, runs);
    return true;
  }
  runs.push(now);
  recentRuns.set(userId, runs);
  return false;
};

// ? the same checks for Run and Submit; returns an error response or null
const rejectCode = (req, res) => {
  const { language, code } = req.body;

  if (!isSupportedLanguage(language))
    return res.status(400).json({ message: `Unsupported language: ${language}` });

  if (typeof code !== "string" || !code.trim())
    return res.status(400).json({ message: "Code is required!!!" });

  if (code.length > MAX_CODE_LENGTH)
    return res.status(413).json({ message: "Code is too long" });

  if (isRateLimited(req.user.clerkId))
    return res
      .status(429)
      .json({ message: "Too many runs, wait a minute and try again" });

  return null;
};

const runnerError = (error) =>
  error.name === "TimeoutError"
    ? "The code runner took too long to answer. Try again."
    : "Failed to run the code. Try again.";

export const runCode = asyncHandler(async (req, res) => {
  if (rejectCode(req, res)) return;
  const { language, code } = req.body;

  try {
    const result = await runOnJudge0(language, code);
    res.status(200).json(result);
  } catch (error) {
    console.log("Error running code:", error.message);
    res.status(200).json({ success: false, error: runnerError(error) });
  }
});

// ! Submit: run the code against the problem's server-side tests (hidden ones
// ! included). In a session, the result is saved for the report and the scorecard.
export const submitCode = asyncHandler(async (req, res) => {
  const { language, code, problemId, sessionId } = req.body;

  const problem = findProblem({ id: problemId });
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  // ? only the session's host or participant can add to it
  let session = null;
  if (sessionId) {
    if (!mongoose.isValidObjectId(sessionId))
      return res.status(404).json({ message: "Session Not Found!!!" });
    session = await Session.findById(sessionId);
    const me = req.user._id.toString();
    if (
      !session ||
      (session.host.toString() !== me && session.participant?.toString() !== me)
    )
      return res.status(404).json({ message: "Session Not Found!!!" });
  }

  if (rejectCode(req, res)) return;

  const built = buildTestProgram(language, code, problem);
  let submission;
  let hiddenDetails;
  // ? false when the runner itself failed: that isn't the user's attempt
  let graded = true;

  if (built.error) {
    submission = { passed: 0, results: [], error: built.error };
  } else {
    try {
      const run = await runOnJudge0(language, built.source);
      const graded = gradeOutput(run.output, problem);
      const { results, ownOutput } = graded;
      hiddenDetails = graded.hiddenDetails;
      submission = {
        passed: results.filter((r) => r.passed).length,
        results,
        // ? a compile error or time limit applies to the whole program
        error: run.success ? "" : run.error,
        ownOutput,
        time: run.time,
        memory: run.memory,
      };
    } catch (error) {
      console.log("Error submitting code:", error.message);
      submission = { passed: 0, results: [], error: runnerError(error) };
      graded = false;
    }
  }

  submission = {
    ...submission,
    by: req.user.clerkId,
    language,
    total: problem.tests.length,
    createdAt: new Date(),
  };

  if (session) {
    // ? keep the newest 20; $slice drops the oldest. The candidate's own debug
    // ? prints are shown live but not stored.
    // ? hidden tests' details are saved for the interviewer's report, never
    // ? returned here: the person submitting is usually the candidate
    const toSave = { ...submission, ...(hiddenDetails ? { hiddenDetails } : {}) };
    delete toSave.ownOutput;
    await Session.updateOne(
      { _id: session._id },
      { $push: { submissions: { $each: [toSave], $slice: -20 } } },
    );
  }

  if (!session && graded)
    await recordProgress(req.user._id, problem.id, submission.passed === submission.total);

  res.status(200).json({ submission });
});

// ? solo practice only. A failure here is logged, never shown: the submission
// ? result matters more than the solved mark.
const recordProgress = async (userId, problemId, accepted) => {
  try {
    await Progress.updateOne(
      { user: userId, problemId },
      { $inc: { attempts: 1 } },
      { upsert: true },
    );
    // ? the solved:false filter keeps the first solve date
    if (accepted)
      await Progress.updateOne(
        { user: userId, problemId, solved: false },
        { $set: { solved: true, solvedAt: new Date() } },
      );
  } catch (error) {
    console.log("Error saving progress:", error.message);
  }
};

// ? the signed-in user's practice progress, for the problem list
export const getProgress = asyncHandler(async (req, res) => {
  const progress = await Progress.find({ user: req.user._id })
    .select("problemId solved solvedAt attempts -_id")
    .lean();
  res.status(200).json({ progress });
});

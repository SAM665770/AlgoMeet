import mongoose from "mongoose";

// ? one "Submit" against the server-side test cases
const submissionSchema = new mongoose.Schema(
  {
    by: { type: String, required: true }, // ? clerkId
    language: { type: String, required: true },
    passed: { type: Number, required: true },
    total: { type: Number, required: true },
    results: { type: Array, default: [] }, // ? per test: passed, error; samples also input/expected/actual
    // ! hidden tests' input / expected / actual: for the report (the host's, and the
    // ! candidate's after the session ends), never during it.
    // ! select: false, so no query returns it unless it asks for it
    hiddenDetails: { type: Array, default: undefined, select: false },
    error: { type: String, default: "" }, // ? compile error or runner failure
    time: { type: Number, default: null }, // ? CPU seconds
    memory: { type: Number, default: null }, // ? KB
  },
  { _id: false, timestamps: { createdAt: true, updatedAt: false } },
);

const scoreSchema = new mongoose.Schema(
  { score: { type: Number, min: 1, max: 5 }, reason: String },
  { _id: false },
);

// ! drafted by AI, then reviewed and saved by the interviewer
const scorecardSchema = new mongoose.Schema(
  {
    recommendation: {
      type: String,
      enum: ["strong_hire", "hire", "lean_hire", "lean_no_hire", "no_hire"],
    },
    summary: String,
    scores: {
      correctness: scoreSchema,
      complexity: scoreSchema,
      codeQuality: scoreSchema,
      communication: scoreSchema,
    },
    timeComplexity: String,
    spaceComplexity: String,
    strengths: [String],
    concerns: [String],
    followUpQuestions: [String],
    status: { type: String, enum: ["draft", "final"], default: "draft" },
    model: String, // ? which AI model drafted it
    generatedAt: Date,
  },
  { _id: false, timestamps: { createdAt: false, updatedAt: true } },
);

// ? focus mode: the candidate left the tab or window, or left fullscreen
const focusEventSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["tab", "window", "fullscreen-exit"], required: true },
    at: { type: Date, required: true }, // ? server time when it started
    durationMs: { type: Number, default: 0 }, // ? how long they were away (0 for fullscreen-exit)
  },
  { _id: false },
);

const sessionSchema = new mongoose.Schema(
  {
    problemTitle: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
    // stream video callId
    callId: {
      type: String,
      default: "",
    },
    // ! timer: chosen by the host; starts when the partner joins
    durationMinutes: {
      type: Number,
      enum: [30, 45, 60],
      default: 45,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    // ! private sessions: only someone with the invite link (?invite=<code>) can
    // ! see or join; null = public (shown in everyone's lobby, like old sessions)
    inviteCode: {
      type: String,
      default: null,
      select: false,
    },
    // ! focus mode (chosen by the host): the candidate is asked to stay in
    // ! fullscreen, and leaving the tab is logged for the interviewer
    focusMode: {
      type: Boolean,
      default: false,
    },
    // ? newest last, at most 200; the host sees them live and in the report
    focusEvents: {
      type: [focusEventSchema],
      default: [],
      select: false,
    },
    // ? newest last, at most 20 (older ones are dropped)
    submissions: {
      type: [submissionSchema],
      default: [],
    },
    // ! private to the host: select: false keeps them out of every query
    // ! unless a query asks for them with .select("+notes +scorecard")
    notes: {
      type: String,
      default: "",
      maxlength: 20000,
      select: false,
    },
    scorecard: {
      type: scorecardSchema,
      default: null,
      select: false,
    },
    // ? AI drafts per session are limited (each one costs an API call)
    scorecardGenerations: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  { timestamps: true },
);

export const Session = mongoose.model("Session", sessionSchema);

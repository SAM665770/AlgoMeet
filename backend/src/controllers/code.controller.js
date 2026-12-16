import asyncHandler from "express-async-handler";
import { isSupportedLanguage, runOnJudge0 } from "../lib/judge0.js";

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

export const runCode = asyncHandler(async (req, res) => {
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

  try {
    const result = await runOnJudge0(language, code);
    res.status(200).json(result);
  } catch (error) {
    console.log("Error running code:", error.message);
    res.status(200).json({
      success: false,
      error:
        error.name === "TimeoutError"
          ? "The code runner took too long to answer. Try again."
          : "Failed to run the code. Try again.",
    });
  }
});

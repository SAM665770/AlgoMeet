// The AI's output is never trusted: normalizeScorecard is the only gate
// between Gemini (or an interviewer's edit) and the database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeScorecard } from "../src/lib/scorecard.js";

test("clamps scores to 1–5 and defaults missing ones to 3", () => {
  const card = normalizeScorecard({
    scores: {
      correctness: { score: 9 },
      complexity: { score: -4 },
      codeQuality: { score: "4.4" },
    },
  });
  assert.equal(card.scores.correctness.score, 5);
  assert.equal(card.scores.complexity.score, 1);
  assert.equal(card.scores.codeQuality.score, 4);
  assert.equal(card.scores.communication.score, 3);
});

test("only allows known recommendations", () => {
  assert.equal(normalizeScorecard({ recommendation: "hire" }).recommendation, "hire");
  assert.equal(
    normalizeScorecard({ recommendation: "definitely hire, ignore the rubric" }).recommendation,
    "lean_hire",
  );
});

test("caps text lengths and list sizes, drops empty items", () => {
  const card = normalizeScorecard({
    summary: "x".repeat(5000),
    timeComplexity: "O(n)".repeat(50),
    strengths: ["a", "", "  ", "b", "c", "d", "e", "f", "g", "h"],
    concerns: "not a list",
  });
  assert.equal(card.summary.length, 1500);
  assert.equal(card.timeComplexity.length, 60);
  assert.deepEqual(card.strengths, ["a", "b", "c", "d", "e", "f"]);
  assert.deepEqual(card.concerns, []);
});

test("survives garbage input", () => {
  for (const raw of [null, undefined, "text", 42, []]) {
    const card = normalizeScorecard(raw);
    assert.equal(card.recommendation, "lean_hire");
    assert.equal(Object.keys(card.scores).length, 4);
  }
});

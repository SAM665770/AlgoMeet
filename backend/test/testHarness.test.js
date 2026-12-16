// Unit tests for the test harness: grading rules and program building.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildTestProgram,
  gradeOutput,
  stripPublicClasses,
} from "../src/lib/testHarness.js";

const MARK = "__ALGOMEET_TEST__";

const problem = (extra = {}) => ({
  functionName: "f",
  params: ["int[]"],
  returns: "int[]",
  tests: [
    { args: [[1]], expected: [0, 1], sample: true },
    { args: [[2]], expected: [2, 3] },
  ],
  ...extra,
});

test("grades passing, failing, crashing and missing tests", () => {
  const p = problem({
    tests: [
      { args: [[1]], expected: 1, sample: true },
      { args: [[2]], expected: 2 },
      { args: [[3]], expected: 3 },
      { args: [[4]], expected: 4 },
    ],
  });
  const stdout = [`${MARK}0 1`, `${MARK}1 5`, `${MARK}2 !boom`].join("\n");
  const { results } = gradeOutput(stdout, p);

  assert.deepEqual(results.map((r) => r.passed), [true, false, false, false]);
  assert.equal(results[2].error, "boom");
  assert.match(results[3].error, /stopped before this test/);
});

test("hidden tests never reveal input, expected or actual output", () => {
  const { results } = gradeOutput(`${MARK}0 [0,1]\n${MARK}1 [9,9]`, problem());
  const [sample, hidden] = results;

  assert.deepEqual(sample.input, [[1]]);
  assert.deepEqual(sample.expected, [0, 1]);
  assert.deepEqual(sample.actual, [0, 1]);
  assert.equal(hidden.passed, false);
  for (const key of ["input", "expected", "actual"]) assert.equal(key in hidden, false);
  // ? not even nested somewhere in the results the candidate receives
  assert.equal(JSON.stringify(results).includes("[9,9]"), false);
});

test("hiddenDetails (interviewer's report only) has the hidden tests' answers", () => {
  const p = problem({
    tests: [...problem().tests, { args: [[3]], expected: [4, 5] }],
  });
  const { hiddenDetails } = gradeOutput(`${MARK}0 [0,1]\n${MARK}1 [9,9]\n${MARK}2 !boom`, p);
  const tests = p.tests;
  // ? one entry per hidden test, none for samples
  assert.deepEqual(
    hiddenDetails.map((d) => d.index),
    tests.map((t, i) => (t.sample ? null : i)).filter((i) => i !== null),
  );
  assert.deepEqual(hiddenDetails[0].input, tests[1].args);
  assert.deepEqual(hiddenDetails[0].expected, tests[1].expected);
  assert.deepEqual(hiddenDetails[0].actual, [9, 9]);
  // ? a crashed test has no "actual"
  assert.equal("actual" in hiddenDetails[1], false);
});

test("the candidate's own prints are kept apart from test results", () => {
  const { ownOutput } = gradeOutput(`debug line\n${MARK}0 [0,1]\nmore`, problem());
  assert.equal(ownOutput, "debug line\nmore");
});

test("Windows line endings (\\r\\n) are graded the same", () => {
  const { results, ownOutput } = gradeOutput(`hi\r\n${MARK}0 [0,1]\r\n${MARK}1 [2,3]\r\n`, problem());
  assert.ok(results.every((r) => r.passed));
  assert.equal(ownOutput, "hi");
});

test("unordered: true accepts any order of the list", () => {
  const p = problem({ unordered: true });
  const { results } = gradeOutput(`${MARK}0 [1,0]\n${MARK}1 [3,2]`, p);
  assert.ok(results.every((r) => r.passed));
});

test('unordered: "deep" also ignores order inside the inner lists', () => {
  const p = problem({
    unordered: "deep",
    tests: [{ args: [[1]], expected: [["ate", "eat"], ["bat"]], sample: true }],
  });
  assert.equal(gradeOutput(`${MARK}0 [["bat"],["eat","ate"]]`, p).results[0].passed, true);
  // ? a missing group still fails
  assert.equal(gradeOutput(`${MARK}0 [["bat"]]`, p).results[0].passed, false);
});

test("ordered answers must match exactly", () => {
  const { results } = gradeOutput(`${MARK}0 [1,0]\n${MARK}1 [2,3]`, problem());
  assert.deepEqual(results.map((r) => r.passed), [false, true]);
});

test("Java: rejects a class named Main and a missing method", () => {
  assert.match(buildTestProgram("java", "class Main { }", problem()).error, /Main/);
  assert.match(buildTestProgram("java", "class Solution { }", problem()).error, /f\(/);
});

test("Java: builds literals for every supported type", () => {
  const p = {
    functionName: "g",
    params: ["int", "boolean", "String", "int[]", "char[]", "String[]", "int[][]", "char[][]"],
    returns: "int",
    tests: [{ args: [1, true, 'a"b', [1, 2], ["x"], ["s"], [[1], [2, 3]], [["1", "0"]]], expected: 0 }],
  };
  const { source } = buildTestProgram("java", "class Solution { static int g() { return 0; } }", p);
  for (const literal of [
    'String a2 = "a\\"b";',
    "new int[]{1,2}",
    "new char[]{'x'}",
    'new String[]{"s"}',
    "new int[][]{{1},{2,3}}",
    "new char[][]{{'1','0'}}",
  ]) {
    assert.ok(source.includes(literal), `missing ${literal}`);
  }
});

test("Java: public classes other than Main lose 'public'", () => {
  assert.equal(stripPublicClasses("public class Solution {}"), "class Solution {}");
  assert.equal(stripPublicClasses("public final class Solution {}"), "final class Solution {}");
  assert.equal(stripPublicClasses("public class Main {}"), "public class Main {}");
});

test("unsupported language is an error, not a crash", () => {
  assert.match(buildTestProgram("ruby", "", problem()).error, /Unsupported/);
});

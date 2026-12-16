// Runs known-good (and known-bad) solutions through the real test harness with
// real interpreters: node, python and javac/java. It's the Judge0 path without
// Judge0. A language whose tools aren't installed is skipped, not failed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildTestProgram, gradeOutput } from "../src/lib/testHarness.js";
import { findProblem } from "../src/data/problemTests.js";
import { SOL } from "./fixtures/solutions.js";

const works = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8" }).status === 0;
const python = ["python3", "python"].find((cmd) => works(cmd, ["--version"]));
const hasJava = works("javac", ["-version"]) && works("java", ["-version"]);

const run = (language, source) => {
  const dir = mkdtempSync(join(tmpdir(), "algomeet-"));
  try {
    const opts = { encoding: "utf8", timeout: 30000 };
    if (language === "javascript") {
      writeFileSync(join(dir, "main.js"), source);
      return spawnSync(process.execPath, [join(dir, "main.js")], opts).stdout;
    }
    if (language === "python") {
      writeFileSync(join(dir, "main.py"), source);
      return spawnSync(python, [join(dir, "main.py")], opts).stdout;
    }
    writeFileSync(join(dir, "Main.java"), source);
    const compiled = spawnSync("javac", ["-d", dir, join(dir, "Main.java")], opts);
    if (compiled.status !== 0) return compiled.stderr;
    return spawnSync("java", ["-cp", dir, "Main"], opts).stdout;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

// ? fixtures keep Java as a method; the starter code wraps it in class Solution
const wrap = (language, code) =>
  language === "java" ? `import java.util.*;\n\nclass Solution {\n    ${code}\n}` : code;

const available = { javascript: true, python: !!python, java: hasJava };

for (const [id, solutions] of Object.entries(SOL)) {
  for (const [language, code] of Object.entries(solutions)) {
    test(`${id} (${language}) passes every test`, { skip: !available[language] && `${language} not installed` }, () => {
      const problem = findProblem({ id });
      const { source, error } = buildTestProgram(language, wrap(language, code), problem);
      assert.equal(error, undefined);
      const { results } = gradeOutput(run(language, source), problem);
      const failed = results.filter((r) => !r.passed);
      assert.deepEqual(failed, [], `failed: ${JSON.stringify(failed)}`);
    });
  }
}

test("a wrong answer fails some tests, a crash fails them all", () => {
  const problem = findProblem({ id: "maximum-subarray" });
  const wrong = gradeOutput(
    run("javascript", buildTestProgram("javascript", "function maxSubArray(n) { return n[0]; }", problem).source),
    problem,
  ).results;
  assert.ok(wrong.some((r) => r.passed) && wrong.some((r) => !r.passed));

  const crash = gradeOutput(
    run("javascript", buildTestProgram("javascript", 'function maxSubArray() { throw new Error("boom"); }', problem).source),
    problem,
  ).results;
  assert.ok(crash.every((r) => !r.passed && r.error === "boom"));
});

test("the candidate's own console output doesn't break grading", () => {
  const problem = findProblem({ id: "two-sum" });
  const stdout = run("javascript", buildTestProgram("javascript", SOL["two-sum"].javascript, problem).source);
  const { results, ownOutput } = gradeOutput(stdout, problem);
  assert.ok(results.every((r) => r.passed));
  assert.equal(ownOutput, "my own debug line");
});

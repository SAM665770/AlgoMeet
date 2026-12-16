// The problem catalog: every problem the frontend shows must be gradable on
// the server, and the examples a candidate sees must be the sample tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PROBLEM_TESTS, findProblem } from "../src/data/problemTests.js";
import { MORE_PROBLEMS } from "../../frontend/src/data/moreProblems.js";

const JAVA_TYPES = new Set(["int", "boolean", "String", "int[]", "char[]", "String[]", "int[][]", "char[][]"]);

test("there are 50 problems", () => {
  assert.equal(Object.keys(PROBLEM_TESTS).length, 50);
});

for (const [id, p] of Object.entries(PROBLEM_TESTS)) {
  test(`${id}: well-formed tests`, () => {
    assert.ok(p.title && p.statement && p.functionName, "title, statement, functionName");
    assert.ok(p.tests.some((t) => t.sample), "at least one sample test");
    assert.ok(p.tests.some((t) => !t.sample), "at least one hidden test");
    for (const type of p.params) assert.ok(JAVA_TYPES.has(type), `unsupported param type ${type}`);
    for (const t of p.tests) {
      assert.equal(t.args.length, p.params.length, "args match params");
      assert.ok("expected" in t, "every test has an expected answer");
    }
    if (p.returns === "void") assert.ok(Number.isInteger(p.inPlace), "void needs inPlace");
    assert.equal(findProblem({ title: p.title })?.id, id, "findable by title");
  });
}

for (const [id, fp] of Object.entries(MORE_PROBLEMS)) {
  test(`${id}: frontend examples are the server's sample tests`, () => {
    const server = PROBLEM_TESTS[id];
    assert.ok(server, "server has tests for this problem");
    const samples = server.tests.filter((t) => t.sample);
    assert.equal(samples.length, fp.examples.length);
    samples.forEach((t, i) => assert.equal(JSON.stringify(t.expected), fp.examples[i].output));
    for (const lang of ["javascript", "python", "java"]) {
      assert.ok(fp.starterCode[lang].includes(server.functionName), `${lang} starter defines it`);
    }
  });
}

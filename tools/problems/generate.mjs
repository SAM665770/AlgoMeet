// ! node tools/problems/generate.mjs
// ! Builds the problem data from defs.mjs:
// ! 1. checks every reference solution against its hand-written examples
// ! 2. computes the expected answers of the hidden tests with the reference
// ! 3. writes the frontend data (description, examples, starter code, expected
// !    output for "Run") and the backend tests (for "Submit")
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFS } from "./defs.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---------- grading (same rules as backend/src/lib/testHarness.js) ----------
const byJson = (a, b) => {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  return x < y ? -1 : x > y ? 1 : 0;
};
const sortedList = (list) =>
  typeof list[0] === "number" ? [...list].sort((a, b) => a - b) : [...list].sort(byJson);
const normalize = (value, def) => {
  if (!def.unordered || !Array.isArray(value)) return value;
  if (def.unordered === "deep") {
    return sortedList(value.map((item) => (Array.isArray(item) ? sortedList(item) : item)));
  }
  return sortedList(value);
};
const same = (a, b, def) => JSON.stringify(normalize(a, def)) === JSON.stringify(normalize(b, def));

const run = (def, args) => {
  const copy = clone(args);
  const result = def.solve(...copy);
  return def.returns === "void" ? copy[def.inPlace] : result;
};

// ---------- printing values the way each language prints them ----------
const isList = (type) => type.endsWith("[]") || type.startsWith("List<");

// JavaScript: lists are printed with JSON.stringify, the rest with console.log
const jsShow = (value, type) => (isList(type) ? JSON.stringify(value) : String(value));

// Python's print(): ['a', 'b'], [[1, 2]], True / False
const pyInner = (v) =>
  Array.isArray(v)
    ? `[${v.map(pyInner).join(", ")}]`
    : typeof v === "string"
      ? `'${v}'`
      : typeof v === "boolean"
        ? (v ? "True" : "False")
        : String(v);
const pyShow = (v) => (typeof v === "string" ? v : pyInner(v));
const pyLiteral = (v) =>
  Array.isArray(v)
    ? `[${v.map(pyLiteral).join(", ")}]`
    : typeof v === "string"
      ? JSON.stringify(v)
      : typeof v === "boolean"
        ? (v ? "True" : "False")
        : String(v);

// Java: Arrays.toString / deepToString / List.toString all print [a, b]
const javaShow = (v) => (Array.isArray(v) ? `[${v.map(javaShow).join(", ")}]` : String(v));
const javaChar = (c) => (c === "'" ? "'\\''" : c === "\\" ? "'\\\\'" : `'${c}'`);
const javaLiteral = (type, v) => {
  switch (type) {
    case "int":
    case "boolean":
      return String(v);
    case "String":
      return JSON.stringify(v);
    case "int[]":
      return `new int[]{${v.join(", ")}}`;
    case "char[]":
      return `new char[]{${v.map(javaChar).join(", ")}}`;
    case "String[]":
      return `new String[]{${v.map((s) => JSON.stringify(s)).join(", ")}}`;
    case "int[][]":
      return `new int[][]{${v.map((r) => `{${r.join(", ")}}`).join(", ")}}`;
    case "char[][]":
      return `new char[][]{${v.map((r) => `{${r.map(javaChar).join(", ")}}`).join(", ")}}`;
    default:
      throw new Error(`No Java literal for ${type}`);
  }
};
const javaPrint = (type, expr) =>
  type.endsWith("[][]")
    ? `Arrays.deepToString(${expr})`
    : type.endsWith("[]")
      ? `Arrays.toString(${expr})`
      : expr;
const javaDefault = (type) =>
  ({ int: "0", boolean: "false", String: '""' })[type] ??
  (type.startsWith("List<")
    ? "new ArrayList<>()"
    : type.endsWith("[][]")
      ? `new ${type.slice(0, -4)}[0][]`
      : type.endsWith("[]")
        ? `new ${type.slice(0, -2)}[0]`
        : null);

// ---------- starter code ----------
const expectedNote = (def, shown) => `Expected${def.unordered ? " (any order)" : ""}: ${shown}`;

const starterJs = (def) => {
  const names = def.params.map(([n]) => n).join(", ");
  const lines = def.examples.map((ex, i) => {
    const args = ex.args.map((a) => JSON.stringify(a)).join(", ");
    const type = def.returns === "void" ? def.params[def.inPlace][1] : def.returns;
    const note = `// ${expectedNote(def, jsShow(ex.expected, type))}`;
    if (def.returns === "void") {
      const decl = ex.args.map((a, k) => `const t${i + 1}_${def.params[k][0]} = ${JSON.stringify(a)};`).join("\n");
      const call = `${def.fn}(${def.params.map(([n]) => `t${i + 1}_${n}`).join(", ")});`;
      return `${decl}\n${call}\nconsole.log(JSON.stringify(t${i + 1}_${def.params[def.inPlace][0]})); ${note}`;
    }
    const call = `${def.fn}(${args})`;
    return `console.log(${isList(def.returns) ? `JSON.stringify(${call})` : call}); ${note}`;
  });
  return `function ${def.fn}(${names}) {
  // Write your solution here

}

// Test cases
${lines.join("\n")}`;
};

const starterPython = (def) => {
  const names = def.params.map(([n]) => n).join(", ");
  const lines = def.examples.map((ex, i) => {
    const type = def.returns === "void" ? def.params[def.inPlace][1] : def.returns;
    const note = `  # ${expectedNote(def, pyShow(ex.expected, type))}`;
    if (def.returns === "void") {
      const decl = ex.args.map((a, k) => `t${i + 1}_${def.params[k][0]} = ${pyLiteral(a)}`).join("\n");
      const call = `${def.fn}(${def.params.map(([n]) => `t${i + 1}_${n}`).join(", ")})`;
      return `${decl}\n${call}\nprint(t${i + 1}_${def.params[def.inPlace][0]})${note}`;
    }
    return `print(${def.fn}(${ex.args.map(pyLiteral).join(", ")}))${note}`;
  });
  return `def ${def.fn}(${names}):
    # Write your solution here
    pass

# Test cases
${lines.join("\n")}`;
};

const starterJava = (def) => {
  const params = def.params.map(([n, t]) => `${t} ${n}`).join(", ");
  const ret = def.returns === "void" ? "" : `\n        return ${javaDefault(def.returns)};`;
  const lines = def.examples.map((ex, i) => {
    const note = `// ${expectedNote(def, javaShow(ex.expected))}`;
    if (def.returns === "void") {
      const decl = ex.args
        .map((a, k) => `${def.params[k][1]} t${i + 1}_${def.params[k][0]} = ${javaLiteral(def.params[k][1], a)};`)
        .join("\n        ");
      const call = `${def.fn}(${def.params.map(([n]) => `t${i + 1}_${n}`).join(", ")});`;
      const target = def.params[def.inPlace];
      return `${decl}\n        ${call}\n        System.out.println(${javaPrint(target[1], `t${i + 1}_${target[0]}`)}); ${note}`;
    }
    const call = `${def.fn}(${ex.args.map((a, k) => javaLiteral(def.params[k][1], a)).join(", ")})`;
    return `System.out.println(${javaPrint(def.returns, call)}); ${note}`;
  });
  return `import java.util.*;

class Solution {
    public static ${def.returns} ${def.fn}(${params}) {
        // Write your solution here
        ${ret}
    }

    public static void main(String[] args) {
        ${lines.join("\n        ")}
    }
}`;
};

// ---------- build ----------
const frontend = {};
const backend = {};
const errors = [];

for (const def of DEFS) {
  const outType = def.returns === "void" ? def.params[def.inPlace][1] : def.returns;

  def.examples.forEach((ex, i) => {
    const got = run(def, ex.args);
    if (!same(got, ex.expected, def)) {
      errors.push(`${def.id} example ${i + 1}: reference gives ${JSON.stringify(got)}, example says ${JSON.stringify(ex.expected)}`);
    }
  });

  const hiddenTests = def.hidden.map((args) => ({ args, expected: run(def, args) }));
  const statement = [def.description, ...def.notes].join(" ");

  // ? "Run" compares printed output, which only works when the order is fixed
  const expectedOutput = def.unordered
    ? null
    : {
        javascript: def.examples.map((ex) => jsShow(ex.expected, outType)).join("\n"),
        python: def.examples.map((ex) => pyShow(ex.expected, outType)).join("\n"),
        java: def.examples.map((ex) => javaShow(ex.expected)).join("\n"),
      };

  frontend[def.id] = {
    id: def.id,
    title: def.title,
    difficulty: def.difficulty,
    category: def.category,
    description: { text: def.description, notes: def.notes },
    examples: def.examples.map((ex) => {
      const example = {
        input: ex.args.map((a, k) => `${def.params[k][0]} = ${JSON.stringify(a)}`).join(", "),
        output: JSON.stringify(ex.expected),
      };
      if (ex.explanation) example.explanation = ex.explanation;
      return example;
    }),
    constraints: def.constraints,
    starterCode: { javascript: starterJs(def), python: starterPython(def), java: starterJava(def) },
    expectedOutput,
  };

  const tests = {
    title: def.title,
    statement,
    functionName: def.fn,
    params: def.params.map(([, t]) => t),
    returns: def.returns,
  };
  if (def.inPlace !== undefined) tests.inPlace = def.inPlace;
  if (def.unordered) tests.unordered = def.unordered;
  tests.tests = [
    ...def.examples.map((ex) => ({ args: ex.args, expected: ex.expected, sample: true })),
    ...hiddenTests,
  ];
  backend[def.id] = tests;
}

if (errors.length) {
  console.error(`Reference solutions disagree with the examples:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

const header = `// ! GENERATED by tools/problems/generate.mjs from tools/problems/defs.mjs.
// ! Don't edit by hand: change defs.mjs and run the generator again.
`;
const outputs = {
  "frontend/src/data/moreProblems.js": `${header}\nexport const MORE_PROBLEMS = ${JSON.stringify(frontend, null, 2)};\n`,
  "backend/src/data/moreProblemTests.js": `${header}// ? hidden tests: never sent to the browser\n\nexport const MORE_PROBLEM_TESTS = ${JSON.stringify(backend, null, 2)};\n`,
};

// ? --check (CI): fail if the committed files aren't what defs.mjs generates
if (process.argv.includes("--check")) {
  const stale = Object.entries(outputs).filter(([file, content]) => {
    const path = resolve(root, file);
    const current = existsSync(path) ? readFileSync(path, "utf8").replace(/\r\n/g, "\n") : "";
    return current !== content;
  });
  if (stale.length) {
    console.error(
      `Out of date: ${stale.map(([f]) => f).join(", ")}. Run node tools/problems/generate.mjs and commit.`,
    );
    process.exit(1);
  }
  console.log(`Generated files are up to date (${DEFS.length} problems).`);
  process.exit(0);
}

for (const [file, content] of Object.entries(outputs)) writeFileSync(resolve(root, file), content);

const tally = DEFS.reduce((t, d) => ({ ...t, [d.difficulty]: (t[d.difficulty] || 0) + 1 }), {});
console.log(`Generated ${DEFS.length} problems`, tally);

// ! Turns a problem's test cases into a test program appended to the candidate's
// ! code. All tests run in ONE Judge0 submission (one round trip); each prints
// ! "<MARK><index> <json result>" or "<MARK><index> !<error>", and every test is
// ! wrapped in try/catch so one crash doesn't hide the other results.
// ? Results are printed as JSON in every language, so they compare the same way.

const MARK = "__ALGOMEET_TEST__";

// ---------- JavaScript ----------
const buildJavaScript = (code, problem) => {
  const args = JSON.stringify(problem.tests.map((t) => t.args));
  const value = problem.inPlace !== undefined ? `copy[${problem.inPlace}]` : "result";

  return `${code}

;(() => {
  const tests = ${args};
  tests.forEach((args, i) => {
    try {
      const copy = JSON.parse(JSON.stringify(args));
      const result = ${problem.functionName}(...copy);
      const value = ${value};
      console.log("${MARK}" + i + " " + JSON.stringify(value === undefined ? null : value));
    } catch (error) {
      console.log("${MARK}" + i + " !" + (error && error.message ? error.message : String(error)));
    }
  });
})();
`;
};

// ---------- Python ----------
const buildPython = (code, problem) => {
  const args = JSON.stringify(problem.tests.map((t) => t.args));
  const value =
    problem.inPlace !== undefined ? `__am_args[${problem.inPlace}]` : "__am_result";

  return `${code}

import json as __am_json
for __am_i, __am_args in enumerate(__am_json.loads(r'''${args}''')):
    try:
        __am_result = ${problem.functionName}(*__am_args)
        print("${MARK}%d %s" % (__am_i, __am_json.dumps(${value}, separators=(",", ":"))))
    except Exception as __am_error:
        print("${MARK}%d !%s" % (__am_i, __am_error))
`;
};

// ---------- Java ----------
const javaChar = (c) => (c === "'" ? "'\\''" : c === "\\" ? "'\\\\'" : `'${c}'`);

const javaLiteral = (type, value) => {
  switch (type) {
    case "int":
      return String(value);
    case "boolean":
      return String(value);
    case "String":
      return JSON.stringify(value); // ? JSON string escapes are valid Java
    case "int[]":
      return `new int[]{${value.join(",")}}`;
    case "char[]":
      return `new char[]{${value.map(javaChar).join(",")}}`;
    default:
      throw new Error(`Unsupported Java type: ${type}`);
  }
};

// ? Judge0 compiles Main.java, where only a class named Main may be public
export const stripPublicClasses = (code) =>
  code.replace(/\bpublic\s+((?:final\s+|abstract\s+)*class\s+(?!Main\b)\w+)/g, "$1");

// ? the class that declares the function (the starter calls it Solution)
const javaClassWith = (code, functionName) => {
  const method = code.search(new RegExp(`\\b${functionName}\\s*\\(`));
  if (method === -1) return null;
  const classes = [...code.slice(0, method).matchAll(/\bclass\s+(\w+)/g)];
  return classes.length ? classes[classes.length - 1][1] : null;
};

const JAVA_JSON_HELPERS = `
  static String j(int v) { return String.valueOf(v); }
  static String j(boolean v) { return String.valueOf(v); }
  static String q(String s) {
    StringBuilder b = new StringBuilder("\\"");
    for (char c : s.toCharArray()) {
      if (c == '"' || c == '\\\\') b.append('\\\\');
      b.append(c);
    }
    return b.append('"').toString();
  }
  static String j(String v) { return v == null ? "null" : q(v); }
  static String j(int[] a) {
    if (a == null) return "null";
    StringBuilder b = new StringBuilder("[");
    for (int i = 0; i < a.length; i++) { if (i > 0) b.append(','); b.append(a[i]); }
    return b.append(']').toString();
  }
  static String j(char[] a) {
    if (a == null) return "null";
    StringBuilder b = new StringBuilder("[");
    for (int i = 0; i < a.length; i++) { if (i > 0) b.append(','); b.append(q(String.valueOf(a[i]))); }
    return b.append(']').toString();
  }`;

const buildJava = (code, problem) => {
  if (/\bclass\s+Main\b/.test(code)) {
    return { error: "Please don't name a class Main: the test runner uses that name." };
  }
  const owner = javaClassWith(code, problem.functionName);
  if (!owner) {
    return { error: `Couldn't find the method ${problem.functionName}(...) in your code.` };
  }

  const cases = problem.tests
    .map((test, i) => {
      const declarations = test.args
        .map((arg, k) => `${problem.params[k]} a${k} = ${javaLiteral(problem.params[k], arg)};`)
        .join(" ");
      const call = `${owner}.${problem.functionName}(${test.args.map((_, k) => `a${k}`).join(", ")})`;
      const print =
        problem.returns === "void"
          ? `${call}; System.out.println("${MARK}${i} " + j(a${problem.inPlace}));`
          : `System.out.println("${MARK}${i} " + j(${call}));`;
      return `    try { ${declarations} ${print} } catch (Throwable e) { System.out.println("${MARK}${i} !" + e); }`;
    })
    .join("\n");

  return {
    source: `${stripPublicClasses(code)}

class Main {
${JAVA_JSON_HELPERS}

  public static void main(String[] args) {
${cases}
  }
}
`,
  };
};

/**
 * @returns {{ source?: string, error?: string }} the program to run, or why it can't be built
 */
export const buildTestProgram = (language, code, problem) => {
  if (language === "javascript") return { source: buildJavaScript(code, problem) };
  if (language === "python") return { source: buildPython(code, problem) };
  if (language === "java") return buildJava(code, problem);
  return { error: `Unsupported language: ${language}` };
};

// ? answers that may come in any order (Two Sum) are sorted before comparing
const normalize = (value, problem) =>
  problem.unordered && Array.isArray(value) ? [...value].sort((a, b) => a - b) : value;

const sameValue = (actual, expected, problem) =>
  JSON.stringify(normalize(actual, problem)) === JSON.stringify(normalize(expected, problem));

/**
 * Reads the marked lines from the program's output and grades every test.
 * Hidden tests report only passed / failed (and an error message): never their
 * input or expected answer.
 */
export const gradeOutput = (stdout, problem) => {
  const lines = new Map();
  for (const line of (stdout || "").split("\n")) {
    const match = line.match(new RegExp(`^${MARK}(\\d+) (.*)$`));
    if (match) lines.set(Number(match[1]), match[2]);
  }

  const results = problem.tests.map((test, index) => {
    const raw = lines.get(index);
    const result = { index, sample: !!test.sample };

    if (raw === undefined) {
      result.passed = false;
      result.error = "No result: the program stopped before this test.";
    } else if (raw.startsWith("!")) {
      result.passed = false;
      result.error = raw.slice(1).trim().slice(0, 300);
    } else {
      let actual;
      try {
        actual = JSON.parse(raw);
      } catch {
        actual = raw;
      }
      result.passed = sameValue(actual, test.expected, problem);
      if (test.sample) result.actual = actual;
    }

    if (test.sample) {
      result.input = test.args;
      result.expected = test.expected;
    }
    return result;
  });

  // ? whatever the candidate printed themselves (their own debug output)
  const ownOutput = (stdout || "")
    .split("\n")
    .filter((line) => !line.startsWith(MARK))
    .join("\n")
    .trim()
    .slice(0, 2000);

  return { results, ownOutput };
};

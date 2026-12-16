import { ENV } from "./env.js";
import { stripPublicClasses } from "./testHarness.js";

// ! Judge0 language ids (GET https://ce.judge0.com/languages)
const LANGUAGES = {
  javascript: 102, // Node.js 22
  python: 109, // Python 3.13
  java: 91, // JDK 17
};

const TIMEOUT_MS = 20000;

// ? Judge0 compiles Java as Main.java and runs `java Main`, but our starter code
// ? uses `class Solution` (like LeetCode). If there is no Main class, add a tiny
// ? one that calls the class holding `public static void main`.
const prepareJava = (code) => {
  if (/\bclass\s+Main\b/.test(code)) return code;

  const withMain = code.match(
    /class\s+(\w+)[^{]*\{[\s\S]*?public\s+static\s+void\s+main\s*\(/,
  );
  if (!withMain) return code;

  // ? "public class Solution" can't compile in Main.java; drop the "public"
  return `${stripPublicClasses(code)}\n\nclass Main {\n  public static void main(String[] args) throws Exception {\n    ${withMain[1]}.main(args);\n  }\n}\n`;
};

export const isSupportedLanguage = (language) => language in LANGUAGES;

/**
 * Runs code on Judge0 and waits for the result.
 * @returns {Promise<{success: boolean, output?: string, error?: string}>}
 */
export const runOnJudge0 = async (language, code) => {
  const source = language === "java" ? prepareJava(code) : code;

  const headers = { "Content-Type": "application/json" };
  if (ENV.JUDGE0_API_KEY) {
    headers["X-RapidAPI-Key"] = ENV.JUDGE0_API_KEY;
    headers["X-RapidAPI-Host"] = new URL(ENV.JUDGE0_URL).host;
  }

  // ! base64 so non-ASCII characters (and Judge0's own output) survive the trip
  const response = await fetch(
    `${ENV.JUDGE0_URL}/submissions?base64_encoded=true&wait=true`,
    {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        language_id: LANGUAGES[language],
        source_code: Buffer.from(source).toString("base64"),
      }),
    },
  );

  if (!response.ok) {
    return {
      success: false,
      error: `Code runner is unavailable (HTTP ${response.status}). Try again in a moment.`,
    };
  }

  const data = await response.json();
  const decode = (value) =>
    value ? Buffer.from(value, "base64").toString("utf8") : "";

  const stdout = decode(data.stdout);
  // ? compile errors (Java) and runtime errors (all languages) are both failures
  const errors = decode(data.compile_output) || decode(data.stderr);
  // ? status 3 = Accepted; anything else (time limit, runtime error...) failed
  const accepted = data.status?.id === 3;

  // ? CPU seconds and KB, as Judge0 measured them
  const stats = { time: data.time ? Number(data.time) : null, memory: data.memory ?? null };

  if (!accepted || errors) {
    return {
      success: false,
      output: stdout,
      error: errors || data.status?.description || "Execution failed",
      ...stats,
    };
  }

  return { success: true, output: stdout || "No output", ...stats };
};

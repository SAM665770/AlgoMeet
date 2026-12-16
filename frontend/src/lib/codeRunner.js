import { codeApi } from "@/api/sessions";

/**
 * Runs code through our backend (which calls Judge0).
 * Never throws: always returns { success, output?, error? } for the Output panel.
 */
export const executeCode = async (language, code) => {
  try {
    return await codeApi.runCode({ language, code });
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || `Failed to run code: ${error.message}`,
    };
  }
};

// ? compare outputs loosely: ignore blank lines, trailing spaces and spacing
// ? inside arrays, so "[0, 1]" (Java) and "[0,1]" (JS) both match
const normalizeOutput = (output) =>
  output
    .trim()
    .split("\n")
    .map((line) =>
      line
        .trim()
        .replace(/\[\s+/g, "[")
        .replace(/\s+\]/g, "]")
        .replace(/\s*,\s*/g, ","),
    )
    .filter((line) => line.length > 0)
    .join("\n");

export const testsPassed = (actualOutput, expectedOutput) =>
  normalizeOutput(actualOutput || "") === normalizeOutput(expectedOutput || "");

// ! Test cases live on the server: the browser never sees the hidden ones, so a
// ! candidate can't read the answers or print them instead of solving the problem.
// ? Each problem describes its function once; lib/testHarness.js turns that into
// ? a small test program for JavaScript, Python or Java.
//
// - params / returns: types for Java ("int", "int[]", "String", "char[]",
//   "boolean"; "void" when the function changes its input in place)
// - inPlace: index of the argument to check after the call (in-place problems)
// - unordered: the answer may come in any order (sorted before comparing)
// - sample: shown to the candidate with input and expected output; the others
//   are hidden and only reported as passed or failed

import { MORE_PROBLEM_TESTS } from "./moreProblemTests.js";

export const PROBLEM_TESTS = {
  "two-sum": {
    title: "Two Sum",
    statement:
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. Exactly one solution exists; the same element can't be used twice; the answer can be in any order.",
    functionName: "twoSum",
    params: ["int[]", "int"],
    returns: "int[]",
    unordered: true,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], sample: true },
      { args: [[3, 2, 4], 6], expected: [1, 2], sample: true },
      { args: [[3, 3], 6], expected: [0, 1], sample: true },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { args: [[1, 5, 9, 13, 2], 15], expected: [3, 4] },
      { args: [[5, 75, 25], 100], expected: [1, 2] },
    ],
  },

  "reverse-string": {
    title: "Reverse String",
    statement:
      "Write a function that reverses a string given as an array of characters s, in place with O(1) extra memory.",
    functionName: "reverseString",
    params: ["char[]"],
    returns: "void",
    inPlace: 0,
    tests: [
      {
        args: [["h", "e", "l", "l", "o"]],
        expected: ["o", "l", "l", "e", "h"],
        sample: true,
      },
      {
        args: [["H", "a", "n", "n", "a", "h"]],
        expected: ["h", "a", "n", "n", "a", "H"],
        sample: true,
      },
      { args: [["a"]], expected: ["a"] },
      { args: [["a", "b"]], expected: ["b", "a"] },
      { args: [["A", " ", "b", "!"]], expected: ["!", "b", " ", "A"] },
    ],
  },

  "valid-palindrome": {
    title: "Valid Palindrome",
    statement:
      "A phrase is a palindrome if, after converting uppercase letters to lowercase and removing all non-alphanumeric characters, it reads the same forward and backward. Given a string s, return true if it is a palindrome, or false otherwise.",
    functionName: "isPalindrome",
    params: ["String"],
    returns: "boolean",
    tests: [
      { args: ["A man, a plan, a canal: Panama"], expected: true, sample: true },
      { args: ["race a car"], expected: false, sample: true },
      { args: [" "], expected: true, sample: true },
      { args: ["0P"], expected: false },
      { args: ["ab_a"], expected: true },
      { args: ["Was it a car or a cat I saw?"], expected: true },
      { args: ["No lemon, no melon"], expected: true },
      { args: ["abcd"], expected: false },
    ],
  },

  "maximum-subarray": {
    title: "Maximum Subarray",
    statement:
      "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
    functionName: "maxSubArray",
    params: ["int[]"],
    returns: "int",
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, sample: true },
      { args: [[1]], expected: 1, sample: true },
      { args: [[5, 4, -1, 7, 8]], expected: 23, sample: true },
      { args: [[-1]], expected: -1 },
      { args: [[-2, -1]], expected: -1 },
      { args: [[8, -19, 5, -4, 20]], expected: 21 },
      { args: [[1, 2, 3, 4]], expected: 10 },
    ],
  },

  "container-with-most-water": {
    title: "Container With Most Water",
    statement:
      "Given an integer array height, where line i goes from (i, 0) to (i, height[i]), find two lines that with the x-axis form a container holding the most water, and return that maximum amount.",
    functionName: "maxArea",
    params: ["int[]"],
    returns: "int",
    tests: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49, sample: true },
      { args: [[1, 1]], expected: 1, sample: true },
      { args: [[4, 3, 2, 1, 4]], expected: 16 },
      { args: [[1, 2, 1]], expected: 2 },
      { args: [[1, 2, 4, 3]], expected: 4 },
      { args: [[2, 3, 10, 5, 7, 8, 9]], expected: 36 },
    ],
  },
  ...MORE_PROBLEM_TESTS,
};

// ? sessions store the problem's title, so look problems up by either
export const findProblem = ({ id, title }) =>
  (id && PROBLEM_TESTS[id] && { id, ...PROBLEM_TESTS[id] }) ||
  Object.entries(PROBLEM_TESTS)
    .map(([problemId, problem]) => ({ id: problemId, ...problem }))
    .find((problem) => problem.title === title) ||
  null;

// ! The source of truth for the generated problems. Edit this file, then run
// !   node tools/problems/generate.mjs
// ! which checks every reference solution against the examples, computes the
// ! hidden tests' expected answers, and writes:
// !   frontend/src/data/moreProblems.js       (description, examples, starter code)
// !   backend/src/data/moreProblemTests.js    (sample + hidden tests for Submit)
//
// Fields:
// - params: [name, Java type]; types: int, boolean, String, int[], char[],
//   String[], int[][], char[][]
// - returns: Java type, or "void" with inPlace = index of the argument to check
// - unordered: true = answer list in any order; "deep" = inner lists too
// - examples: shown to the candidate (sample tests); expected written by hand
// - hidden: arguments only; expected comes from solve()
// - solve: reference solution in JavaScript (never shipped to the browser)

const counts = (s) => {
  const m = new Map();
  for (const c of s) m.set(c, (m.get(c) || 0) + 1);
  return m;
};

export const DEFS = [
  // ======================= EASY =======================
  {
    id: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    category: "Array • Greedy",
    description:
      "You are given an array prices where prices[i] is the price of a stock on day i. Choose one day to buy and a later day to sell. Return the maximum profit you can make, or 0 if no profit is possible.",
    notes: [],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    fn: "maxProfit",
    params: [["prices", "int[]"]],
    returns: "int",
    examples: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5, explanation: "Buy on day 2 (price 1) and sell on day 5 (price 6): 6 - 1 = 5." },
      { args: [[7, 6, 4, 3, 1]], expected: 0, explanation: "Prices only fall, so no profit is possible." },
    ],
    hidden: [[[1]], [[2, 4, 1]], [[3, 3, 3]], [[1, 2, 3, 4, 5]], [[2, 1, 2, 1, 0, 1, 2]]],
    solve: (prices) => {
      let min = Infinity;
      let best = 0;
      for (const p of prices) {
        min = Math.min(min, p);
        best = Math.max(best, p - min);
      }
      return best;
    },
  },
  {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "Easy",
    category: "Array • Hash Table",
    description:
      "Given an integer array nums, return true if any value appears at least twice in the array, and false if every element is distinct.",
    notes: [],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i] ≤ 10⁹"],
    fn: "containsDuplicate",
    params: [["nums", "int[]"]],
    returns: "boolean",
    examples: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3, 4]], expected: false },
      { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
    ],
    hidden: [[[1]], [[-1, -1]], [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]], [[5, 4, 3, 2, 1, 5]]],
    solve: (nums) => new Set(nums).size !== nums.length,
  },
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "Easy",
    category: "String • Hash Table",
    description:
      "Given two strings s and t, return true if t is an anagram of s (uses exactly the same letters, the same number of times), and false otherwise.",
    notes: [],
    constraints: ["1 ≤ s.length, t.length ≤ 5 * 10⁴", "s and t consist of lowercase English letters"],
    fn: "isAnagram",
    params: [["s", "String"], ["t", "String"]],
    returns: "boolean",
    examples: [
      { args: ["anagram", "nagaram"], expected: true },
      { args: ["rat", "car"], expected: false },
    ],
    hidden: [["a", "a"], ["ab", "a"], ["aacc", "ccac"], ["listen", "silent"], ["abc", "abd"]],
    solve: (s, t) => [...s].sort().join("") === [...t].sort().join(""),
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    category: "String • Stack",
    description:
      "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
    notes: [
      "Open brackets must be closed by the same type of brackets.",
      "Open brackets must be closed in the correct order.",
      "Every close bracket has a corresponding open bracket of the same type.",
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴", "s consists of parentheses only '()[]{}'"],
    fn: "isValid",
    params: [["s", "String"]],
    returns: "boolean",
    examples: [
      { args: ["()"], expected: true },
      { args: ["()[]{}"], expected: true },
      { args: ["(]"], expected: false },
    ],
    hidden: [["([])"], ["([)]"], ["("], ["]"], ["{[()()]}"], ["(("]],
    solve: (s) => {
      const pairs = { ")": "(", "]": "[", "}": "{" };
      const stack = [];
      for (const c of s) {
        if (pairs[c]) {
          if (stack.pop() !== pairs[c]) return false;
        } else stack.push(c);
      }
      return stack.length === 0;
    },
  },
  {
    id: "binary-search",
    title: "Binary Search",
    difficulty: "Easy",
    category: "Array • Binary Search",
    description:
      "Given an array of integers nums sorted in ascending order and an integer target, return the index of target in nums, or -1 if it isn't there.",
    notes: ["You must write an algorithm with O(log n) runtime complexity."],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "All the integers in nums are unique", "nums is sorted in ascending order"],
    fn: "search",
    params: [["nums", "int[]"], ["target", "int"]],
    returns: "int",
    examples: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4, explanation: "9 exists in nums and its index is 4." },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1, explanation: "2 does not exist in nums." },
    ],
    hidden: [[[5], 5], [[5], -5], [[1, 3, 5, 7, 9, 11], 1], [[1, 3, 5, 7, 9, 11], 11], [[2, 4, 6, 8], 7]],
    solve: (nums, target) => nums.indexOf(target),
  },
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: "Easy",
    category: "Math • Dynamic Programming",
    description:
      "You are climbing a staircase that takes n steps to reach the top. Each time you can climb either 1 or 2 steps. In how many distinct ways can you climb to the top?",
    notes: [],
    constraints: ["1 ≤ n ≤ 45"],
    fn: "climbStairs",
    params: [["n", "int"]],
    returns: "int",
    examples: [
      { args: [2], expected: 2, explanation: "1 step + 1 step, or 2 steps." },
      { args: [3], expected: 3, explanation: "1+1+1, 1+2, or 2+1." },
    ],
    hidden: [[1], [5], [10], [20], [45]],
    solve: (n) => {
      let a = 1;
      let b = 1;
      for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
      return b;
    },
  },
  {
    id: "single-number",
    title: "Single Number",
    difficulty: "Easy",
    category: "Array • Bit Manipulation",
    description:
      "Given a non-empty array of integers nums, every element appears twice except for one. Find that single one.",
    notes: ["Try to use linear runtime and only constant extra space."],
    constraints: ["1 ≤ nums.length ≤ 3 * 10⁴", "Each element appears twice except for one element which appears once"],
    fn: "singleNumber",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[2, 2, 1]], expected: 1 },
      { args: [[4, 1, 2, 1, 2]], expected: 4 },
      { args: [[1]], expected: 1 },
    ],
    hidden: [[[-1, -1, -2]], [[0, 7, 7]], [[3, 5, 3, 9, 5]]],
    solve: (nums) => nums.reduce((a, b) => a ^ b, 0),
  },
  {
    id: "missing-number",
    title: "Missing Number",
    difficulty: "Easy",
    category: "Array • Math",
    description:
      "Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.",
    notes: [],
    constraints: ["n == nums.length", "1 ≤ n ≤ 10⁴", "All the numbers of nums are unique"],
    fn: "missingNumber",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[3, 0, 1]], expected: 2, explanation: "n = 3, so the range is [0, 3]; 2 is missing." },
      { args: [[0, 1]], expected: 2 },
      { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
    ],
    hidden: [[[0]], [[1]], [[1, 2, 3]], [[0, 2]]],
    solve: (nums) => (nums.length * (nums.length + 1)) / 2 - nums.reduce((a, b) => a + b, 0),
  },
  {
    id: "move-zeroes",
    title: "Move Zeroes",
    difficulty: "Easy",
    category: "Array • Two Pointers",
    description:
      "Given an integer array nums, move all 0's to the end of it while keeping the relative order of the non-zero elements.",
    notes: ["You must do this in-place without making a copy of the array."],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "-2³¹ ≤ nums[i] ≤ 2³¹ - 1"],
    fn: "moveZeroes",
    params: [["nums", "int[]"]],
    returns: "void",
    inPlace: 0,
    examples: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0]], expected: [0] },
    ],
    hidden: [[[1, 2, 3]], [[0, 0, 1]], [[4, 0, 5, 0, 0, 6]], [[-1, 0, 0, -2]]],
    solve: (nums) => {
      let k = 0;
      for (const n of nums) if (n !== 0) nums[k++] = n;
      while (k < nums.length) nums[k++] = 0;
    },
  },
  {
    id: "majority-element",
    title: "Majority Element",
    difficulty: "Easy",
    category: "Array • Counting",
    description:
      "Given an array nums of size n, return the majority element: the element that appears more than ⌊n / 2⌋ times. You may assume it always exists.",
    notes: ["Could you solve it in linear time and O(1) space?"],
    constraints: ["1 ≤ n ≤ 5 * 10⁴", "-10⁹ ≤ nums[i] ≤ 10⁹"],
    fn: "majorityElement",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[3, 2, 3]], expected: 3 },
      { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
    ],
    hidden: [[[1]], [[6, 5, 5]], [[7, 7, 1, 7, 2, 7]], [[-1, -1, -1, 2, 2]]],
    solve: (nums) => {
      let candidate = 0;
      let count = 0;
      for (const n of nums) {
        if (count === 0) candidate = n;
        count += n === candidate ? 1 : -1;
      }
      return candidate;
    },
  },
  {
    id: "plus-one",
    title: "Plus One",
    difficulty: "Easy",
    category: "Array • Math",
    description:
      "You are given a large integer represented as an array digits, where digits[i] is the ith digit, from most significant to least significant, with no leading zeros. Add one to the integer and return the resulting array of digits.",
    notes: [],
    constraints: ["1 ≤ digits.length ≤ 100", "0 ≤ digits[i] ≤ 9"],
    fn: "plusOne",
    params: [["digits", "int[]"]],
    returns: "int[]",
    examples: [
      { args: [[1, 2, 3]], expected: [1, 2, 4], explanation: "123 + 1 = 124." },
      { args: [[4, 3, 2, 1]], expected: [4, 3, 2, 2] },
      { args: [[9]], expected: [1, 0] },
    ],
    hidden: [[[0]], [[9, 9, 9]], [[1, 9, 9]], [[8, 9, 9, 9]]],
    solve: (digits) => {
      const d = [...digits];
      for (let i = d.length - 1; i >= 0; i--) {
        if (d[i] < 9) {
          d[i]++;
          return d;
        }
        d[i] = 0;
      }
      return [1, ...d];
    },
  },
  {
    id: "fizz-buzz",
    title: "Fizz Buzz",
    difficulty: "Easy",
    category: "Math • String",
    description:
      'Given an integer n, return a list of strings answer (1-indexed) where answer[i] is "FizzBuzz" if i is divisible by 3 and 5, "Fizz" if divisible by 3, "Buzz" if divisible by 5, and i as a string otherwise.',
    notes: [],
    constraints: ["1 ≤ n ≤ 10⁴"],
    fn: "fizzBuzz",
    params: [["n", "int"]],
    returns: "List<String>",
    examples: [
      { args: [3], expected: ["1", "2", "Fizz"] },
      { args: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
    ],
    hidden: [[1], [6], [15], [16]],
    solve: (n) =>
      Array.from({ length: n }, (_, k) => {
        const i = k + 1;
        return i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : String(i);
      }),
  },
  {
    id: "palindrome-number",
    title: "Palindrome Number",
    difficulty: "Easy",
    category: "Math",
    description:
      "Given an integer x, return true if x reads the same backward as forward, and false otherwise.",
    notes: ["Could you solve it without converting the integer to a string?"],
    constraints: ["-2³¹ ≤ x ≤ 2³¹ - 1"],
    fn: "isPalindrome",
    params: [["x", "int"]],
    returns: "boolean",
    examples: [
      { args: [121], expected: true },
      { args: [-121], expected: false, explanation: "Backward it reads 121-, which isn't the same." },
      { args: [10], expected: false },
    ],
    hidden: [[0], [7], [1221], [12321], [123]],
    solve: (x) => String(x) === [...String(x)].reverse().join(""),
  },
  {
    id: "roman-to-integer",
    title: "Roman to Integer",
    difficulty: "Easy",
    category: "String • Math",
    description:
      "Given a Roman numeral s (symbols I=1, V=5, X=10, L=50, C=100, D=500, M=1000), convert it to an integer. A smaller symbol before a larger one is subtracted, as in IV = 4 and CM = 900.",
    notes: [],
    constraints: ["1 ≤ s.length ≤ 15", "s is a valid Roman numeral in the range [1, 3999]"],
    fn: "romanToInt",
    params: [["s", "String"]],
    returns: "int",
    examples: [
      { args: ["III"], expected: 3 },
      { args: ["LVIII"], expected: 58, explanation: "L = 50, V = 5, III = 3." },
      { args: ["MCMXCIV"], expected: 1994, explanation: "M = 1000, CM = 900, XC = 90, IV = 4." },
    ],
    hidden: [["IV"], ["IX"], ["XL"], ["CDXLIV"], ["MMMCMXCIX"]],
    solve: (s) => {
      const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      let total = 0;
      for (let i = 0; i < s.length; i++) {
        total += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]];
      }
      return total;
    },
  },
  {
    id: "longest-common-prefix",
    title: "Longest Common Prefix",
    difficulty: "Easy",
    category: "String",
    description:
      'Write a function to find the longest common prefix string amongst an array of strings. If there is no common prefix, return an empty string "".',
    notes: [],
    constraints: ["1 ≤ strs.length ≤ 200", "0 ≤ strs[i].length ≤ 200", "strs[i] consists of only lowercase English letters"],
    fn: "longestCommonPrefix",
    params: [["strs", "String[]"]],
    returns: "String",
    examples: [
      { args: [["flower", "flow", "flight"]], expected: "fl" },
      { args: [["dog", "racecar", "car"]], expected: "", explanation: "There is no common prefix." },
    ],
    hidden: [[["a"]], [["", "b"]], [["ab", "a"]], [["interview", "internet", "interval"]], [["same", "same"]]],
    solve: (strs) => {
      let prefix = strs[0];
      for (const s of strs) while (!s.startsWith(prefix)) prefix = prefix.slice(0, -1);
      return prefix;
    },
  },
  {
    id: "merge-sorted-array",
    title: "Merge Sorted Array",
    difficulty: "Easy",
    category: "Array • Two Pointers",
    description:
      "You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n: the number of elements in nums1 and nums2. Merge nums2 into nums1 as one sorted array. nums1 has length m + n; its last n elements are 0 and should be ignored.",
    notes: ["The result is stored inside nums1: the function doesn't return anything."],
    constraints: ["nums1.length == m + n", "nums2.length == n", "0 ≤ m, n ≤ 200"],
    fn: "merge",
    params: [["nums1", "int[]"], ["m", "int"], ["nums2", "int[]"], ["n", "int"]],
    returns: "void",
    inPlace: 0,
    examples: [
      { args: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], expected: [1, 2, 2, 3, 5, 6] },
      { args: [[1], 1, [], 0], expected: [1] },
      { args: [[0], 0, [1], 1], expected: [1] },
    ],
    hidden: [
      [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3],
      [[2, 0], 1, [1], 1],
      [[1, 2, 4, 5, 6, 0], 5, [3], 1],
      [[-1, 0, 0, 3, 3, 3, 0, 0, 0], 6, [1, 2, 2], 3],
    ],
    solve: (nums1, m, nums2, n) => {
      let i = m - 1;
      let j = n - 1;
      for (let k = m + n - 1; k >= 0; k--) {
        nums1[k] = j < 0 || (i >= 0 && nums1[i] > nums2[j]) ? nums1[i--] : nums2[j--];
      }
    },
  },
  {
    id: "first-unique-character",
    title: "First Unique Character in a String",
    difficulty: "Easy",
    category: "String • Hash Table",
    description:
      "Given a string s, find the first non-repeating character in it and return its index. If it does not exist, return -1.",
    notes: [],
    constraints: ["1 ≤ s.length ≤ 10⁵", "s consists of only lowercase English letters"],
    fn: "firstUniqChar",
    params: [["s", "String"]],
    returns: "int",
    examples: [
      { args: ["leetcode"], expected: 0 },
      { args: ["loveleetcode"], expected: 2 },
      { args: ["aabb"], expected: -1 },
    ],
    hidden: [["z"], ["aadadaad"], ["abcabd"], ["dddccdbba"]],
    solve: (s) => {
      const c = counts(s);
      return [...s].findIndex((ch) => c.get(ch) === 1);
    },
  },
  {
    id: "counting-bits",
    title: "Counting Bits",
    difficulty: "Easy",
    category: "Dynamic Programming • Bit Manipulation",
    description:
      "Given an integer n, return an array ans of length n + 1 such that for each i (0 ≤ i ≤ n), ans[i] is the number of 1's in the binary representation of i.",
    notes: [],
    constraints: ["0 ≤ n ≤ 10⁵"],
    fn: "countBits",
    params: [["n", "int"]],
    returns: "int[]",
    examples: [
      { args: [2], expected: [0, 1, 1], explanation: "0 = 0, 1 = 1, 2 = 10." },
      { args: [5], expected: [0, 1, 1, 2, 1, 2] },
    ],
    hidden: [[0], [1], [8], [15]],
    solve: (n) => {
      const ans = [0];
      for (let i = 1; i <= n; i++) ans.push(ans[i >> 1] + (i & 1));
      return ans;
    },
  },
  {
    id: "add-binary",
    title: "Add Binary",
    difficulty: "Easy",
    category: "String • Math",
    description: "Given two binary strings a and b, return their sum as a binary string.",
    notes: [],
    constraints: ["1 ≤ a.length, b.length ≤ 10⁴", "a and b consist only of '0' or '1' characters", "No leading zeros except for the zero itself"],
    fn: "addBinary",
    params: [["a", "String"], ["b", "String"]],
    returns: "String",
    examples: [
      { args: ["11", "1"], expected: "100" },
      { args: ["1010", "1011"], expected: "10101" },
    ],
    hidden: [["0", "0"], ["1", "111"], ["1111", "1111"], ["100", "110010"]],
    solve: (a, b) => (BigInt(`0b${a}`) + BigInt(`0b${b}`)).toString(2),
  },
  {
    id: "pascals-triangle",
    title: "Pascal's Triangle",
    difficulty: "Easy",
    category: "Array • Dynamic Programming",
    description:
      "Given an integer numRows, return the first numRows of Pascal's triangle, where each number is the sum of the two numbers directly above it.",
    notes: [],
    constraints: ["1 ≤ numRows ≤ 30"],
    fn: "generate",
    params: [["numRows", "int"]],
    returns: "List<List<Integer>>",
    examples: [
      { args: [5], expected: [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]] },
      { args: [1], expected: [[1]] },
    ],
    hidden: [[2], [3], [6]],
    solve: (numRows) => {
      const rows = [[1]];
      while (rows.length < numRows) {
        const last = rows[rows.length - 1];
        rows.push([1, ...last.slice(1).map((v, i) => v + last[i]), 1]);
      }
      return rows;
    },
  },

  // ======================= MEDIUM =======================
  {
    id: "three-sum",
    title: "3Sum",
    difficulty: "Medium",
    category: "Array • Two Pointers • Sorting",
    description:
      "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i, j and k are different and nums[i] + nums[j] + nums[k] == 0.",
    notes: ["The answer must not contain duplicate triplets.", "The triplets, and the numbers inside each, can be in any order."],
    constraints: ["3 ≤ nums.length ≤ 3000", "-10⁵ ≤ nums[i] ≤ 10⁵"],
    fn: "threeSum",
    params: [["nums", "int[]"]],
    returns: "List<List<Integer>>",
    unordered: "deep",
    examples: [
      { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], expected: [], explanation: "The only possible triplet does not sum up to 0." },
      { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
    ],
    hidden: [[[-2, 0, 1, 1, 2]], [[1, 2, -2, -1]], [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]], [[3, 0, -2, -1, 1, 2]]],
    solve: (input) => {
      const nums = [...input].sort((a, b) => a - b);
      const out = [];
      for (let i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] === nums[i - 1]) continue;
        let l = i + 1;
        let r = nums.length - 1;
        while (l < r) {
          const sum = nums[i] + nums[l] + nums[r];
          if (sum < 0) l++;
          else if (sum > 0) r--;
          else {
            out.push([nums[i], nums[l], nums[r]]);
            while (l < r && nums[l] === nums[l + 1]) l++;
            l++;
            r--;
          }
        }
      }
      return out;
    },
  },
  {
    id: "group-anagrams",
    title: "Group Anagrams",
    difficulty: "Medium",
    category: "String • Hash Table • Sorting",
    description:
      "Given an array of strings strs, group the anagrams together. An anagram uses exactly the same letters as another word.",
    notes: ["You can return the groups, and the words inside each group, in any order."],
    constraints: ["1 ≤ strs.length ≤ 10⁴", "0 ≤ strs[i].length ≤ 100", "strs[i] consists of lowercase English letters"],
    fn: "groupAnagrams",
    params: [["strs", "String[]"]],
    returns: "List<List<String>>",
    unordered: "deep",
    examples: [
      { args: [["eat", "tea", "tan", "ate", "nat", "bat"]], expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]] },
      { args: [[""]], expected: [[""]] },
      { args: [["a"]], expected: [["a"]] },
    ],
    hidden: [[["abc", "bca", "cab", "xyz"]], [["", ""]], [["ab", "ba", "abc", "cba", "bac", "x"]]],
    solve: (strs) => {
      const groups = new Map();
      for (const s of strs) {
        const key = [...s].sort().join("");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(s);
      }
      return [...groups.values()];
    },
  },
  {
    id: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    difficulty: "Medium",
    category: "Array • Hash Table • Heap",
    description:
      "Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.",
    notes: ["It is guaranteed that the answer is unique."],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "k is in the range [1, the number of unique elements in the array]"],
    fn: "topKFrequent",
    params: [["nums", "int[]"], ["k", "int"]],
    returns: "int[]",
    unordered: true,
    examples: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[1], 1], expected: [1] },
    ],
    hidden: [[[4, 4, 4, 5, 5, 6], 1], [[1, 2, 2, 3, 3, 3], 2], [[5, -1, -1, 5, 7, 7, 7], 3], [[9, 8, 8, 7, 7, 7, 6, 6, 6, 6], 2]],
    solve: (nums, k) =>
      [...counts(nums).entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, k)
        .map(([n]) => n),
  },
  {
    id: "product-of-array-except-self",
    title: "Product of Array Except Self",
    difficulty: "Medium",
    category: "Array • Prefix Sum",
    description:
      "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].",
    notes: ["You must write an algorithm that runs in O(n) time and without using the division operation."],
    constraints: ["2 ≤ nums.length ≤ 10⁵", "-30 ≤ nums[i] ≤ 30", "The product of any prefix or suffix fits in a 32-bit integer"],
    fn: "productExceptSelf",
    params: [["nums", "int[]"]],
    returns: "int[]",
    examples: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    ],
    hidden: [[[2, 3]], [[0, 0]], [[1, 1, 1, 1]], [[5, -2, 4]]],
    solve: (nums) =>
      nums.map((_, i) => nums.reduce((p, v, j) => (j === i ? p : p * v), 1) + 0),
  },
  {
    id: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    category: "String • Sliding Window",
    description:
      "Given a string s, find the length of the longest substring without repeating characters.",
    notes: [],
    constraints: ["0 ≤ s.length ≤ 5 * 10⁴", "s consists of English letters, digits, symbols and spaces"],
    fn: "lengthOfLongestSubstring",
    params: [["s", "String"]],
    returns: "int",
    examples: [
      { args: ["abcabcbb"], expected: 3, explanation: 'The answer is "abc", with the length of 3.' },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3, explanation: 'The answer is "wke". "pwke" is a subsequence, not a substring.' },
    ],
    hidden: [[""], [" "], ["dvdf"], ["abba"], ["tmmzuxt"]],
    solve: (s) => {
      const last = new Map();
      let start = 0;
      let best = 0;
      [...s].forEach((c, i) => {
        if (last.has(c) && last.get(c) >= start) start = last.get(c) + 1;
        last.set(c, i);
        best = Math.max(best, i - start + 1);
      });
      return best;
    },
  },
  {
    id: "longest-consecutive-sequence",
    title: "Longest Consecutive Sequence",
    difficulty: "Medium",
    category: "Array • Hash Table",
    description:
      "Given an unsorted array of integers nums, return the length of the longest run of consecutive numbers (like 1, 2, 3, 4) that can be formed from its elements.",
    notes: ["You must write an algorithm that runs in O(n) time."],
    constraints: ["0 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i] ≤ 10⁹"],
    fn: "longestConsecutive",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[100, 4, 200, 1, 3, 2]], expected: 4, explanation: "The longest run is [1, 2, 3, 4]." },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
    ],
    hidden: [[[]], [[1]], [[1, 2, 0, 1]], [[9, 1, -3, 2, 4, 8, 3, -1, 6, -2, -4, 7]]],
    solve: (nums) => {
      const set = new Set(nums);
      let best = 0;
      for (const n of set) {
        if (set.has(n - 1)) continue;
        let len = 1;
        while (set.has(n + len)) len++;
        best = Math.max(best, len);
      }
      return best;
    },
  },
  {
    id: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    category: "Array • Binary Search",
    description:
      "An ascending array of distinct integers nums has been rotated at an unknown pivot (for example [0,1,2,4,5,6,7] might become [4,5,6,7,0,1,2]). Given nums and an integer target, return the index of target, or -1 if it is not in nums.",
    notes: ["You must write an algorithm with O(log n) runtime complexity."],
    constraints: ["1 ≤ nums.length ≤ 5000", "All values of nums are unique"],
    fn: "search",
    params: [["nums", "int[]"], ["target", "int"]],
    returns: "int",
    examples: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
      { args: [[1], 0], expected: -1 },
    ],
    hidden: [[[1], 1], [[3, 1], 1], [[5, 1, 3], 5], [[6, 7, 1, 2, 3, 4, 5], 6], [[4, 5, 6, 7, 8, 1, 2, 3], 8]],
    solve: (nums, target) => nums.indexOf(target),
  },
  {
    id: "find-minimum-in-rotated-sorted-array",
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "Medium",
    category: "Array • Binary Search",
    description:
      "An array of unique integers sorted in ascending order has been rotated between 1 and n times. Given the rotated array nums, return its minimum element.",
    notes: ["You must write an algorithm that runs in O(log n) time."],
    constraints: ["1 ≤ nums.length ≤ 5000", "All the integers of nums are unique"],
    fn: "findMin",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[3, 4, 5, 1, 2]], expected: 1 },
      { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 },
      { args: [[11, 13, 15, 17]], expected: 11 },
    ],
    hidden: [[[1]], [[2, 1]], [[5, 1, 2, 3, 4]], [[2, 3, 4, 5, 1]]],
    solve: (nums) => Math.min(...nums),
  },
  {
    id: "house-robber",
    title: "House Robber",
    difficulty: "Medium",
    category: "Array • Dynamic Programming",
    description:
      "Houses along a street hold the amounts of money in nums. Adjacent houses have connected alarms, so you can't rob two adjacent houses. Return the maximum amount you can rob tonight.",
    notes: [],
    constraints: ["1 ≤ nums.length ≤ 100", "0 ≤ nums[i] ≤ 400"],
    fn: "rob",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[1, 2, 3, 1]], expected: 4, explanation: "Rob house 1 (1) and house 3 (3): 1 + 3 = 4." },
      { args: [[2, 7, 9, 3, 1]], expected: 12, explanation: "Rob houses 1, 3 and 5: 2 + 9 + 1 = 12." },
    ],
    hidden: [[[5]], [[2, 1]], [[2, 1, 1, 2]], [[100, 1, 1, 100]], [[6, 7, 1, 30, 8, 2, 4]]],
    solve: (nums) => {
      let take = 0;
      let skip = 0;
      for (const n of nums) [take, skip] = [skip + n, Math.max(take, skip)];
      return Math.max(take, skip);
    },
  },
  {
    id: "coin-change",
    title: "Coin Change",
    difficulty: "Medium",
    category: "Array • Dynamic Programming",
    description:
      "You are given coins of different denominations and a total amount of money. Return the fewest number of coins needed to make up that amount, or -1 if it can't be made. You have an infinite number of each coin.",
    notes: [],
    constraints: ["1 ≤ coins.length ≤ 12", "1 ≤ coins[i] ≤ 2³¹ - 1", "0 ≤ amount ≤ 10⁴"],
    fn: "coinChange",
    params: [["coins", "int[]"], ["amount", "int"]],
    returns: "int",
    examples: [
      { args: [[1, 2, 5], 11], expected: 3, explanation: "11 = 5 + 5 + 1." },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
    ],
    hidden: [[[1], 2], [[186, 419, 83, 408], 6249], [[2, 5, 10, 1], 27], [[3, 7], 5]],
    solve: (coins, amount) => {
      const dp = new Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let a = 1; a <= amount; a++) {
        for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
      }
      return dp[amount] === Infinity ? -1 : dp[amount];
    },
  },
  {
    id: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    difficulty: "Medium",
    category: "Array • Dynamic Programming • Binary Search",
    description:
      "Given an integer array nums, return the length of the longest strictly increasing subsequence (elements in order, not necessarily next to each other).",
    notes: ["Can you come up with an O(n log n) algorithm?"],
    constraints: ["1 ≤ nums.length ≤ 2500", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    fn: "lengthOfLIS",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4, explanation: "The longest increasing subsequence is [2, 3, 7, 101]." },
      { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
      { args: [[7, 7, 7, 7, 7, 7, 7]], expected: 1 },
    ],
    hidden: [[[1]], [[5, 4, 3, 2, 1]], [[1, 3, 6, 7, 9, 4, 10, 5, 6]], [[4, 10, 4, 3, 8, 9]]],
    solve: (nums) => {
      const tails = [];
      for (const n of nums) {
        let lo = 0;
        let hi = tails.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (tails[mid] < n) lo = mid + 1;
          else hi = mid;
        }
        tails[lo] = n;
      }
      return tails.length;
    },
  },
  {
    id: "jump-game",
    title: "Jump Game",
    difficulty: "Medium",
    category: "Array • Greedy",
    description:
      "You are given an integer array nums. You start at the first index, and each element is your maximum jump length from that position. Return true if you can reach the last index, or false otherwise.",
    notes: [],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "0 ≤ nums[i] ≤ 10⁵"],
    fn: "canJump",
    params: [["nums", "int[]"]],
    returns: "boolean",
    examples: [
      { args: [[2, 3, 1, 1, 4]], expected: true, explanation: "Jump 1 step to index 1, then 3 steps to the last index." },
      { args: [[3, 2, 1, 0, 4]], expected: false, explanation: "You always arrive at index 3, whose jump length is 0." },
    ],
    hidden: [[[0]], [[0, 1]], [[2, 0, 0]], [[1, 1, 0, 1]], [[5, 0, 0, 0, 0, 0]]],
    solve: (nums) => {
      let reach = 0;
      for (let i = 0; i < nums.length; i++) {
        if (i > reach) return false;
        reach = Math.max(reach, i + nums[i]);
      }
      return true;
    },
  },
  {
    id: "unique-paths",
    title: "Unique Paths",
    difficulty: "Medium",
    category: "Math • Dynamic Programming",
    description:
      "A robot on an m x n grid starts at the top-left corner and can only move down or right. How many unique paths can it take to reach the bottom-right corner?",
    notes: [],
    constraints: ["1 ≤ m, n ≤ 100", "The answer is at most 2 * 10⁹"],
    fn: "uniquePaths",
    params: [["m", "int"], ["n", "int"]],
    returns: "int",
    examples: [
      { args: [3, 7], expected: 28 },
      { args: [3, 2], expected: 3, explanation: "Right → Down → Down, Down → Down → Right, Down → Right → Down." },
    ],
    hidden: [[1, 1], [1, 10], [7, 3], [10, 10], [23, 12]],
    solve: (m, n) => {
      const row = new Array(n).fill(1);
      for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) row[j] += row[j - 1];
      return row[n - 1];
    },
  },
  {
    id: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Medium",
    category: "Array • Sorting",
    description:
      "Given an array of intervals where intervals[i] = [start, end], merge all overlapping intervals and return the non-overlapping intervals that cover all the input, sorted by start.",
    notes: [],
    constraints: ["1 ≤ intervals.length ≤ 10⁴", "0 ≤ start ≤ end ≤ 10⁴"],
    fn: "merge",
    params: [["intervals", "int[][]"]],
    returns: "int[][]",
    examples: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]], explanation: "[1,3] and [2,6] overlap, so they merge into [1,6]." },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]], explanation: "Intervals that touch count as overlapping." },
      { args: [[[4, 7], [1, 4]]], expected: [[1, 7]] },
    ],
    hidden: [[[[1, 4]]], [[[1, 4], [0, 4]]], [[[1, 4], [2, 3]]], [[[2, 3], [4, 5], [6, 7], [8, 9], [1, 10]]], [[[5, 6], [1, 2], [3, 4]]]],
    solve: (intervals) => {
      const sorted = intervals.map((i) => [...i]).sort((a, b) => a[0] - b[0]);
      const out = [];
      for (const [s, e] of sorted) {
        if (out.length && s <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
        else out.push([s, e]);
      }
      return out;
    },
  },
  {
    id: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Medium",
    category: "Matrix • DFS • BFS",
    description:
      'Given an m x n grid of "1"s (land) and "0"s (water), return the number of islands. An island is land connected horizontally or vertically and surrounded by water; all four edges of the grid are water.',
    notes: [],
    constraints: ["1 ≤ m, n ≤ 300", 'grid[i][j] is "0" or "1"'],
    fn: "numIslands",
    params: [["grid", "char[][]"]],
    returns: "int",
    examples: [
      {
        args: [[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]],
        expected: 1,
      },
      {
        args: [[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]],
        expected: 3,
      },
    ],
    hidden: [
      [[["1"]]],
      [[["0"]]],
      [[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]],
      [[["1", "1", "1"], ["0", "1", "0"], ["1", "1", "1"]]],
    ],
    solve: (input) => {
      const grid = input.map((r) => [...r]);
      const sink = (i, j) => {
        if (grid[i]?.[j] !== "1") return;
        grid[i][j] = "0";
        sink(i + 1, j);
        sink(i - 1, j);
        sink(i, j + 1);
        sink(i, j - 1);
      };
      let n = 0;
      grid.forEach((row, i) =>
        row.forEach((cell, j) => {
          if (cell === "1") {
            n++;
            sink(i, j);
          }
        }),
      );
      return n;
    },
  },
  {
    id: "subsets",
    title: "Subsets",
    difficulty: "Medium",
    category: "Array • Backtracking",
    description:
      "Given an integer array nums of unique elements, return all possible subsets (the power set). The solution must not contain duplicate subsets.",
    notes: ["Return the subsets, and the numbers inside each, in any order."],
    constraints: ["1 ≤ nums.length ≤ 10", "-10 ≤ nums[i] ≤ 10", "All the numbers of nums are unique"],
    fn: "subsets",
    params: [["nums", "int[]"]],
    returns: "List<List<Integer>>",
    unordered: "deep",
    examples: [
      { args: [[1, 2, 3]], expected: [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]] },
      { args: [[0]], expected: [[], [0]] },
    ],
    hidden: [[[5, 9]], [[1, 2, 3, 4]], [[-1, 4]]],
    solve: (nums) => nums.reduce((all, n) => [...all, ...all.map((s) => [...s, n])], [[]]),
  },
  {
    id: "permutations",
    title: "Permutations",
    difficulty: "Medium",
    category: "Array • Backtracking",
    description:
      "Given an array nums of distinct integers, return all the possible permutations.",
    notes: ["Return the permutations in any order."],
    constraints: ["1 ≤ nums.length ≤ 6", "-10 ≤ nums[i] ≤ 10", "All the integers of nums are unique"],
    fn: "permute",
    params: [["nums", "int[]"]],
    returns: "List<List<Integer>>",
    unordered: true,
    examples: [
      { args: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
      { args: [[0, 1]], expected: [[0, 1], [1, 0]] },
      { args: [[1]], expected: [[1]] },
    ],
    hidden: [[[5, 6]], [[1, 2, 3, 4]], [[-1, 0, 1]]],
    solve: (nums) => {
      if (nums.length <= 1) return [[...nums]];
      return nums.flatMap((n, i) =>
        DEFS_PERMUTE([...nums.slice(0, i), ...nums.slice(i + 1)]).map((p) => [n, ...p]),
      );
    },
  },
  {
    id: "combination-sum",
    title: "Combination Sum",
    difficulty: "Medium",
    category: "Array • Backtracking",
    description:
      "Given an array of distinct integers candidates and a target integer target, return all unique combinations of candidates that sum to target. The same number may be chosen any number of times.",
    notes: ["Two combinations are the same if they use the same numbers the same number of times.", "Return the combinations, and the numbers inside each, in any order."],
    constraints: ["1 ≤ candidates.length ≤ 30", "2 ≤ candidates[i] ≤ 40", "1 ≤ target ≤ 40"],
    fn: "combinationSum",
    params: [["candidates", "int[]"], ["target", "int"]],
    returns: "List<List<Integer>>",
    unordered: "deep",
    examples: [
      { args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
      { args: [[2, 3, 5], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] },
      { args: [[2], 1], expected: [] },
    ],
    hidden: [[[3], 9], [[2, 3], 6], [[8, 7, 4, 3], 11], [[5, 10], 15]],
    solve: (candidates, target) => {
      const out = [];
      const walk = (start, left, path) => {
        if (left === 0) return out.push([...path]);
        for (let i = start; i < candidates.length; i++) {
          if (candidates[i] <= left) walk(i, left - candidates[i], [...path, candidates[i]]);
        }
      };
      walk(0, target, []);
      return out;
    },
  },
  {
    id: "rotate-image",
    title: "Rotate Image",
    difficulty: "Medium",
    category: "Array • Matrix",
    description:
      "You are given an n x n 2D matrix representing an image. Rotate the image by 90 degrees clockwise.",
    notes: ["You have to rotate the image in-place: modify the input matrix directly, without allocating another 2D matrix."],
    constraints: ["n == matrix.length == matrix[i].length", "1 ≤ n ≤ 20", "-1000 ≤ matrix[i][j] ≤ 1000"],
    fn: "rotate",
    params: [["matrix", "int[][]"]],
    returns: "void",
    inPlace: 0,
    examples: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
      {
        args: [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]],
        expected: [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]],
      },
    ],
    hidden: [[[[1]]], [[[1, 2], [3, 4]]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]]],
    solve: (matrix) => {
      const n = matrix.length;
      const copy = matrix.map((r) => [...r]);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) matrix[j][n - 1 - i] = copy[i][j];
    },
  },
  {
    id: "spiral-matrix",
    title: "Spiral Matrix",
    difficulty: "Medium",
    category: "Array • Matrix • Simulation",
    description: "Given an m x n matrix, return all elements of the matrix in spiral order (clockwise from the top-left).",
    notes: [],
    constraints: ["1 ≤ m, n ≤ 10", "-100 ≤ matrix[i][j] ≤ 100"],
    fn: "spiralOrder",
    params: [["matrix", "int[][]"]],
    returns: "List<Integer>",
    examples: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
      { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
    ],
    hidden: [[[[1]]], [[[1, 2, 3]]], [[[1], [2], [3]]], [[[1, 2], [3, 4], [5, 6]]]],
    solve: (input) => {
      let m = input.map((r) => [...r]);
      const out = [];
      while (m.length) {
        out.push(...m.shift());
        m = m[0] ? m[0].map((_, c) => m.map((r) => r[c])).reverse() : [];
      }
      return out;
    },
  },
  {
    id: "daily-temperatures",
    title: "Daily Temperatures",
    difficulty: "Medium",
    category: "Array • Stack • Monotonic Stack",
    description:
      "Given an array of daily temperatures, return an array answer where answer[i] is the number of days you have to wait after day i to get a warmer temperature, or 0 if there is no future warmer day.",
    notes: [],
    constraints: ["1 ≤ temperatures.length ≤ 10⁵", "30 ≤ temperatures[i] ≤ 100"],
    fn: "dailyTemperatures",
    params: [["temperatures", "int[]"]],
    returns: "int[]",
    examples: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { args: [[30, 60, 90]], expected: [1, 1, 0] },
    ],
    hidden: [[[50]], [[90, 80, 70]], [[70, 70, 71]], [[55, 38, 53, 81, 61, 93, 97, 32, 43, 78]]],
    solve: (t) => {
      const ans = new Array(t.length).fill(0);
      const stack = [];
      t.forEach((v, i) => {
        while (stack.length && t[stack[stack.length - 1]] < v) {
          const j = stack.pop();
          ans[j] = i - j;
        }
        stack.push(i);
      });
      return ans;
    },
  },

  // ======================= HARD =======================
  {
    id: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "Hard",
    category: "Array • Two Pointers • Stack",
    description:
      "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    notes: [],
    constraints: ["1 ≤ height.length ≤ 2 * 10⁴", "0 ≤ height[i] ≤ 10⁵"],
    fn: "trap",
    params: [["height", "int[]"]],
    returns: "int",
    examples: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
    ],
    hidden: [[[1]], [[3, 0, 3]], [[5, 4, 3, 2, 1]], [[2, 0, 1, 0, 2]], [[5, 2, 1, 2, 1, 5]]],
    solve: (h) => {
      let total = 0;
      for (let i = 0; i < h.length; i++) {
        const left = Math.max(...h.slice(0, i + 1));
        const right = Math.max(...h.slice(i));
        total += Math.min(left, right) - h[i];
      }
      return total;
    },
  },
  {
    id: "minimum-window-substring",
    title: "Minimum Window Substring",
    difficulty: "Hard",
    category: "String • Sliding Window • Hash Table",
    description:
      'Given two strings s and t, return the shortest substring of s that contains every character of t (including duplicates). If there is no such substring, return the empty string "".',
    notes: ["The answer is guaranteed to be unique."],
    constraints: ["1 ≤ s.length, t.length ≤ 10⁵", "s and t consist of uppercase and lowercase English letters"],
    fn: "minWindow",
    params: [["s", "String"], ["t", "String"]],
    returns: "String",
    examples: [
      { args: ["ADOBECODEBANC", "ABC"], expected: "BANC", explanation: "BANC contains 'A', 'B' and 'C'." },
      { args: ["a", "a"], expected: "a" },
      { args: ["a", "aa"], expected: "", explanation: "Both 'a's from t must be in the window, but s has only one." },
    ],
    hidden: [["ab", "b"], ["aa", "aa"], ["bba", "ab"], ["cabwefgewcwaefgcf", "cae"]],
    solve: (s, t) => {
      const need = counts(t);
      let best = "";
      for (let i = 0; i < s.length; i++) {
        for (let j = i + t.length; j <= s.length; j++) {
          if (best && j - i >= best.length) break;
          const have = counts(s.slice(i, j));
          if ([...need].every(([c, n]) => (have.get(c) || 0) >= n)) {
            best = s.slice(i, j);
            break;
          }
        }
      }
      return best;
    },
  },
  {
    id: "largest-rectangle-in-histogram",
    title: "Largest Rectangle in Histogram",
    difficulty: "Hard",
    category: "Array • Stack • Monotonic Stack",
    description:
      "Given an array of integers heights representing a histogram's bar heights, where each bar is 1 wide, return the area of the largest rectangle in the histogram.",
    notes: [],
    constraints: ["1 ≤ heights.length ≤ 10⁵", "0 ≤ heights[i] ≤ 10⁴"],
    fn: "largestRectangleArea",
    params: [["heights", "int[]"]],
    returns: "int",
    examples: [
      { args: [[2, 1, 5, 6, 2, 3]], expected: 10, explanation: "The bars of height 5 and 6 form a rectangle of area 2 × 5 = 10." },
      { args: [[2, 4]], expected: 4 },
    ],
    hidden: [[[1]], [[2, 1, 2]], [[6, 2, 5, 4, 5, 1, 6]], [[1, 1, 1, 1]], [[0, 9]]],
    solve: (h) => {
      let best = 0;
      for (let i = 0; i < h.length; i++) {
        let min = Infinity;
        for (let j = i; j < h.length; j++) {
          min = Math.min(min, h[j]);
          best = Math.max(best, min * (j - i + 1));
        }
      }
      return best;
    },
  },
  {
    id: "first-missing-positive",
    title: "First Missing Positive",
    difficulty: "Hard",
    category: "Array • Hash Table",
    description:
      "Given an unsorted integer array nums, return the smallest positive integer that is not present in nums.",
    notes: ["You must implement an algorithm that runs in O(n) time and uses O(1) auxiliary space."],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-2³¹ ≤ nums[i] ≤ 2³¹ - 1"],
    fn: "firstMissingPositive",
    params: [["nums", "int[]"]],
    returns: "int",
    examples: [
      { args: [[1, 2, 0]], expected: 3, explanation: "The numbers 1 and 2 are present, so 3 is missing." },
      { args: [[3, 4, -1, 1]], expected: 2 },
      { args: [[7, 8, 9, 11, 12]], expected: 1 },
    ],
    hidden: [[[1]], [[2]], [[1, 1]], [[2, 3, 4, 5, 1]], [[-5, -1, 0]]],
    solve: (nums) => {
      const set = new Set(nums);
      let n = 1;
      while (set.has(n)) n++;
      return n;
    },
  },
];

// ? permutations' reference solution calls itself
function DEFS_PERMUTE(nums) {
  return DEFS.find((d) => d.id === "permutations").solve(nums);
}

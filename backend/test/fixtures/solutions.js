// Known-good solutions (JS / Python / Java method only) covering every type the
// harness supports. Used by harness.run.test.js; also handy for manual checks.
export const SOL = {
  "two-sum": {
    javascript: `function twoSum(nums, target) { const m = new Map(); for (let i = 0; i < nums.length; i++) { if (m.has(target - nums[i])) return [i, m.get(target - nums[i])]; m.set(nums[i], i); } }\nconsole.log("my own debug line");`,
    python: `def twoSum(nums, target):\n    m = {}\n    for i, n in enumerate(nums):\n        if target - n in m:\n            return [m[target - n], i]\n        m[n] = i`,
    java: `public static int[] twoSum(int[] nums, int target) { Map<Integer,Integer> m = new HashMap<>(); for (int i = 0; i < nums.length; i++) { if (m.containsKey(target - nums[i])) return new int[]{i, m.get(target - nums[i])}; m.put(nums[i], i); } return new int[0]; }`,
  },
  "reverse-string": {
    javascript: `function reverseString(s) { s.reverse(); }`,
    python: `def reverseString(s):\n    s.reverse()`,
    java: `public static void reverseString(char[] s) { for (int i = 0, j = s.length - 1; i < j; i++, j--) { char t = s[i]; s[i] = s[j]; s[j] = t; } }`,
  },
  "plus-one": {
    javascript: `function plusOne(digits) { for (let i = digits.length - 1; i >= 0; i--) { if (digits[i] < 9) { digits[i]++; return digits; } digits[i] = 0; } return [1, ...digits]; }`,
    python: `def plusOne(digits):\n    n = int("".join(map(str, digits))) + 1\n    return [int(c) for c in str(n)]`,
    java: `public static int[] plusOne(int[] digits) { for (int i = digits.length - 1; i >= 0; i--) { if (digits[i] < 9) { digits[i]++; return digits; } digits[i] = 0; } int[] r = new int[digits.length + 1]; r[0] = 1; return r; }`,
  },
  "fizz-buzz": {
    javascript: `function fizzBuzz(n) { const r = []; for (let i = 1; i <= n; i++) r.push(i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : String(i)); return r; }`,
    python: `def fizzBuzz(n):\n    return ["FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i) for i in range(1, n + 1)]`,
    java: `public static List<String> fizzBuzz(int n) { List<String> r = new ArrayList<>(); for (int i = 1; i <= n; i++) r.add(i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : String.valueOf(i)); return r; }`,
  },
  "longest-common-prefix": {
    javascript: `function longestCommonPrefix(strs) { let p = strs[0]; for (const s of strs) while (!s.startsWith(p)) p = p.slice(0, -1); return p; }`,
    python: `def longestCommonPrefix(strs):\n    p = strs[0]\n    for s in strs:\n        while not s.startswith(p):\n            p = p[:-1]\n    return p`,
    java: `public static String longestCommonPrefix(String[] strs) { String p = strs[0]; for (String s : strs) while (!s.startsWith(p)) p = p.substring(0, p.length() - 1); return p; }`,
  },
  "move-zeroes": {
    javascript: `function moveZeroes(nums) { let k = 0; for (const n of nums) if (n !== 0) nums[k++] = n; while (k < nums.length) nums[k++] = 0; }`,
    python: `def moveZeroes(nums):\n    nz = [n for n in nums if n != 0]\n    nums[:] = nz + [0] * (len(nums) - len(nz))`,
    java: `public static void moveZeroes(int[] nums) { int k = 0; for (int n : nums) if (n != 0) nums[k++] = n; while (k < nums.length) nums[k++] = 0; }`,
  },
  "merge-sorted-array": {
    javascript: `function merge(nums1, m, nums2, n) { for (let i = 0; i < n; i++) nums1[m + i] = nums2[i]; nums1.sort((a, b) => a - b); }`,
    python: `def merge(nums1, m, nums2, n):\n    nums1[m:] = nums2\n    nums1.sort()`,
    java: `public static void merge(int[] nums1, int m, int[] nums2, int n) { for (int i = 0; i < n; i++) nums1[m + i] = nums2[i]; Arrays.sort(nums1); }`,
  },
  "rotate-image": {
    javascript: `function rotate(matrix) { const n = matrix.length; for (let i = 0; i < n; i++) for (let j = i; j < n; j++) [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]]; for (const r of matrix) r.reverse(); }`,
    python: `def rotate(matrix):\n    matrix[:] = [list(r) for r in zip(*matrix[::-1])]`,
    java: `public static void rotate(int[][] m) { int n = m.length; for (int i = 0; i < n; i++) for (int j = i; j < n; j++) { int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t; } for (int[] r : m) for (int i = 0, j = n - 1; i < j; i++, j--) { int t = r[i]; r[i] = r[j]; r[j] = t; } }`,
  },
  "merge-intervals": {
    javascript: `function merge(intervals) { intervals.sort((a, b) => a[0] - b[0]); const out = []; for (const [s, e] of intervals) { if (out.length && s <= out.at(-1)[1]) out.at(-1)[1] = Math.max(out.at(-1)[1], e); else out.push([s, e]); } return out; }`,
    python: `def merge(intervals):\n    out = []\n    for s, e in sorted(intervals):\n        if out and s <= out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out`,
    java: `public static int[][] merge(int[][] intervals) { Arrays.sort(intervals, (a, b) -> a[0] - b[0]); List<int[]> out = new ArrayList<>(); for (int[] i : intervals) { if (!out.isEmpty() && i[0] <= out.get(out.size() - 1)[1]) out.get(out.size() - 1)[1] = Math.max(out.get(out.size() - 1)[1], i[1]); else out.add(new int[]{i[0], i[1]}); } return out.toArray(new int[0][]); }`,
  },
  "number-of-islands": {
    javascript: `function numIslands(grid) { let n = 0; const sink = (i, j) => { if (grid[i]?.[j] !== "1") return; grid[i][j] = "0"; sink(i+1,j); sink(i-1,j); sink(i,j+1); sink(i,j-1); }; for (let i = 0; i < grid.length; i++) for (let j = 0; j < grid[0].length; j++) if (grid[i][j] === "1") { n++; sink(i, j); } return n; }`,
    python: `def numIslands(grid):\n    def sink(i, j):\n        if 0 <= i < len(grid) and 0 <= j < len(grid[0]) and grid[i][j] == "1":\n            grid[i][j] = "0"\n            sink(i+1, j); sink(i-1, j); sink(i, j+1); sink(i, j-1)\n    n = 0\n    for i in range(len(grid)):\n        for j in range(len(grid[0])):\n            if grid[i][j] == "1":\n                n += 1\n                sink(i, j)\n    return n`,
    java: `static void sink(char[][] g, int i, int j) { if (i < 0 || j < 0 || i >= g.length || j >= g[0].length || g[i][j] != '1') return; g[i][j] = '0'; sink(g,i+1,j); sink(g,i-1,j); sink(g,i,j+1); sink(g,i,j-1); }\n    public static int numIslands(char[][] grid) { int n = 0; for (int i = 0; i < grid.length; i++) for (int j = 0; j < grid[0].length; j++) if (grid[i][j] == '1') { n++; sink(grid, i, j); } return n; }`,
  },
  "pascals-triangle": {
    javascript: `function generate(numRows) { const r = [[1]]; while (r.length < numRows) { const l = r.at(-1); r.push([1, ...l.slice(1).map((v, i) => v + l[i]), 1]); } return r; }`,
    python: `def generate(numRows):\n    r = [[1]]\n    while len(r) < numRows:\n        l = r[-1]\n        r.append([1] + [l[i] + l[i+1] for i in range(len(l) - 1)] + [1])\n    return r`,
    java: `public static List<List<Integer>> generate(int numRows) { List<List<Integer>> r = new ArrayList<>(); for (int i = 0; i < numRows; i++) { List<Integer> row = new ArrayList<>(); for (int j = 0; j <= i; j++) row.add(j == 0 || j == i ? 1 : r.get(i-1).get(j-1) + r.get(i-1).get(j)); r.add(row); } return r; }`,
  },
  "group-anagrams": {
    javascript: `function groupAnagrams(strs) { const m = new Map(); for (const s of strs) { const k = [...s].sort().join(""); if (!m.has(k)) m.set(k, []); m.get(k).push(s); } return [...m.values()].reverse(); }`,
    python: `def groupAnagrams(strs):\n    m = {}\n    for s in strs:\n        m.setdefault("".join(sorted(s)), []).append(s)\n    return list(m.values())`,
    java: `public static List<List<String>> groupAnagrams(String[] strs) { Map<String, List<String>> m = new HashMap<>(); for (String s : strs) { char[] c = s.toCharArray(); Arrays.sort(c); m.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(s); } return new ArrayList<>(m.values()); }`,
  },
  "three-sum": {
    javascript: `function threeSum(nums) { nums.sort((a,b)=>a-b); const out = []; for (let i = 0; i < nums.length - 2; i++) { if (i && nums[i] === nums[i-1]) continue; let l = i+1, r = nums.length-1; while (l < r) { const s = nums[i]+nums[l]+nums[r]; if (s < 0) l++; else if (s > 0) r--; else { out.push([nums[r], nums[i], nums[l]]); while (l < r && nums[l] === nums[l+1]) l++; l++; r--; } } } return out; }`,
    python: `def threeSum(nums):\n    nums.sort()\n    out = set()\n    for i in range(len(nums)):\n        seen = set()\n        for j in range(i + 1, len(nums)):\n            if -nums[i] - nums[j] in seen:\n                out.add(tuple(sorted((nums[i], nums[j], -nums[i] - nums[j]))))\n            seen.add(nums[j])\n    return [list(t) for t in out]`,
    java: `public static List<List<Integer>> threeSum(int[] nums) { Arrays.sort(nums); List<List<Integer>> out = new ArrayList<>(); for (int i = 0; i < nums.length - 2; i++) { if (i > 0 && nums[i] == nums[i-1]) continue; int l = i+1, r = nums.length-1; while (l < r) { int s = nums[i]+nums[l]+nums[r]; if (s < 0) l++; else if (s > 0) r--; else { out.add(Arrays.asList(nums[i], nums[l], nums[r])); while (l < r && nums[l] == nums[l+1]) l++; l++; r--; } } } return out; }`,
  },
  "top-k-frequent-elements": {
    javascript: `function topKFrequent(nums, k) { const c = new Map(); for (const n of nums) c.set(n, (c.get(n)||0)+1); return [...c].sort((a,b)=>b[1]-a[1]).slice(0,k).map(e=>e[0]); }`,
    python: `from collections import Counter\ndef topKFrequent(nums, k):\n    return [n for n, _ in Counter(nums).most_common(k)]`,
    java: `public static int[] topKFrequent(int[] nums, int k) { Map<Integer,Integer> c = new HashMap<>(); for (int n : nums) c.merge(n, 1, Integer::sum); return c.entrySet().stream().sorted((a,b)->b.getValue()-a.getValue()).limit(k).mapToInt(Map.Entry::getKey).toArray(); }`,
  },
  "permutations": {
    javascript: `function permute(nums) { if (nums.length <= 1) return [nums]; return nums.flatMap((n, i) => permute([...nums.slice(0,i), ...nums.slice(i+1)]).map(p => [n, ...p])); }`,
    python: `from itertools import permutations\ndef permute(nums):\n    return [list(p) for p in permutations(nums)]`,
    java: `public static List<List<Integer>> permute(int[] nums) { List<List<Integer>> out = new ArrayList<>(); walk(nums, new ArrayList<>(), new boolean[nums.length], out); return out; }\n    static void walk(int[] nums, List<Integer> cur, boolean[] used, List<List<Integer>> out) { if (cur.size() == nums.length) { out.add(new ArrayList<>(cur)); return; } for (int i = 0; i < nums.length; i++) { if (used[i]) continue; used[i] = true; cur.add(nums[i]); walk(nums, cur, used, out); cur.remove(cur.size() - 1); used[i] = false; } }`,
  },
  "spiral-matrix": {
    javascript: `function spiralOrder(matrix) { const out = []; let m = matrix.map(r => [...r]); while (m.length) { out.push(...m.shift()); m = m[0] ? m[0].map((_, c) => m.map(r => r[c])).reverse() : []; } return out; }`,
    python: `def spiralOrder(matrix):\n    out = []\n    while matrix:\n        out += matrix.pop(0)\n        matrix = [list(r) for r in zip(*matrix)][::-1]\n    return out`,
    java: `public static List<Integer> spiralOrder(int[][] m) { List<Integer> out = new ArrayList<>(); int t = 0, b = m.length - 1, l = 0, r = m[0].length - 1; while (t <= b && l <= r) { for (int j = l; j <= r; j++) out.add(m[t][j]); t++; for (int i = t; i <= b; i++) out.add(m[i][r]); r--; if (t <= b) { for (int j = r; j >= l; j--) out.add(m[b][j]); b--; } if (l <= r) { for (int i = b; i >= t; i--) out.add(m[i][l]); l++; } } return out; }`,
  },
  "contains-duplicate": {
    javascript: `function containsDuplicate(nums) { return new Set(nums).size !== nums.length; }`,
    python: `def containsDuplicate(nums):\n    return len(set(nums)) != len(nums)`,
    java: `public static boolean containsDuplicate(int[] nums) { Set<Integer> s = new HashSet<>(); for (int n : nums) if (!s.add(n)) return true; return false; }`,
  },
  "add-binary": {
    javascript: `function addBinary(a, b) { return (BigInt("0b" + a) + BigInt("0b" + b)).toString(2); }`,
    python: `def addBinary(a, b):\n    return bin(int(a, 2) + int(b, 2))[2:]`,
    java: `public static String addBinary(String a, String b) { return new java.math.BigInteger(a, 2).add(new java.math.BigInteger(b, 2)).toString(2); }`,
  },
};

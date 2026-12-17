import json

batch_5 = [
    (321, "70. Climbing Stairs", "LeetCode",
     "You are climbing a staircase taking n steps to reach the top. Each time you can climb either 1 or 2 steps. In how many distinct ways can you climb to the top?\n\nConstraints:\n• 1 <= n <= 45\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: n = 3\nOutput: 3\nExplanation: 1+1+1, 1+2, 2+1.\n\nExample 2:\nInput: n = 2\nOutput: 2\nExplanation: 1+1 or 2.",
     "Amazon, Google, Meta, Microsoft, Adobe, Infosys, TCS", "Dynamic Programming (1D)", "Easy"),

    (322, "198. House Robber", "LeetCode",
     "You are a professional robber planning to rob houses along a street where nums[i] is the money in house i. Adjacent houses have connected security systems that alert police if both are robbed on the same night. Return the maximum amount of money you can rob.\n\nConstraints:\n• 1 <= nums.length <= 100\n• 0 <= nums[i] <= 400\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 2, 3, 1]\nOutput: 4\nExplanation: Rob house 0 (1) and house 2 (3) -> total 4.\n\nExample 2:\nInput: nums = [2, 7, 9, 3, 1]\nOutput: 12\nExplanation: Rob houses 0 (2), 2 (9), and 4 (1) -> total 12.",
     "Amazon, Google, Meta, Microsoft, Cisco, Adobe, Flipkart", "Dynamic Programming (1D)", "Medium"),

    (323, "213. House Robber II (Circular Houses)", "LeetCode",
     "All houses at this place are arranged in a circle (first and last house are adjacent). Given nums[i] money in each house, return the maximum amount you can rob without alerting police.\n\nConstraints:\n• 1 <= nums.length <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 3, 2]\nOutput: 3\nExplanation: Cannot rob both first and last house; rob middle house (3).\n\nExample 2:\nInput: nums = [1, 2, 3, 1]\nOutput: 4\nExplanation: Max of HouseRobber(nums[0..n-2]) and HouseRobber(nums[1..n-1]).",
     "Google, Amazon, Microsoft, Meta, Uber", "Dynamic Programming (1D)", "Medium"),

    (324, "322. Coin Change (Minimum Coins)", "LeetCode",
     "You are given an integer array coins representing coin denominations and an integer amount. Return the fewest number of coins needed to make up that amount, or -1 if impossible (infinite supply of each coin).\n\nConstraints:\n• 1 <= coins.length <= 12\n• 0 <= amount <= 10^4\nExpected Complexity: Time O(n * amount), Space O(amount)",
     "Example 1:\nInput: coins = [1, 2, 5], amount = 11\nOutput: 3\nExplanation: 11 = 5 + 5 + 1.\n\nExample 2:\nInput: coins = [2], amount = 3\nOutput: -1\nExplanation: Cannot form odd amount using only 2s.",
     "Amazon, Google, Meta, Microsoft, Bloomberg, Uber, Goldman Sachs", "Dynamic Programming (Unbounded Knapsack)", "Medium"),

    (325, "518. Coin Change II (Number of Ways)", "LeetCode",
     "You are given an integer array coins and an integer amount. Return the number of combinations that make up that amount (infinite supply of each coin, order does not matter).\n\nConstraints:\n• 1 <= coins.length <= 300\n• 0 <= amount <= 5000\nExpected Complexity: Time O(n * amount), Space O(amount)",
     "Example 1:\nInput: amount = 5, coins = [1, 2, 5]\nOutput: 4\nExplanation: 5, 2+2+1, 2+1+1+1, 1+1+1+1+1.\n\nExample 2:\nInput: amount = 3, coins = [2]\nOutput: 0\nExplanation: No combination sums to 3.",
     "Amazon, Google, Microsoft, Meta, Goldman Sachs", "Dynamic Programming (Unbounded Knapsack)", "Medium"),

    (326, "416. Partition Equal Subset Sum", "LeetCode",
     "Given an integer array nums, return true if you can partition the array into two subsets such that the sum of the elements in both subsets is equal, or false otherwise.\n\nConstraints:\n• 1 <= nums.length <= 200\n• 1 <= nums[i] <= 100\nExpected Complexity: Time O(n * sum/2), Space O(sum/2)",
     "Example 1:\nInput: nums = [1, 5, 11, 5]\nOutput: true\nExplanation: Subsets [1, 5, 5] and [11] both sum to 11.\n\nExample 2:\nInput: nums = [1, 2, 3, 5]\nOutput: false\nExplanation: Total sum 11 is odd, impossible to split equally.",
     "Meta, Amazon, Google, Microsoft, Apple, Adobe", "Dynamic Programming (0/1 Knapsack)", "Medium"),

    (327, "494. Target Sum", "LeetCode",
     "You are given an integer array nums and an integer target. Build an expression by adding '+' or '-' before each integer in nums and concatenating them. Return the number of different expressions that evaluate to target.\n\nConstraints:\n• 1 <= nums.length <= 20\n• 0 <= sum(nums) <= 1000\nExpected Complexity: Time O(n * sum), Space O(sum)",
     "Example 1:\nInput: nums = [1, 1, 1, 1, 1], target = 3\nOutput: 5\nExplanation: 5 ways to assign one '-' and four '+' signs.\n\nExample 2:\nInput: nums = [1], target = 1\nOutput: 1\nExplanation: +1 = 1.",
     "Meta, Amazon, Google, Microsoft, Uber", "Dynamic Programming (Subset Sum)", "Medium"),

    (328, "300. Longest Increasing Subsequence (LIS)", "LeetCode",
     "Given an integer array nums, return the length of the longest strictly increasing subsequence. Achieve O(n log n) time complexity using patience sorting / binary search.\n\nConstraints:\n• 1 <= nums.length <= 2500\n• -10^4 <= nums[i] <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: nums = [10, 9, 2, 5, 3, 7, 101, 18]\nOutput: 4\nExplanation: LIS is [2, 3, 7, 101], length 4.\n\nExample 2:\nInput: nums = [0, 1, 0, 3, 2, 3]\nOutput: 4\nExplanation: LIS is [0, 1, 2, 3].",
     "Google, Amazon, Microsoft, Meta, Apple, Flipkart, Paytm", "Dynamic Programming (LIS), Binary Search", "Medium"),

    (329, "1143. Longest Common Subsequence (LCS)", "LeetCode",
     "Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.\n\nConstraints:\n• 1 <= text1.length, text2.length <= 1000\nExpected Complexity: Time O(m * n), Space O(min(m, n))",
     "Example 1:\nInput: text1 = \"abcde\", text2 = \"ace\"\nOutput: 3\nExplanation: LCS is \"ace\" of length 3.\n\nExample 2:\nInput: text1 = \"abc\", text2 = \"def\"\nOutput: 0\nExplanation: No common characters.",
     "Amazon, Google, Microsoft, Meta, Adobe, Flipkart, TCS", "Dynamic Programming (Strings)", "Medium"),

    (330, "72. Edit Distance (Levenshtein Distance)", "LeetCode",
     "Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2. Permitted operations: Insert a character, Delete a character, or Replace a character.\n\nConstraints:\n• 0 <= word1.length, word2.length <= 500\nExpected Complexity: Time O(m * n), Space O(min(m, n))",
     "Example 1:\nInput: word1 = \"horse\", word2 = \"ros\"\nOutput: 3\nExplanation: horse -> rorse (replace h->r) -> rose (delete r) -> ros (delete e).\n\nExample 2:\nInput: word1 = \"intention\", word2 = \"execution\"\nOutput: 5\nExplanation: Minimum 5 edits transform intention to execution.",
     "Google, Amazon, Microsoft, Meta, Uber, Goldman Sachs, Adobe", "Dynamic Programming (Strings)", "Medium"),

    (331, "139. Word Break", "LeetCode",
     "Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words (words may be reused).\n\nConstraints:\n• 1 <= s.length <= 300\n• 1 <= wordDict.length <= 1000\nExpected Complexity: Time O(n^2) / O(n * L) with Trie, Space O(n)",
     "Example 1:\nInput: s = \"leetcode\", wordDict = [\"leet\", \"code\"]\nOutput: true\nExplanation: \"leetcode\" segments into \"leet\" + \"code\".\n\nExample 2:\nInput: s = \"catsandog\", wordDict = [\"cats\",\"dog\",\"sand\",\"and\",\"cat\"]\nOutput: false\nExplanation: No valid complete segmentation exists.",
     "Meta, Amazon, Google, Microsoft, Apple, Bloomberg, Uber", "Dynamic Programming, Trie, Strings", "Medium"),

    (332, "140. Word Break II", "LeetCode",
     "Given a string s and a dictionary wordDict, add spaces in s to construct a sentence where each word is a valid dictionary word. Return all such possible sentences in any order.\n\nConstraints:\n• 1 <= s.length <= 20\n• 1 <= wordDict.length <= 1000\nExpected Complexity: Time O(2^n), Space O(2^n)",
     "Example 1:\nInput: s = \"catsanddog\", wordDict = [\"cat\",\"cats\",\"and\",\"sand\",\"dog\"]\nOutput: [\"cats and dog\", \"cat sand dog\"]\nExplanation: Memoized DFS returns all valid word segmentations.\n\nExample 2:\nInput: s = \"pineapplepenapple\", wordDict = [\"apple\",\"pen\",\"applepen\",\"pine\",\"pineapple\"]\nOutput: [\"pine apple pen apple\",\"pineapple pen apple\",\"pine applepen apple\"]\nExplanation: Three distinct valid sentences.",
     "Meta, Amazon, Google, Bloomberg, Uber, Twitter", "Dynamic Programming, Backtracking, Memoization", "Hard"),

    (333, "91. Decode Ways", "LeetCode",
     "A message containing letters A-Z is encoded as '1'-'26'. Given a string s containing only digits, return the total number of ways to decode it.\n\nConstraints:\n• 1 <= s.length <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"226\"\nOutput: 3\nExplanation: \"226\" decodes as \"BZ\" (2 26), \"VF\" (22 6), or \"BBF\" (2 2 6).\n\nExample 2:\nInput: s = \"06\"\nOutput: 0\nExplanation: Leading zero is invalid.",
     "Meta, Amazon, Google, Microsoft, Uber, Goldman Sachs", "Dynamic Programming (1D), Strings", "Medium"),

    (334, "62. Unique Paths", "LeetCode",
     "A robot sits at top-left (0, 0) of an m x n grid and can only move either down or right at any point. Return the number of possible unique paths to reach bottom-right (m-1, n-1).\n\nConstraints:\n• 1 <= m, n <= 100\nExpected Complexity: Time O(min(m, n)) combinatorics / O(m * n) DP, Space O(1) / O(n)",
     "Example 1:\nInput: m = 3, n = 7\nOutput: 28\nExplanation: C(m+n-2, m-1) = C(8, 2) = 28.\n\nExample 2:\nInput: m = 3, n = 2\nOutput: 3\nExplanation: R->D->D, D->R->D, D->D->R.",
     "Google, Amazon, Meta, Microsoft, Bloomberg, Adobe", "Dynamic Programming (2D Grid), Combinatorics", "Medium"),

    (335, "64. Minimum Path Sum", "LeetCode",
     "Given an m x n grid filled with non-negative numbers, find a path from top-left to bottom-right moving only down or right that minimizes the sum of all numbers along its path.\n\nConstraints:\n• 1 <= m, n <= 200\nExpected Complexity: Time O(m * n), Space O(n)",
     "Example 1:\nInput: grid = [[1,3,1],[1,5,1],[4,2,1]]\nOutput: 7\nExplanation: Path 1 -> 3 -> 1 -> 1 -> 1 minimizes sum to 7.\n\nExample 2:\nInput: grid = [[1,2,3],[4,5,6]]\nOutput: 12\nExplanation: 1 -> 2 -> 3 -> 6 = 12.",
     "Amazon, Google, Microsoft, Meta, Goldman Sachs", "Dynamic Programming (2D Grid)", "Medium"),

    (336, "221. Maximal Square", "LeetCode",
     "Given an m x n binary matrix filled with '0's and '1's, find the largest square containing only '1's and return its area.\n\nConstraints:\n• 1 <= m, n <= 300\nExpected Complexity: Time O(m * n), Space O(n)",
     "Example 1:\nInput: matrix = [[\"1\",\"0\",\"1\",\"0\",\"0\"],[\"1\",\"0\",\"1\",\"1\",\"1\"],[\"1\",\"1\",\"1\",\"1\",\"1\"],[\"1\",\"0\",\"0\",\"1\",\"0\"]]\nOutput: 4\nExplanation: dp[i][j] = 1 + min(top, left, top-left) gives max side 2 -> area 4.\n\nExample 2:\nInput: matrix = [[\"0\",\"1\"],[\"1\",\"0\"]]\nOutput: 1\nExplanation: Max side length is 1.",
     "Google, Amazon, Microsoft, Meta, Apple, IBM", "Dynamic Programming (2D Grid)", "Medium"),

    (337, "115. Distinct Subsequences", "LeetCode",
     "Given two strings s and t, return the number of distinct subsequences of s which equals t.\n\nConstraints:\n• 1 <= s.length, t.length <= 1000\nExpected Complexity: Time O(m * n), Space O(n)",
     "Example 1:\nInput: s = \"rabbbit\", t = \"rabbit\"\nOutput: 3\nExplanation: Choose any 2 of the 3 'b's in \"rabbbit\" -> C(3, 2) = 3 ways.\n\nExample 2:\nInput: s = \"babgbag\", t = \"bag\"\nOutput: 5\nExplanation: 5 distinct index combinations form \"bag\".",
     "Google, Amazon, Meta, Microsoft, Directi", "Dynamic Programming (Strings)", "Hard"),

    (338, "44. Wildcard Matching", "LeetCode",
     "Given an input string s and a pattern p, implement wildcard pattern matching with support for '?' (matches any single character) and '*' (matches any sequence of characters including empty). Matching must cover the entire input string.\n\nConstraints:\n• 0 <= s.length, p.length <= 2000\nExpected Complexity: Time O(m * n) DP / O(m + n) greedy two-pointer, Space O(n) / O(1)",
     "Example 1:\nInput: s = \"aa\", p = \"*\"\nOutput: true\nExplanation: '*' matches the entire string \"aa\".\n\nExample 2:\nInput: s = \"adceb\", p = \"*a*b\"\nOutput: true\nExplanation: First '*' matches \"\", second '*' matches \"dce\".",
     "Google, Meta, Amazon, Microsoft, Bloomberg, Uber", "Dynamic Programming, Greedy, Strings", "Hard"),

    (339, "10. Regular Expression Matching", "LeetCode",
     "Given an input string s and a pattern p, implement regular expression matching with support for '.' (matches any single character) and '*' (matches zero or more of the preceding element) covering the entire string.\n\nConstraints:\n• 1 <= s.length, p.length <= 20\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: s = \"aab\", p = \"c*a*b\"\nOutput: true\nExplanation: 'c*' matches zero 'c's, 'a*' matches \"aa\", 'b' matches 'b'.\n\nExample 2:\nInput: s = \"mississippi\", p = \"mis*is*p*.\"\nOutput: false\nExplanation: Missing 'i' before \"pp\".",
     "Meta, Google, Amazon, Microsoft, Apple, Uber, Airbnb", "Dynamic Programming, Recursion, Strings", "Hard"),

    (340, "312. Burst Balloons (Interval / MCM DP)", "LeetCode",
     "You are given n balloons indexed 0 to n-1 with numbers nums[i]. Bursting balloon i yields nums[i-1] * nums[i] * nums[i+1] coins (out-of-bounds treated as 1), after which neighbors become adjacent. Return the maximum coins you can collect.\n\nConstraints:\n• 1 <= n <= 300\nExpected Complexity: Time O(n^3), Space O(n^2)",
     "Example 1:\nInput: nums = [3, 1, 5, 8]\nOutput: 167\nExplanation: Burst order 1 -> 5 -> 3 -> 8 yields 3*1*5 + 3*5*8 + 1*3*8 + 1*8*1 = 167.\n\nExample 2:\nInput: nums = [1, 5]\nOutput: 10\nExplanation: Burst 1 then 5 -> 5 + 5 = 10.",
     "Google, Amazon, Meta, Microsoft, Uber, Samsung", "Dynamic Programming (Interval / MCM)", "Hard"),

    (341, "1547. Minimum Cost to Cut a Stick", "LeetCode",
     "Given a wooden stick of length n and an integer array cuts where cuts[i] is a position to cut (cost of a cut equals the length of the stick currently being cut), return the minimum total cost of performing all cuts in any order.\n\nConstraints:\n• 2 <= n <= 10^6\n• 1 <= cuts.length <= 100\nExpected Complexity: Time O(m^3), Space O(m^2)",
     "Example 1:\nInput: n = 7, cuts = [1, 3, 4, 5]\nOutput: 16\nExplanation: Order [3, 5, 1, 4] gives costs 7 + 4 + 3 + 2 = 16.\n\nExample 2:\nInput: n = 9, cuts = [5, 6, 1, 4, 2]\nOutput: 22\nExplanation: Partition DP over sorted cut boundaries [0, ...cuts, n].",
     "Google, Amazon, Meta, Microsoft", "Dynamic Programming (Interval / MCM)", "Hard"),

    (342, "123. Best Time to Buy and Sell Stock III (At Most 2 Transactions)", "LeetCode",
     "You are given an array prices where prices[i] is the price of a stock on day i. Find the maximum profit you can achieve completing at most TWO transactions (must sell before buying again).\n\nConstraints:\n• 1 <= prices.length <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: prices = [3, 3, 5, 0, 0, 3, 1, 4]\nOutput: 6\nExplanation: Buy at 0 sell at 3 (+3), buy at 1 sell at 4 (+3) -> total 6.\n\nExample 2:\nInput: prices = [1, 2, 3, 4, 5]\nOutput: 4\nExplanation: Single transaction 1->5 yields 4.",
     "Amazon, Google, Meta, Microsoft, Goldman Sachs, Citadel", "Dynamic Programming (State Machine)", "Hard"),

    (343, "188. Best Time to Buy and Sell Stock IV (At Most K Transactions)", "LeetCode",
     "You are given an integer k and an array prices where prices[i] is the stock price on day i. Find the maximum profit you can achieve with at most k buy-sell transactions.\n\nConstraints:\n• 1 <= k <= 100\n• 1 <= prices.length <= 1000\nExpected Complexity: Time O(n * k), Space O(k)",
     "Example 1:\nInput: k = 2, prices = [2, 4, 1]\nOutput: 2\nExplanation: Buy at 2, sell at 4.\n\nExample 2:\nInput: k = 2, prices = [3, 2, 6, 5, 0, 3]\nOutput: 7\nExplanation: (6-2) + (3-0) = 7.",
     "Google, Amazon, Meta, Goldman Sachs, Morgan Stanley", "Dynamic Programming (State Machine)", "Hard"),

    (344, "309. Best Time to Buy and Sell Stock with Cooldown", "LeetCode",
     "Find the maximum profit with unlimited stock transactions under the restriction that after you sell your stock, you cannot buy stock on the very next day (1-day cooldown).\n\nConstraints:\n• 1 <= prices.length <= 5000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: prices = [1, 2, 3, 0, 2]\nOutput: 3\nExplanation: Buy(1), Sell(2), Cooldown(3), Buy(0), Sell(2) -> profit 3.\n\nExample 2:\nInput: prices = [1]\nOutput: 0\nExplanation: Cannot complete a transaction.",
     "Google, Amazon, Meta, Microsoft, Bloomberg", "Dynamic Programming (State Machine)", "Medium"),

    (345, "516. Longest Palindromic Subsequence", "LeetCode",
     "Given a string s, find the longest palindromic subsequence's length in s (a subsequence deletes some or no characters without changing remaining order).\n\nConstraints:\n• 1 <= s.length <= 1000\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: s = \"bbbab\"\nOutput: 4\nExplanation: Longest palindromic subsequence is \"bbbb\" (= LCS(s, reverse(s))).\n\nExample 2:\nInput: s = \"cbbd\"\nOutput: 2\nExplanation: \"bb\" has length 2.",
     "Amazon, Google, Meta, Microsoft, Uber, LinkedIn", "Dynamic Programming (Strings)", "Medium"),

    (346, "1312. Minimum Insertion Steps to Make a String Palindrome", "LeetCode",
     "Given a string s, in one step you can insert any character at any index. Return the minimum number of steps to make s a palindrome.\n\nConstraints:\n• 1 <= s.length <= 500\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: s = \"mbadm\"\nOutput: 2\nExplanation: Insert 'a' and 'd' -> \"mbdadbm\"; answer = n - LPS(s) = 5 - 3 = 2.\n\nExample 2:\nInput: s = \"leetcode\"\nOutput: 5\nExplanation: LPS is \"eee\" (length 3), so 8 - 3 = 5 insertions.",
     "Google, Amazon, Microsoft, Meta, Adobe", "Dynamic Programming (Strings)", "Hard"),

    (347, "1092. Shortest Common Supersequence", "LeetCode",
     "Given two strings str1 and str2, return the shortest string that has both str1 and str2 as subsequences. If multiple answers exist, return any of them.\n\nConstraints:\n• 1 <= str1.length, str2.length <= 1000\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: str1 = \"abac\", str2 = \"cab\"\nOutput: \"cabac\"\nExplanation: Backtrack through LCS DP table; length = m + n - LCS = 4 + 3 - 2 = 5.\n\nExample 2:\nInput: str1 = \"aaaaaaaa\", str2 = \"aaaaaaaa\"\nOutput: \"aaaaaaaa\"\nExplanation: Identical strings.",
     "Google, Amazon, Microsoft, Flipkart", "Dynamic Programming (LCS Reconstruction)", "Hard"),

    (348, "132. Palindrome Partitioning II (Minimum Cuts)", "LeetCode",
     "Given a string s, partition s such that every substring of the partition is a palindrome. Return the minimum cuts needed for a palindrome partitioning of s.\n\nConstraints:\n• 1 <= s.length <= 2000\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: s = \"aab\"\nOutput: 1\nExplanation: Cut once into [\"aa\", \"b\"].\n\nExample 2:\nInput: s = \"a\"\nOutput: 0\nExplanation: Already a palindrome.",
     "Amazon, Google, Meta, Microsoft, Adobe", "Dynamic Programming (Partition DP)", "Hard"),

    (349, "354. Russian Doll Envelopes", "LeetCode",
     "You are given a 2D array of envelopes [width, height]. One envelope fits inside another if both its width and height are strictly smaller. Return the maximum number of envelopes you can Russian doll (no rotation allowed).\n\nConstraints:\n• 1 <= envelopes.length <= 10^5\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: envelopes = [[5,4],[6,4],[6,7],[2,3]]\nOutput: 3\nExplanation: Sort width ascending, height descending on tie, then run O(n log n) LIS on heights -> [2,3]->[5,4]->[6,7].\n\nExample 2:\nInput: envelopes = [[1,1],[1,1],[1,1]]\nOutput: 1\nExplanation: Strictly greater required.",
     "Google, Amazon, Meta, Microsoft, Uber", "Dynamic Programming (2D LIS), Binary Search", "Hard"),

    (350, "368. Largest Divisible Subset", "LeetCode",
     "Given a set of distinct positive integers nums, return the largest subset answer such that every pair (answer[i], answer[j]) satisfies answer[i] % answer[j] == 0 or answer[j] % answer[i] == 0.\n\nConstraints:\n• 1 <= nums.length <= 1000\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 3]\nOutput: [1, 2] (or [1, 3])\nExplanation: Sort array and apply LIS-style DP checking divisibility.\n\nExample 2:\nInput: nums = [1, 2, 4, 8]\nOutput: [1, 2, 4, 8]\nExplanation: Every element divides the next.",
     "Google, Amazon, Meta, Microsoft", "Dynamic Programming (LIS Variant), Sorting", "Medium"),

    (351, "673. Number of Longest Increasing Subsequence", "LeetCode",
     "Given an integer array nums, return the number of longest increasing subsequences (strictly increasing).\n\nConstraints:\n• 1 <= nums.length <= 2000\nExpected Complexity: Time O(n^2) DP / O(n log n) Segment Tree, Space O(n)",
     "Example 1:\nInput: nums = [1, 3, 5, 4, 7]\nOutput: 2\nExplanation: Two LIS of length 4: [1, 3, 4, 7] and [1, 3, 5, 7].\n\nExample 2:\nInput: nums = [2, 2, 2, 2, 2]\nOutput: 5\nExplanation: Five LIS of length 1.",
     "Amazon, Google, Meta, Microsoft, Flipkart", "Dynamic Programming (LIS)", "Medium"),

    (352, "1048. Longest String Chain", "LeetCode",
     "Word A is a predecessor of word B if inserting exactly one letter anywhere in A produces B. Given an array of words, return the length of the longest possible word chain formed from words.\n\nConstraints:\n• 1 <= words.length <= 1000\n• 1 <= words[i].length <= 16\nExpected Complexity: Time O(n log n + n * L^2), Space O(n)",
     "Example 1:\nInput: words = [\"a\",\"b\",\"ba\",\"bca\",\"bda\",\"bdca\"]\nOutput: 4\nExplanation: Chain \"a\" -> \"ba\" -> \"bda\" -> \"bdca\" has length 4.\n\nExample 2:\nInput: words = [\"xbc\",\"pcxbcf\",\"xb\",\"cxbc\",\"pcxbc\"]\nOutput: 5\nExplanation: Sort by length and check deleting each single char via Hash Map DP.",
     "Google, Meta, Amazon, DoorDash, Bloomberg", "Dynamic Programming, Hash Map, Strings", "Medium"),

    (353, "887. Super Egg Drop", "LeetCode",
     "You are given k identical eggs and a building with n floors. There exists a threshold floor f (0 <= f <= n) where eggs dropped above f break and at or below f survive. Return the minimum number of moves to determine f with certainty in the worst case.\n\nConstraints:\n• 1 <= k <= 100\n• 1 <= n <= 10^4\nExpected Complexity: Time O(k * log n) or O(k * moves), Space O(k)",
     "Example 1:\nInput: k = 2, n = 6\nOutput: 3\nExplanation: Drop at floor 3; if breaks check 1,2; if survives check 5 then 4/6.\n\nExample 2:\nInput: k = 3, n = 14\nOutput: 4\nExplanation: DP(moves, k) = DP(moves-1, k-1) + DP(moves-1, k) + 1 max floors covered.",
     "Google, Amazon, Microsoft, Goldman Sachs, Uber", "Dynamic Programming, Binary Search, Math", "Hard"),

    (354, "337. House Robber III (Tree DP)", "LeetCode",
     "Houses in a neighborhood form a binary tree. Police are alerted if two directly linked (parent-child) houses are robbed on the same night. Given the root, return the maximum money you can rob.\n\nConstraints:\n• 1 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [3, 2, 3, null, 3, null, 1]\nOutput: 7\nExplanation: Rob 3 + 3 + 1 = 7.\n\nExample 2:\nInput: root = [3, 4, 5, 1, 3, null, 1]\nOutput: 9\nExplanation: Postorder DFS returns pair (rob_node, skip_node); 4 + 5 = 9.",
     "Amazon, Google, Meta, Microsoft, Uber", "Dynamic Programming (Tree DP), DFS", "Medium"),

    (355, "834. Sum of Distances in Tree (Rerooting Tree DP)", "LeetCode",
     "Given an undirected connected tree with n nodes labeled 0 to n-1 and n-1 edges, return an array answer of length n where answer[i] is the sum of distances between node i and all other nodes in the tree.\n\nConstraints:\n• 1 <= n <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 6, edges = [[0,1],[0,2],[2,3],[2,4],[2,5]]\nOutput: [8, 12, 6, 10, 10, 10]\nExplanation: Pass 1 computes subtree sizes & dist(root); Pass 2 reroots: ans[child] = ans[u] - sz[child] + (n - sz[child]).\n\nExample 2:\nInput: n = 1, edges = []\nOutput: [0]\nExplanation: Single node has distance sum 0.",
     "Google, Meta, Amazon, Uber, CodeNation", "Dynamic Programming (Rerooting Tree DP)", "Hard"),

    (356, "1235. Maximum Profit in Job Scheduling (Weighted Interval Scheduling)", "LeetCode",
     "We have n jobs where every job has startTime[i], endTime[i], and profit[i]. You cannot perform overlapping jobs (ending at time X allows starting at time X). Return the maximum profit subset.\n\nConstraints:\n• 1 <= n <= 5 * 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: startTime = [1,2,3,3], endTime = [3,4,5,6], profit = [50,10,40,70]\nOutput: 120\nExplanation: Schedule job 0 [1,3] (50) and job 3 [3,6] (70) = 120.\n\nExample 2:\nInput: startTime = [1,2,3,4,6], endTime = [3,5,10,6,9], profit = [20,20,100,70,60]\nOutput: 150\nExplanation: Sort by end time + binary search last non-overlapping job.",
     "DoorDash, Google, Amazon, Meta, Airbnb, Uber, Atlassian", "Dynamic Programming, Binary Search, Intervals", "Hard"),

    (357, "1463. Cherry Pickup II (3D Grid DP)", "LeetCode",
     "You are given a rows x cols matrix grid representing cherries in cells. Robot #1 starts at (0, 0) and Robot #2 starts at (0, cols-1). Both move down one row at a time (col-1, col, or col+1). If both land on the same cell, cherries are counted once. Return max total cherries collected.\n\nConstraints:\n• 2 <= rows, cols <= 70\nExpected Complexity: Time O(rows * cols^2), Space O(cols^2)",
     "Example 1:\nInput: grid = [[3,1,1],[2,5,1],[1,5,5],[2,1,1]]\nOutput: 24\nExplanation: Robot 1 collects 3+2+5+2=12, Robot 2 collects 1+5+5+1=12 -> 24.\n\nExample 2:\nInput: grid = [[1,0,0,0,0,0,1],[2,0,0,0,0,3,0],[2,0,9,0,0,0,0],[0,3,0,5,4,0,0],[1,0,2,3,0,0,6]]\nOutput: 28\nExplanation: DP state dp[row][c1][c2] explores 9 joint moves per row.",
     "Google, Amazon, Meta, Microsoft, Uber", "Dynamic Programming (3D Grid DP)", "Hard"),

    (358, "97. Interleaving String", "LeetCode",
     "Given strings s1, s2, and s3, find whether s3 is formed by an interleaving of s1 and s2 (preserving relative character orders of both s1 and s2).\n\nConstraints:\n• 0 <= s1.length, s2.length <= 100\nExpected Complexity: Time O(m * n), Space O(n)",
     "Example 1:\nInput: s1 = \"aabcc\", s2 = \"dbbca\", s3 = \"aadbbcbcac\"\nOutput: true\nExplanation: Interleaves chunks of s1 and s2 validly.\n\nExample 2:\nInput: s1 = \"aabcc\", s2 = \"dbbca\", s3 = \"aadbbbaccc\"\nOutput: false\nExplanation: Cannot preserve order of both strings.",
     "Amazon, Google, Meta, Microsoft, Apple", "Dynamic Programming (Strings)", "Medium"),

    (359, "279. Perfect Squares", "LeetCode",
     "Given an integer n, return the least number of perfect square numbers (1, 4, 9, 16, ...) that sum to n.\n\nConstraints:\n• 1 <= n <= 10^4\nExpected Complexity: Time O(n * sqrt(n)) DP / O(sqrt(n)) Lagrange's Four Square, Space O(n)",
     "Example 1:\nInput: n = 12\nOutput: 3\nExplanation: 12 = 4 + 4 + 4.\n\nExample 2:\nInput: n = 13\nOutput: 2\nExplanation: 13 = 4 + 9.",
     "Google, Amazon, Meta, Microsoft, Adobe", "Dynamic Programming, BFS, Math", "Medium"),

    (360, "0 - 1 Knapsack Problem", "GFG",
     "You are given weights wt[] and values val[] of N items and a knapsack of capacity W. Each item can either be included completely or excluded (0/1). Find the maximum total value that fits in capacity W.\n\nConstraints:\n• 1 <= N <= 1000\n• 1 <= W <= 1000\nExpected Complexity: Time O(N * W), Space O(W)",
     "Example 1:\nInput: N = 3, W = 4, val = [1, 2, 3], wt = [4, 5, 1]\nOutput: 3\nExplanation: Pick item 3 (wt 1, val 3) which fits in W=4.\n\nExample 2:\nInput: N = 3, W = 50, val = [60, 100, 120], wt = [10, 20, 30]\nOutput: 220\nExplanation: Pick items of weight 20 and 30 -> value 100 + 120 = 220.",
     "Amazon, Flipkart, Microsoft, Directi, Morgan Stanley, Infosys", "Dynamic Programming (0/1 Knapsack)", "Medium"),

    (361, "Matrix Chain Multiplication (MCM)", "GFG",
     "Given a sequence of matrices of dimensions arr[0]xarr[1], arr[1]xarr[2], ..., arr[n-2]xarr[n-1], find the most efficient way to multiply these matrices together by minimizing the total number of scalar multiplications.\n\nConstraints:\n• 2 <= n <= 100\n• 1 <= arr[i] <= 500\nExpected Complexity: Time O(n^3), Space O(n^2)",
     "Example 1:\nInput: arr = [40, 20, 30, 10, 30]\nOutput: 26000\nExplanation: Optimal parenthesization ((A(BC))D) costs 20*30*10 + 40*20*10 + 40*10*30 = 26000.\n\nExample 2:\nInput: arr = [10, 30, 5, 60]\nOutput: 4500\nExplanation: (AB)C costs 10*30*5 + 10*5*60 = 4500.",
     "Flipkart, Amazon, Microsoft, Directi, FactSet", "Dynamic Programming (MCM)", "Hard"),

    (362, "Rod Cutting Problem", "GFG",
     "Given a rod of length n inches and an array price[] where price[i] denotes the value of a piece of length i+1, determine the maximum value obtainable by cutting up the rod and selling the pieces.\n\nConstraints:\n• 1 <= n <= 1000\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: n = 8, price = [1, 5, 8, 9, 10, 17, 17, 20]\nOutput: 22\nExplanation: Cut into lengths 2 and 6 -> 5 + 17 = 22.\n\nExample 2:\nInput: n = 8, price = [3, 5, 8, 9, 10, 17, 17, 20]\nOutput: 24\nExplanation: Eight pieces of length 1 -> 8 * 3 = 24.",
     "Amazon, Microsoft, Google, Flipkart, Adobe, Samsung", "Dynamic Programming (Unbounded Knapsack)", "Medium"),

    (363, "Longest Common Substring", "GFG",
     "Given two strings s1 and s2, find the length of the longest common contiguous substring.\n\nConstraints:\n• 1 <= |s1|, |s2| <= 1000\nExpected Complexity: Time O(|s1| * |s2|), Space O(|s2|)",
     "Example 1:\nInput: s1 = \"ABCDGH\", s2 = \"ACDGHR\"\nOutput: 4\nExplanation: Longest common contiguous substring is \"CDGH\".\n\nExample 2:\nInput: s1 = \"ABC\", s2 = \"ACB\"\nOutput: 1\nExplanation: Only single characters match contiguously.",
     "Amazon, Microsoft, Morgan Stanley, Infosys, TCS", "Dynamic Programming (Strings)", "Medium"),

    (364, "Boolean Parenthesization (Count Ways to True)", "GFG",
     "Given a boolean expression string s containing symbols 'T', 'F' and operators '&', '|', '^', count the number of ways we can parenthesize the expression so that it evaluates to True.\n\nConstraints:\n• 1 <= |s| <= 200\nExpected Complexity: Time O(n^3), Space O(n^2)",
     "Example 1:\nInput: s = \"T|T&F^T\"\nOutput: 4\nExplanation: Four distinct parenthesizations evaluate to True.\n\nExample 2:\nInput: s = \"T^F|F\"\nOutput: 2\nExplanation: ((T^F)|F) and (T^(F|F)) both yield True.",
     "Amazon, Microsoft, Google, LinkedIn, Intuit", "Dynamic Programming (Partition / MCM)", "Hard"),

    (365, "Box Stacking Problem", "GFG",
     "You are given n types of 3D rectangular boxes with dimensions (height, width, length). You can rotate any box to use any face as base and have unlimited instances of each type. A box can be placed on top of another only if both base dimensions are strictly smaller. Find the maximum achievable stack height.\n\nConstraints:\n• 1 <= n <= 100\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: boxes = [(4,6,7), (1,2,3), (4,5,6), (10,12,32)]\nOutput: 60\nExplanation: Generate 3 rotations per box, sort descending by base area, and apply weighted LIS DP.\n\nExample 2:\nInput: boxes = [(1,4,3), (2,5,4), (3,6,1)]\nOutput: 15\nExplanation: Stack optimal orientations totaling height 15.",
     "Amazon, Microsoft, Flipkart, Google, MakeMyTrip", "Dynamic Programming (LIS Variant)", "Hard"),

    (366, "Minimum Sum Partition (Minimum Subset Sum Difference)", "GFG",
     "Given an array arr[] of size n containing non-negative integers, divide it into two subsets S1 and S2 such that the absolute difference between their sums |sum(S1) - sum(S2)| is minimized. Return the minimum difference.\n\nConstraints:\n• 1 <= n <= 100\n• sum(arr) <= 10^5\nExpected Complexity: Time O(n * sum), Space O(sum)",
     "Example 1:\nInput: arr = [1, 6, 11, 5]\nOutput: 1\nExplanation: S1 = {1, 5, 6} (12) and S2 = {11} (11) -> diff = 1.\n\nExample 2:\nInput: arr = [1, 4]\nOutput: 3\nExplanation: |4 - 1| = 3.",
     "Amazon, Flipkart, Microsoft, Directi, Morgan Stanley", "Dynamic Programming (0/1 Knapsack)", "Hard"),

    (367, "Longest Bitonic Subsequence", "GFG",
     "Given an array of positive integers nums, find the maximum length of a Bitonic subsequence — a subsequence that first strictly increases and then strictly decreases.\n\nConstraints:\n• 1 <= n <= 10^3\nExpected Complexity: Time O(n^2) or O(n log n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 5, 3, 2]\nOutput: 5\nExplanation: Entire array strictly increases (1,2,5) then strictly decreases (5,3,2).\n\nExample 2:\nInput: nums = [1, 11, 2, 10, 4, 5, 2, 1]\nOutput: 6\nExplanation: Compute LIS from left and LDS from right; max(lis[i] + lds[i] - 1) = 6.",
     "Microsoft, Amazon, Goldman Sachs, Adobe", "Dynamic Programming (LIS)", "Medium"),

    (368, "Optimal Strategy for a Game", "GFG",
     "You are given an array arr[] of size n (n is even) representing values of n coins in a row. Two players alternate picking either the first or last coin from the row. Assuming your opponent also plays optimally, determine the maximum possible amount of money you can definitely win if you go first.\n\nConstraints:\n• 2 <= n <= 1000\nExpected Complexity: Time O(n^2), Space O(n^2)",
     "Example 1:\nInput: arr = [5, 3, 7, 10]\nOutput: 15\nExplanation: First player picks 10; if opponent picks 7, first picks 5 -> 15.\n\nExample 2:\nInput: arr = [8, 15, 3, 7]\nOutput: 22\nExplanation: Pick 7, then 15 -> 22.",
     "Amazon, Microsoft, Google, Flipkart, Goldman Sachs", "Dynamic Programming (Game Theory / Interval)", "Medium"),

    (369, "Travelling Salesman Problem (Bitmask DP)", "GFG",
     "Given a complete weighted directed graph of n cities represented by an n x n cost matrix cost[][], find the minimum cost tour that starts at city 0, visits every other city exactly once, and returns to city 0.\n\nConstraints:\n• 1 <= n <= 20\nExpected Complexity: Time O(n^2 * 2^n), Space O(n * 2^n)",
     "Example 1:\nInput: cost = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]\nOutput: 80\nExplanation: Optimal tour 0 -> 1 -> 3 -> 2 -> 0 costs 10 + 25 + 30 + 15 = 80.\n\nExample 2:\nInput: cost = [[0, 111], [112, 0]]\nOutput: 223\nExplanation: 0 -> 1 -> 0 costs 111 + 112 = 223.",
     "Google, Amazon, Microsoft, Opera, Directi", "Dynamic Programming (Bitmask DP), Graphs", "Hard"),

    (370, "Maximum Sum Increasing Subsequence (MSIS)", "GFG",
     "Given an array of positive integers arr[], find the sum of the maximum sum strictly increasing subsequence of the given array.\n\nConstraints:\n• 1 <= n <= 10^3\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: arr = [1, 101, 2, 3, 100]\nOutput: 106\nExplanation: Subsequence [1, 2, 3, 100] has sum 106.\n\nExample 2:\nInput: arr = [4, 1, 2, 3]\nOutput: 6\nExplanation: [1, 2, 3] sums to 6.",
     "Amazon, Microsoft, Morgan Stanley, Flipkart, Infosys", "Dynamic Programming (LIS Variant)", "Medium"),

    (371, "Bytelandian Gold Coins (COINS)", "CodeChef",
     "In Byteland, a gold coin of value n can be exchanged at the bank for three coins of values floor(n/2), floor(n/3), and floor(n/4), OR sold for n American dollars. Given n (up to 10^9), find the maximum American dollars you can obtain.\n\nConstraints:\n• 0 <= n <= 10^9\nExpected Complexity: Time O(log^2 n) with Memoization Map, Space O(log^2 n)",
     "Example 1:\nInput: n = 12\nOutput: 13\nExplanation: Split 12 into 6, 4, 3 -> sum 13 > 12.\n\nExample 2:\nInput: n = 2\nOutput: 2\nExplanation: Splitting gives 1+0+0 = 1 < 2, so sell directly for 2.",
     "Amazon, Directi, Flipkart, Infosys, TCS", "Dynamic Programming, Memoization, Recursion", "Easy"),

    (372, "Chef and Frogs / Little Elephant and T-Shirts (TSHIRTS - Bitmask DP)", "CodeChef",
     "CodeChef TSHIRTS: There are N people (N <= 10) and 100 distinct T-shirt IDs (1..100). Each person owns a subset of T-shirts. Count the number of ways all N people can attend a party wearing pairwise distinct T-shirts, modulo 10^9 + 7.\n\nConstraints:\n• 1 <= N <= 10\n• T-shirt IDs in [1, 100]\nExpected Complexity: Time O(100 * N * 2^N), Space O(100 * 2^N)",
     "Example 1:\nInput: N = 2; Person 1 owns [5, 100, 1], Person 2 owns [2]\nOutput: 3\nExplanation: Person 1 has 3 choices, Person 2 has 1 -> 3 valid assignments.\n\nExample 2:\nInput: N = 3; all 3 own [1, 2, 3]\nOutput: 6\nExplanation: 3! = 6 ways to assign 3 shirts to 3 people.",
     "Google, Directi, CodeNation, Rubrik, Sprinklr", "Dynamic Programming (Bitmask DP)", "Hard"),

    (373, "455A. Boredom", "Codeforces",
     "Alex has a sequence a of n integers. In one step, pick an element x, earn x points, and delete all occurrences of x-1 and x+1 from the sequence. Find the maximum number of points Alex can earn.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= a[i] <= 10^5\nExpected Complexity: Time O(n + max_val), Space O(max_val)",
     "Example 1:\nInput: n = 9, a = [1, 2, 1, 3, 2, 2, 2, 2, 3]\nOutput: 10\nExplanation: Take all five 2s -> 5 * 2 = 10 (reduces to House Robber on frequency*val).\n\nExample 2:\nInput: n = 3, a = [1, 2, 3]\nOutput: 4\nExplanation: Pick 1 and 3 -> 1 + 3 = 4.",
     "Google, Amazon, Meta, Uber, Goldman Sachs", "Dynamic Programming (1D)", "Medium"),

    (374, "189A. Cut Ribbon", "Codeforces",
     "Polycarpus has a ribbon of length n and wants to cut it so that every piece has length a, b, or c, maximizing the total number of ribbon pieces.\n\nConstraints:\n• 1 <= n, a, b, c <= 4000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 5, a = 5, b = 3, c = 2\nOutput: 2\nExplanation: Cut into lengths 3 and 2 -> 2 pieces.\n\nExample 2:\nInput: n = 7, a = 5, b = 5, c = 2\nOutput: 2\nExplanation: Cut into 5 and 2 -> 2 pieces.",
     "Amazon, Flipkart, Paytm, Infosys, Wipro", "Dynamic Programming (Unbounded Knapsack)", "Easy"),

    (375, "474D. Flowers (Prefix Sum + DP)", "Codeforces",
     "Marmot eats red (R) and white (W) flowers for dinner, where white flowers can only be eaten in contiguous groups of size k. Answer t queries [a, b]: total valid ways to eat between a and b flowers, modulo 10^9 + 7.\n\nConstraints:\n• 1 <= t, k, a, b <= 10^5\nExpected Complexity: Time O(max_b + t), Space O(max_b)",
     "Example 1:\nInput: k = 2, queries = [(1, 3), (2, 3), (4, 4)]\nOutput: [6, 5, 5]\nExplanation: dp[i] = dp[i-1] + dp[i-k]; answer [a, b] in O(1) via prefix sums.\n\nExample 2:\nInput: k = 1, query = (1, 2)\nOutput: 6\nExplanation: 2^1 + 2^2 = 6.",
     "Google, Amazon, DE Shaw, Goldman Sachs, Sprinklr", "Dynamic Programming, Prefix Sum", "Medium"),

    (376, "118D. Caesar's Legions", "Codeforces",
     "Arrange n1 footmen and n2 horsemen in a line such that no more than k1 footmen stand consecutively and no more than k2 horsemen stand consecutively. Count valid arrangements modulo 10^8.\n\nConstraints:\n• 1 <= n1, n2 <= 100\n• 1 <= k1, k2 <= 10\nExpected Complexity: Time O(n1 * n2 * (k1 + k2)), Space O(n1 * n2)",
     "Example 1:\nInput: n1 = 2, n2 = 1, k1 = 1, k2 = 10\nOutput: 1\nExplanation: Only F-H-F avoids two consecutive footmen.\n\nExample 2:\nInput: n1 = 2, n2 = 3, k1 = 1, k2 = 2\nOutput: 5\nExplanation: DP(used1, used2, lastType) places blocks of size 1..k.",
     "Google, Meta, Directi, CodeNation", "Dynamic Programming (Multi-State)", "Medium"),

    (377, "489C. Given Length and Sum of Digits", "Codeforces",
     "Given positive integer m (length) and non-negative integer s (sum of digits), find the smallest and largest m-digit non-negative integers (no leading zero except single digit 0) whose digits sum to s. Print \"-1 -1\" if impossible.\n\nConstraints:\n• 1 <= m <= 100\n• 0 <= s <= 900\nExpected Complexity: Time O(m), Space O(m)",
     "Example 1:\nInput: m = 2, s = 15\nOutput: 69 96\nExplanation: Smallest is 69, largest is 96.\n\nExample 2:\nInput: m = 3, s = 0\nOutput: -1 -1\nExplanation: 3-digit number cannot have digit sum 0.",
     "Amazon, Microsoft, Flipkart, Paytm, Infosys", "Greedy, Dynamic Programming", "Easy"),

    (378, "1097B / 698A. Vacations", "Codeforces",
     "Codeforces 698A: Over n days, day i has availability a[i]: 0 (both gym/contest closed), 1 (contest open), 2 (gym open), 3 (both open). Vasya cannot do contest two days in a row or gym two days in a row. Minimize the total number of rest days.\n\nConstraints:\n• 1 <= n <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: n = 4, a = [1, 3, 2, 0]\nOutput: 2\nExplanation: Day 1 contest, Day 2 gym, Day 3 rest (gym consecutive forbidden), Day 4 rest.\n\nExample 2:\nInput: n = 7, a = [1, 3, 3, 2, 1, 2, 3]\nOutput: 0\nExplanation: Alternate contest/gym every day with zero rest.",
     "Amazon, Google, Directi, Adobe, Swiggy", "Dynamic Programming (State Machine)", "Medium"),

    (379, "543A. Writing Code", "Codeforces",
     "There are n programmers where programmer i introduces a[i] bugs per line of code. Together they must write exactly m lines of code with total bugs <= b. Count the number of valid plans (non-negative line allocations summing to m) modulo mod.\n\nConstraints:\n• 1 <= n, m <= 500\n• 0 <= b <= 500\nExpected Complexity: Time O(n * m * b), Space O(m * b)",
     "Example 1:\nInput: n = 3, m = 3, b = 3, a = [1, 1, 1], mod = 100\nOutput: 10\nExplanation: Every plan of 3 lines has exactly 3 bugs <= 3; C(3+3-1, 3) = 10.\n\nExample 2:\nInput: n = 3, m = 6, b = 5, a = [0, 1, 2], mod = 10^9+7\nOutput: 15\nExplanation: Unbounded 2D knapsack rolling over (lines, bugs).",
     "Google, Meta, Citadel, Rubrik", "Dynamic Programming (2D Knapsack)", "Hard"),

    (380, "136. Single Number", "LeetCode",
     "Given a non-empty array of integers nums, every element appears twice except for one. Find that single one in linear time and constant extra space.\n\nConstraints:\n• 1 <= nums.length <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [4, 1, 2, 1, 2]\nOutput: 4\nExplanation: XOR cancels identical pairs (x ^ x = 0), leaving 4.\n\nExample 2:\nInput: nums = [2, 2, 1]\nOutput: 1\nExplanation: 2 ^ 2 ^ 1 = 1.",
     "Amazon, Google, Apple, Microsoft, TCS, Infosys", "Bit Manipulation", "Easy"),

    (381, "137. Single Number II (Every Other Appears Thrice)", "LeetCode",
     "Given an integer array nums where every element appears three times except for one, which appears exactly once. Find the single element in O(n) time and O(1) space.\n\nConstraints:\n• 1 <= nums.length <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 2, 3, 2]\nOutput: 3\nExplanation: Sum each bit position mod 3 (or use ones/twos bitmask state machine).\n\nExample 2:\nInput: nums = [0, 1, 0, 1, 0, 1, 99]\nOutput: 99\nExplanation: Returns 99.",
     "Google, Amazon, Microsoft, Meta, Qualcomm", "Bit Manipulation", "Medium"),

    (382, "260. Single Number III (Two Unique Numbers)", "LeetCode",
     "Given an integer array nums in which exactly two elements appear only once and all the other elements appear exactly twice, find the two elements that appear only once in O(n) time and O(1) space.\n\nConstraints:\n• 2 <= nums.length <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 2, 1, 3, 2, 5]\nOutput: [3, 5]\nExplanation: XOR all gives 3^5=6; partition by rightmost set bit (diff = xor & -xor) and XOR each group.\n\nExample 2:\nInput: nums = [-1, 0]\nOutput: [-1, 0]\nExplanation: Two distinct elements.",
     "Amazon, Google, Meta, Microsoft, Cisco", "Bit Manipulation", "Medium"),

    (383, "338. Counting Bits", "LeetCode",
     "Given an integer n, return an array ans of length n + 1 such that for each i (0 <= i <= n), ans[i] is the number of 1's (popcount) in the binary representation of i, in O(n) total time.\n\nConstraints:\n• 0 <= n <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 5\nOutput: [0, 1, 1, 2, 1, 2]\nExplanation: ans[i] = ans[i >> 1] + (i & 1).\n\nExample 2:\nInput: n = 2\nOutput: [0, 1, 1]\nExplanation: Binary 0, 1, 10 have 0, 1, 1 set bits.",
     "Amazon, Google, Microsoft, Apple, Goldman Sachs", "Bit Manipulation, Dynamic Programming", "Easy"),

    (384, "191. Number of 1 Bits (Hamming Weight)", "LeetCode",
     "Write a function that takes the binary representation of a positive integer and returns the number of set bits it has (also known as the Hamming weight).\n\nConstraints:\n• 1 <= n <= 2^31 - 1\nExpected Complexity: Time O(k) via Brian Kernighan (n &= n - 1), Space O(1)",
     "Example 1:\nInput: n = 11 (binary 1011)\nOutput: 3\nExplanation: Three 1-bits.\n\nExample 2:\nInput: n = 128 (binary 10000000)\nOutput: 1\nExplanation: Single loop iteration with n & (n - 1).",
     "Apple, Microsoft, Amazon, Google, Qualcomm, TCS", "Bit Manipulation", "Easy"),

    (385, "201. Bitwise AND of Numbers Range", "LeetCode",
     "Given two integers left and right representing the range [left, right], return the bitwise AND of all numbers in this range, inclusive.\n\nConstraints:\n• 0 <= left <= right <= 2^31 - 1\nExpected Complexity: Time O(log(right)), Space O(1)",
     "Example 1:\nInput: left = 5, right = 7\nOutput: 4\nExplanation: 5 (101) & 6 (110) & 7 (111) = 4 (100) — common binary prefix.\n\nExample 2:\nInput: left = 0, right = 0\nOutput: 0\nExplanation: Single value 0.",
     "Amazon, Google, Microsoft, Meta, Samsung", "Bit Manipulation", "Medium"),

    (386, "29. Divide Two Integers (Without *, /, %)", "LeetCode",
     "Given two integers dividend and divisor, divide two integers without using multiplication, division, and mod operator. Truncate toward zero and clamp to 32-bit signed integer range.\n\nConstraints:\n• -2^31 <= dividend, divisor <= 2^31 - 1, divisor != 0\nExpected Complexity: Time O((log N)^2) or O(log N), Space O(1)",
     "Example 1:\nInput: dividend = 10, divisor = 3\nOutput: 3\nExplanation: Subtract shifted multiples (3<<1 = 6, 3<<0 = 3) -> quotient 2 + 1 = 3.\n\nExample 2:\nInput: dividend = 7, divisor = -3\nOutput: -2\nExplanation: Truncated toward zero.",
     "Meta, Amazon, Google, Microsoft, Adobe", "Bit Manipulation, Math", "Medium"),

    (387, "371. Sum of Two Integers (Without + or -)", "LeetCode",
     "Given two integers a and b, return the sum of the two integers without using the operators + and -.\n\nConstraints:\n• -1000 <= a, b <= 1000\nExpected Complexity: Time O(1) (32 bits), Space O(1)",
     "Example 1:\nInput: a = 1, b = 2\nOutput: 3\nExplanation: Sum without carry = a ^ b; carry = (a & b) << 1; repeat until carry == 0.\n\nExample 2:\nInput: a = 2, b = 3\nOutput: 5\nExplanation: Binary addition using XOR and AND.",
     "Meta, Amazon, Microsoft, Apple, Qualcomm, Samsung", "Bit Manipulation", "Medium"),

    (388, "50. Pow(x, n) (Binary Exponentiation)", "LeetCode",
     "Implement pow(x, n), which calculates x raised to the power n (i.e., x^n) handling negative exponents efficiently in logarithmic time.\n\nConstraints:\n• -100.0 < x < 100.0\n• -2^31 <= n <= 2^31 - 1\nExpected Complexity: Time O(log |n|), Space O(1)",
     "Example 1:\nInput: x = 2.00000, n = 10\nOutput: 1024.00000\nExplanation: Repeated squaring computes 2^10 in 4 steps.\n\nExample 2:\nInput: x = 2.00000, n = -2\nOutput: 0.25000\nExplanation: 1 / (2^2) = 0.25.",
     "Meta, Amazon, Google, Microsoft, LinkedIn, Bloomberg", "Math, Binary Exponentiation", "Medium"),

    (389, "204. Count Primes (Sieve of Eratosthenes)", "LeetCode",
     "Given an integer n, return the number of prime numbers that are strictly less than n.\n\nConstraints:\n• 0 <= n <= 5 * 10^6\nExpected Complexity: Time O(n log log n), Space O(n)",
     "Example 1:\nInput: n = 10\nOutput: 4\nExplanation: Primes less than 10 are 2, 3, 5, 7.\n\nExample 2:\nInput: n = 0\nOutput: 0\nExplanation: No primes exist.",
     "Amazon, Microsoft, Google, Meta, Capital One, TCS", "Math, Number Theory, Sieve of Eratosthenes", "Medium"),

    (390, "149. Max Points on a Line", "LeetCode",
     "Given an array of points where points[i] = [xi, yi] represents a point on the X-Y plane, return the maximum number of points that lie on the same straight line.\n\nConstraints:\n• 1 <= points.length <= 300\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: points = [[1,1],[2,2],[3,3]]\nOutput: 3\nExplanation: All 3 points have slope 1/1.\n\nExample 2:\nInput: points = [[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]]\nOutput: 4\nExplanation: Normalize reduced slopes (dy/gcd, dx/gcd) in a Hash Map per anchor point.",
     "Google, LinkedIn, Amazon, Meta, Apple, Uber", "Math, Geometry, Hash Map, GCD", "Hard"),

    (391, "307. Range Sum Query - Mutable (Segment Tree / Fenwick Tree)", "LeetCode",
     "Given an integer array nums, handle multiple queries: update(index, val) updates nums[index] = val, and sumRange(left, right) returns the sum of elements between indices left and right inclusive.\n\nConstraints:\n• 1 <= nums.length <= 3 * 10^4\n• Up to 3 * 10^4 calls\nExpected Complexity: Time O(log n) update & query, Space O(n)",
     "Example 1:\nInput: nums = [1, 3, 5]; sumRange(0, 2), update(1, 2), sumRange(0, 2)\nOutput: 9, 8\nExplanation: Fenwick Tree (BIT) or Segment Tree supports O(log n) point update and range sum.\n\nExample 2:\nInput: nums = [7, 2, 7, 2, 0]; update(4, 6), sumRange(0, 4)\nOutput: 24\nExplanation: Updated total sum is 24.",
     "Google, Meta, Amazon, Microsoft, Citadel", "Segment Tree, Fenwick Tree (BIT)", "Medium"),

    (392, "327. Count of Range Sum", "LeetCode",
     "Given an integer array nums and two integers lower and upper, return the number of range sums S(i, j) (i <= j) that lie in [lower, upper] inclusive.\n\nConstraints:\n• 1 <= nums.length <= 10^5\nExpected Complexity: Time O(n log n) via Merge Sort / BIT, Space O(n)",
     "Example 1:\nInput: nums = [-2, 5, -1], lower = -2, upper = 2\nOutput: 3\nExplanation: Valid ranges are [0,0] (-2), [2,2] (-1), and [0,2] (2).\n\nExample 2:\nInput: nums = [0], lower = 0, upper = 0\nOutput: 1\nExplanation: Range [0, 0] sums to 0.",
     "Google, Amazon, Meta, Citadel, Rubrik", "Divide & Conquer, Merge Sort, Fenwick Tree", "Hard"),

    (393, "732. My Calendar III (Sweep Line / Dynamic Segment Tree)", "LeetCode",
     "Implement MyCalendarThree with book(startTime, endTime) which adds event [startTime, endTime) and returns the maximum k-booking (maximum number of overlapping events at any point in time) so far.\n\nConstraints:\n• 0 <= startTime < endTime <= 10^9\n• Up to 400 calls\nExpected Complexity: Time O(n) map sweep / O(log C) lazy segtree, Space O(n)",
     "Example 1:\nInput: book(10,20), book(50,60), book(10,40), book(5,15), book(5,10), book(25,55)\nOutput: [1, 1, 2, 3, 3, 3]\nExplanation: Intervals [10,20), [10,40), [5,15) all overlap at [10,15) -> k = 3.\n\nExample 2:\nInput: book(1, 5), book(5, 10)\nOutput: [1, 1]\nExplanation: Half-open intervals do not overlap at 5.",
     "Google, Meta, Amazon, Microsoft, Uber", "Segment Tree, Sweep Line, Ordered Map", "Hard"),

    (394, "380. Insert Delete GetRandom O(1)", "LeetCode",
     "Implement the RandomizedSet class supporting insert(val), remove(val), and getRandom() (each existing element returned with uniform probability) all in average O(1) time.\n\nConstraints:\n• Up to 2 * 10^5 calls\nExpected Complexity: Time O(1) average, Space O(n)",
     "Example 1:\nInput: insert(1), remove(2), insert(2), getRandom(), remove(1), insert(2), getRandom()\nOutput: true, false, true, 1 or 2, true, false, 2\nExplanation: Dynamic array + Hash Map (val -> index); swap with last element before O(1) pop.\n\nExample 2:\nInput: insert(10), insert(10)\nOutput: true, false\nExplanation: Duplicate insert returns false.",
     "Meta, Amazon, Google, Uber, Bloomberg, LinkedIn, Twitter", "Hash Map, Arrays, Design, Randomized", "Medium"),

    (395, "981. Time Based Key-Value Store", "LeetCode",
     "Design a time-based key-value data structure storing multiple values for the same key at strictly increasing timestamps. Implement set(key, value, timestamp) and get(key, timestamp) returning the value with the largest timestamp_prev <= timestamp, or \"\".\n\nConstraints:\n• Up to 2 * 10^5 calls\nExpected Complexity: Time O(1) set, O(log n) get, Space O(n)",
     "Example 1:\nInput: set(\"foo\",\"bar\",1), get(\"foo\",1), get(\"foo\",3), set(\"foo\",\"bar2\",4), get(\"foo\",4), get(\"foo\",5)\nOutput: \"bar\", \"bar\", \"bar2\", \"bar2\"\nExplanation: Hash map of key -> sorted list of (timestamp, value) queried by binary search.\n\nExample 2:\nInput: get(\"foo\", 0)\nOutput: \"\"\nExplanation: No timestamp <= 0 exists.",
     "Google, Meta, Amazon, Netflix, Uber, DoorDash, Lyft", "Hash Map, Binary Search, Design", "Medium"),

    (396, "1146. Snapshot Array", "LeetCode",
     "Implement SnapshotArray(length) supporting set(index, val), snap() returning snap_id (0, 1, 2, ...), and get(index, snap_id) returning the value at index when snap_id was taken, without copying the entire array on snap().\n\nConstraints:\n• 1 <= length <= 5 * 10^4\n• Up to 5 * 10^4 calls\nExpected Complexity: Time O(1) set/snap, O(log S) get, Space O(updates)",
     "Example 1:\nInput: SnapshotArray(3), set(0, 5), snap(), set(0, 6), get(0, 0)\nOutput: snap()->0, get(0,0)->5\nExplanation: Each index stores a history list of (snap_id, val) queried via binary search.\n\nExample 2:\nInput: get(1, 0)\nOutput: 0\nExplanation: Unmodified cells default to 0.",
     "Google, Meta, Amazon, Rubrik, Databricks", "Binary Search, Arrays, Design", "Medium"),

    (397, "362. Design Hit Counter", "LeetCode",
     "Design a hit counter counting hits received in the past 5 minutes (300 seconds). Support hit(timestamp) and getHits(timestamp) where timestamps are monotonically non-decreasing.\n\nConstraints:\n• 1 <= timestamp <= 2 * 10^9\nExpected Complexity: Time O(1) hit, O(300) = O(1) getHits, Space O(300)",
     "Example 1:\nInput: hit(1), hit(2), hit(3), getHits(4), hit(300), getHits(300), getHits(301)\nOutput: 3, 4, 3\nExplanation: Circular array of size 300 storing (timestamp[t%300], hits[t%300]) handles high QPS.\n\nExample 2:\nInput: getHits(1000)\nOutput: 0\nExplanation: All previous hits expired (> 300s old).",
     "Dropbox, Google, Meta, Amazon, Uber, Databricks", "Queue, Circular Buffer, Design", "Medium"),

    (398, "588. Design In-Memory File System", "LeetCode",
     "Design an in-memory file system supporting ls(path), mkdir(path), addContentToFile(filePath, content), and readContentFromFile(filePath).\n\nConstraints:\n• Path length <= 100\n• Up to 300 calls\nExpected Complexity: Time O(depth + k log k), Space O(total nodes)",
     "Example 1:\nInput: mkdir(\"/a/b/c\"), addContentToFile(\"/a/b/c/d\", \"hello\"), ls(\"/\"), readContentFromFile(\"/a/b/c/d\")\nOutput: [\"a\"], \"hello\"\nExplanation: Trie-like directory tree where each node maps child names to Directory/File objects.\n\nExample 2:\nInput: ls(\"/a/b/c/d\")\nOutput: [\"d\"]\nExplanation: ls on a file returns a single-element list containing only the filename.",
     "Amazon, Google, Airbnb, DoorDash, Uber, Databricks", "Trie, Tree, Hash Map, Design", "Hard"),

    (399, "432. All O`one Data Structure", "LeetCode",
     "Design a data structure to store string counts supporting inc(key), dec(key), getMaxKey(), and getMinKey(), ALL running in strict O(1) average time complexity.\n\nConstraints:\n• Up to 5 * 10^4 calls\nExpected Complexity: Time O(1) per op, Space O(n)",
     "Example 1:\nInput: inc(\"hello\"), inc(\"hello\"), getMaxKey(), getMinKey(), inc(\"leet\"), getMaxKey(), getMinKey()\nOutput: \"hello\", \"hello\", \"hello\", \"leet\"\nExplanation: Doubly linked list of count buckets + Hash Map mapping key -> bucket node.\n\nExample 2:\nInput: dec(\"leet\"), getMinKey()\nOutput: \"hello\"\nExplanation: Key with count 0 is removed from bucket and map.",
     "LinkedIn, Meta, Google, Amazon, Uber, Twitter", "Doubly Linked List, Hash Map, Design", "Hard"),

    (400, "341. Flatten Nested List Iterator", "LeetCode",
     "You are given a nested list of integers nestedList where each element is either an integer or a list whose elements may also be integers or other lists. Implement an iterator NestedIterator with next() and hasNext() to flatten it.\n\nConstraints:\n• 1 <= nestedList.length <= 500\nExpected Complexity: Time O(1) amortized, Space O(depth)",
     "Example 1:\nInput: nestedList = [[1, 1], 2, [1, 1]]\nOutput: [1, 1, 2, 1, 1]\nExplanation: Lazy stack unpacks list elements in reverse inside hasNext().\n\nExample 2:\nInput: nestedList = [1, [4, [6]]]\nOutput: [1, 4, 6]\nExplanation: Flattens arbitrary nesting depth.",
     "Meta, Google, Amazon, LinkedIn, Twitter, Apple", "Stack, Design, Recursion", "Medium"),

    (401, "339D. Xenia and Bit Operations (Segment Tree)", "Codeforces",
     "Given an array of 2^n integers, perform alternating levels of bitwise OR and bitwise XOR bottom-up until one root integer remains. Handle m point updates (p, b) changing a[p] = b and output the new root value after each update.\n\nConstraints:\n• 1 <= n <= 17 (2^n <= 131072)\n• 1 <= m <= 10^5\nExpected Complexity: Time O(m * n), Space O(2^(n+1))",
     "Example 1:\nInput: n = 2, a = [1, 6, 3, 5]; queries: (1,4), (3,4), (1,2), (1,2)\nOutput: [1, 3, 3, 3]\nExplanation: Segment tree merges odd height levels via OR and even height levels via XOR.\n\nExample 2:\nInput: n = 1, a = [1, 2]; query: (1, 3)\nOutput: [3]\nExplanation: Single OR level: 3 | 2 = 3.",
     "Google, Meta, Directi, CodeNation, Rubrik", "Segment Tree, Bit Manipulation", "Medium"),

    (402, "380C. Sereja and Brackets (Segment Tree)", "Codeforces",
     "Given a bracket string s of '(' and ')' of length n and m range queries [l, r], find the length of the longest valid bracket SUBSEQUENCE inside s[l..r] for each query.\n\nConstraints:\n• 1 <= n <= 10^6\n• 1 <= m <= 10^5\nExpected Complexity: Time O((n + m) log n), Space O(n)",
     "Example 1:\nInput: s = \"())(())(())(\", queries = [(1,1), (2,3), (1,2), (1,12), (8,12)]\nOutput: [0, 0, 2, 10, 4]\nExplanation: Segment tree node stores (matched_pairs, unmatched_open, unmatched_close).\n\nExample 2:\nInput: s = \"(()()\", query = (1, 5)\nOutput: 4\nExplanation: Two matched pairs -> length 4.",
     "Google, Meta, Citadel, Sprinklr, CodeNation", "Segment Tree, Strings", "Hard"),

    (403, "550B. Preparing Olympiad (Bitmask Subset)", "Codeforces",
     "You have n problems with difficulties c[1..n]. Choose a subset of at least 2 problems such that total difficulty lies in [l, r] and (max difficulty - min difficulty) >= x. Count valid subsets.\n\nConstraints:\n• 1 <= n <= 15\n• 1 <= l <= r <= 10^9\nExpected Complexity: Time O(n * 2^n), Space O(1)",
     "Example 1:\nInput: n = 3, l = 5, r = 6, x = 1, c = [1, 2, 3]\nOutput: 2\nExplanation: Subsets {2, 3} (sum 5, diff 1) and {1, 2, 3} (sum 6, diff 2).\n\nExample 2:\nInput: n = 4, l = 40, r = 50, x = 10, c = [10, 20, 30, 25]\nOutput: 2\nExplanation: Enumerate all 2^n bitmasks.",
     "Amazon, Flipkart, Directi, Paytm, Infosys", "Bit Manipulation, Bitmask", "Easy"),

    (404, "Modular Exponentiation & nCr mod p (Fermat's Little Theorem)", "GFG",
     "Given n, r, and prime p = 10^9 + 7, compute the binomial coefficient nCr % p efficiently for multiple queries using precomputed factorials and modular multiplicative inverses via Fermat's Little Theorem.\n\nConstraints:\n• 1 <= r <= n <= 10^6\nExpected Complexity: Time O(n) precompute, O(1) query, Space O(n)",
     "Example 1:\nInput: n = 5, r = 2\nOutput: 10\nExplanation: 5! / (2! * 3!) = 10.\n\nExample 2:\nInput: n = 1000, r = 500\nOutput: 159835829 (mod 10^9 + 7)\nExplanation: invFact[i] = fact[i]^(p-2) mod p.",
     "Google, Amazon, Goldman Sachs, DE Shaw, CodeNation", "Math, Number Theory, Combinatorics", "Medium"),

    (405, "Range Minimum Query (Sparse Table / Segment Tree)", "GFG",
     "Given an integer array arr[] of size n and Q queries [L, R], find the minimum element in the subarray arr[L..R] in O(1) time per query after O(n log n) preprocessing using a Sparse Table.\n\nConstraints:\n• 1 <= n, Q <= 10^5\nExpected Complexity: Time O(n log n) build, O(1) query, Space O(n log n)",
     "Example 1:\nInput: arr = [7, 2, 3, 0, 5, 10, 3, 12, 18], queries = [(0,4), (4,7), (7,8)]\nOutput: [0, 3, 12]\nExplanation: Sparse table answers idempotent min(st[L][k], st[R-2^k+1][k]) in O(1).\n\nExample 2:\nInput: arr = [4, 6, 1, 5, 7, 3], query = (1, 4)\nOutput: 1\nExplanation: Minimum in [6, 1, 5, 7] is 1.",
     "Google, Meta, Directi, Sprinklr, Media.net", "Sparse Table, Segment Tree, Range Queries", "Medium"),

    (406, "Flipping Coins (FLIPCOIN - Lazy Propagation Segment Tree)", "CodeChef",
     "There are N coins initially all tails-up (0). Handle Q queries: (0, A, B) flips all coins in range [A, B], and (1, A, B) outputs how many coins in range [A, B] are currently heads-up (1).\n\nConstraints:\n• 1 <= N, Q <= 10^5\nExpected Complexity: Time O(Q log N), Space O(N)",
     "Example 1:\nInput: N = 4; (1,0,3), (0,1,2), (1,0,1), (1,0,0), (0,0,3), (1,0,3)\nOutput: [0, 1, 0, 2]\nExplanation: Lazy segment tree toggles count -> (len - count) in O(log N).\n\nExample 2:\nInput: N = 5; (0,0,4), (0,1,3), (1,0,4)\nOutput: [2]\nExplanation: Coins 0 and 4 remain heads.",
     "Google, Directi, CodeNation, Rubrik, Media.net", "Segment Tree, Lazy Propagation", "Hard"),

    (407, "Modular GCD / Prime Generator (PRIME1 - Segmented Sieve)", "CodeChef",
     "Given two integers M and N (1 <= M <= N <= 10^9, N - M <= 10^5), generate all prime numbers between M and N inclusive using the Segmented Sieve algorithm.\n\nConstraints:\n• 1 <= M <= N <= 10^9\n• N - M <= 10^5\nExpected Complexity: Time O((N-M) log log N + sqrt(N)), Space O(sqrt(N) + N - M)",
     "Example 1:\nInput: M = 1, N = 10\nOutput: [2, 3, 5, 7]\nExplanation: Primes in [1, 10].\n\nExample 2:\nInput: M = 999999900, N = 1000000000\nOutput: [999999929, 999999937]\nExplanation: Sieve base primes up to sqrt(N) = 31623, then mark multiples in [M, N].",
     "Amazon, Google, Directi, CodeNation, Adobe", "Math, Number Theory, Segmented Sieve", "Medium"),

    (408, "1201C. Maximum Median", "Codeforces",
     "You are given an array a of odd length n and an integer k. In one operation you can increment any element by 1. Find the maximum possible median of the array after at most k operations.\n\nConstraints:\n• 1 <= n <= 2 * 10^5 (odd)\n• 1 <= k, a[i] <= 10^9\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: n = 3, k = 2, a = [1, 3, 5]\nOutput: 5\nExplanation: Increment 3 twice -> [1, 5, 5], median = 5.\n\nExample 2:\nInput: n = 5, k = 5, a = [1, 2, 1, 1, 1]\nOutput: 3\nExplanation: Sort array and binary search target median over upper half a[n/2..n-1].",
     "Google, Amazon, Uber, Goldman Sachs, PhonePe", "Binary Search on Answer, Greedy, Sorting", "Medium"),

    (409, "1475C. Ball in Berland", "Codeforces",
     "There are a boys and b girls, and k pairs (boy_i, girl_i) willing to dance together. Choose 2 pairs out of the k pairs such that no boy or girl appears in both chosen pairs. Count the number of valid ways.\n\nConstraints:\n• 1 <= a, b, k <= 2 * 10^5\nExpected Complexity: Time O(k), Space O(a + b)",
     "Example 1:\nInput: a = 3, b = 4, k = 4, pairs = [(1,2),(1,3),(2,2),(3,4)]\nOutput: 4\nExplanation: For each pair (u, v), compatible pairs = k - degBoy[u] - degGirl[v] + 1; sum and divide by 2.\n\nExample 2:\nInput: a = 2, b = 2, k = 2, pairs = [(1,1),(1,2)]\nOutput: 0\nExplanation: Both pairs share boy 1.",
     "Amazon, Google, DE Shaw, Goldman Sachs, Flipkart", "Combinatorics, Graphs, Counting", "Medium"),

    (410, "1513C. Add One (Digit DP / Precomputation)", "Codeforces",
     "You are given an integer n and m operations. In one operation, replace EVERY digit d in the number with d + 1 (so 9 becomes \"10\"). Output the number of digits in the resulting number after m operations modulo 10^9 + 7.\n\nConstraints:\n• 1 <= n <= 10^9\n• 1 <= m <= 2 * 10^5\nExpected Complexity: Time O(max_m) precompute, O(log10 n) per query, Space O(max_m)",
     "Example 1:\nInput: n = 1912, m = 1\nOutput: 5\nExplanation: 1912 -> 21023 (5 digits).\n\nExample 2:\nInput: n = 999, m = 1\nOutput: 6\nExplanation: 999 -> 101010; precompute dp[m] = length produced by single digit '0' after m ops.",
     "Google, Meta, Citadel, Rubrik, Sprinklr", "Dynamic Programming, Math", "Medium"),
]

with open("/tmp/batch_5.json", "w") as f:
    json.dump(batch_5, f)
print(f"Saved batch_5 with {len(batch_5)} problems.")
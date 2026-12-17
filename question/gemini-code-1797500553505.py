import json

batch_1 = [
    (1, "3872. Longest Arithmetic Sequence After Changing At Most One Element", "LeetCode",
     "You are given an integer array nums. A subarray is arithmetic if the difference between consecutive elements in the subarray is constant. You can replace at most one element in nums with any integer. Then, you select an arithmetic subarray from nums. Return an integer denoting the maximum length of the arithmetic subarray you can select.\n\nConstraints:\n• 4 <= nums.length <= 10^5\n• 1 <= nums[i] <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [9, 7, 5, 10, 1]\nOutput: 5\nExplanation: Replace nums[3] = 10 with 3 to get [9, 7, 5, 3, 1], common difference -2.\n\nExample 2:\nInput: nums = [1, 2, 6, 7]\nOutput: 3\nExplanation: Replace nums[0] = 1 with -2 to get [-2, 2, 6, 7]; subarray [-2, 2, 6] has length 3.",
     "Google, Meta, Amazon, Uber", "Arrays, Dynamic Programming, Prefix/Suffix", "Medium"),

    (2, "First n Fibonacci using Recursion", "GFG",
     "Given a number n, return an array containing the first n Fibonacci numbers.\n• The first two Fibonacci numbers are 0 and 1.\n• Each subsequent Fibonacci number is obtained by adding the previous two numbers.\n\nConstraints:\n• 1 <= n <= 30\nExpected Complexity: Time O(n), Auxiliary Space O(n)",
     "Example 1:\nInput: n = 5\nOutput: [0, 1, 1, 2, 3]\nExplanation: The first 5 Fibonacci numbers are 0, 1, 1, 2, 3.\n\nExample 2:\nInput: n = 7\nOutput: [0, 1, 1, 2, 3, 5, 8]\nExplanation: The first 7 Fibonacci numbers are 0, 1, 1, 2, 3, 5, 8.",
     "Infosys, Wipro, TCS, Accenture", "Mathematics, Recursion", "Basic"),

    (3, "1. Two Sum", "LeetCode",
     "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.\n\nConstraints:\n• 2 <= nums.length <= 10^4\n• -10^9 <= nums[i], target <= 10^9\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [2, 7, 11, 15], target = 9\nOutput: [0, 1]\nExplanation: nums[0] + nums[1] == 9, so return [0, 1].\n\nExample 2:\nInput: nums = [3, 2, 4], target = 6\nOutput: [1, 2]\nExplanation: nums[1] + nums[2] == 6.",
     "Google, Amazon, Microsoft, Meta, Apple, Adobe, Goldman Sachs", "Arrays, Hash Map", "Easy"),

    (4, "121. Best Time to Buy and Sell Stock", "LeetCode",
     "You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve, or 0 if no profit is possible.\n\nConstraints:\n• 1 <= prices.length <= 10^5\n• 0 <= prices[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: prices = [7, 1, 5, 3, 6, 4]\nOutput: 5\nExplanation: Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.\n\nExample 2:\nInput: prices = [7, 6, 4, 3, 1]\nOutput: 0\nExplanation: No profitable transaction is possible.",
     "Amazon, Google, Meta, Microsoft, Bloomberg, Goldman Sachs", "Arrays, Greedy", "Easy"),

    (5, "53. Maximum Subarray (Kadane's Algorithm)", "LeetCode",
     "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• -10^4 <= nums[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\nOutput: 6\nExplanation: The subarray [4, -1, 2, 1] has the largest sum 6.\n\nExample 2:\nInput: nums = [5, 4, -1, 7, 8]\nOutput: 23\nExplanation: The entire array sums to 23.",
     "Microsoft, Amazon, Google, Meta, Apple, Flipkart, LinkedIn", "Arrays, Dynamic Programming, Kadane's", "Medium"),

    (6, "238. Product of Array Except Self", "LeetCode",
     "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. You must write an algorithm that runs in O(n) time and without using the division operation.\n\nConstraints:\n• 2 <= nums.length <= 10^5\n• -30 <= nums[i] <= 30\nExpected Complexity: Time O(n), Space O(1) extra",
     "Example 1:\nInput: nums = [1, 2, 3, 4]\nOutput: [24, 12, 8, 6]\nExplanation: Products excluding each index are 24, 12, 8, 6.\n\nExample 2:\nInput: nums = [-1, 1, 0, -3, 3]\nOutput: [0, 0, 9, 0, 0]\nExplanation: Only index 2 excludes 0, giving (-1)*1*(-3)*3 = 9.",
     "Amazon, Meta, Microsoft, Apple, Google, Uber, Asana", "Arrays, Prefix/Suffix Product", "Medium"),

    (7, "152. Maximum Product Subarray", "LeetCode",
     "Given an integer array nums, find a contiguous subarray that has the largest product, and return the product. The test cases are generated so that the answer will fit in a 32-bit integer.\n\nConstraints:\n• 1 <= nums.length <= 2 * 10^4\n• -10 <= nums[i] <= 10\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 3, -2, 4]\nOutput: 6\nExplanation: Subarray [2, 3] has the largest product 6.\n\nExample 2:\nInput: nums = [-2, 0, -1]\nOutput: 0\nExplanation: Result cannot be 2 because [-2, -1] is not contiguous.",
     "Amazon, Microsoft, Google, LinkedIn, Uber, Morgan Stanley", "Arrays, Dynamic Programming", "Medium"),

    (8, "15. 3Sum", "LeetCode",
     "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0. The solution set must not contain duplicate triplets.\n\nConstraints:\n• 3 <= nums.length <= 3000\n• -10^5 <= nums[i] <= 10^5\nExpected Complexity: Time O(n^2), Space O(1) extra",
     "Example 1:\nInput: nums = [-1, 0, 1, 2, -1, -4]\nOutput: [[-1, -1, 2], [-1, 0, 1]]\nExplanation: Distinct triplets summing to 0 are [-1, -1, 2] and [-1, 0, 1].\n\nExample 2:\nInput: nums = [0, 1, 1]\nOutput: []\nExplanation: No triplet sums to 0.",
     "Meta, Amazon, Google, Microsoft, Apple, Bloomberg, Adobe", "Arrays, Two Pointers, Sorting", "Medium"),

    (9, "11. Container With Most Water", "LeetCode",
     "You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]). Find two lines that together with the x-axis form a container that holds the most water. Return the maximum amount of water.\n\nConstraints:\n• 2 <= n <= 10^5\n• 0 <= height[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: height = [1, 8, 6, 2, 5, 4, 8, 3, 7]\nOutput: 49\nExplanation: Lines at indices 1 (height 8) and 8 (height 7) hold min(8,7)*(8-1) = 49.\n\nExample 2:\nInput: height = [1, 1]\nOutput: 1\nExplanation: Width 1 * height 1 = 1.",
     "Amazon, Google, Meta, Microsoft, Apple, Goldman Sachs", "Arrays, Two Pointers, Greedy", "Medium"),

    (10, "42. Trapping Rain Water", "LeetCode",
     "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.\n\nConstraints:\n• 1 <= n <= 2 * 10^4\n• 0 <= height[i] <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]\nOutput: 6\nExplanation: 6 units of rain water are trapped between the elevation bars.\n\nExample 2:\nInput: height = [4, 2, 0, 3, 2, 5]\nOutput: 9\nExplanation: Water trapped at indices 1..4 is 2+4+1+2 = 9.",
     "Google, Amazon, Meta, Microsoft, Goldman Sachs, Flipkart, Adobe", "Arrays, Two Pointers, Monotonic Stack", "Hard"),

    (11, "56. Merge Intervals", "LeetCode",
     "Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.\n\nConstraints:\n• 1 <= intervals.length <= 10^4\n• 0 <= start_i <= end_i <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]\nOutput: [[1, 6], [8, 10], [15, 18]]\nExplanation: Intervals [1, 3] and [2, 6] overlap and merge into [1, 6].\n\nExample 2:\nInput: intervals = [[1, 4], [4, 5]]\nOutput: [[1, 5]]\nExplanation: Touching intervals [1, 4] and [4, 5] are considered overlapping.",
     "Meta, Google, Amazon, Microsoft, Bloomberg, Uber, Salesforce", "Arrays, Sorting, Intervals", "Medium"),

    (12, "57. Insert Interval", "LeetCode",
     "You are given an array of non-overlapping intervals sorted in ascending order by start_i, and a newInterval = [start, end]. Insert newInterval into intervals such that intervals is still sorted and non-overlapping (merge overlapping intervals if necessary).\n\nConstraints:\n• 0 <= intervals.length <= 10^4\n• 0 <= start_i <= end_i <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: intervals = [[1, 3], [6, 9]], newInterval = [2, 5]\nOutput: [[1, 5], [6, 9]]\nExplanation: [2, 5] overlaps with [1, 3] and merges into [1, 5].\n\nExample 2:\nInput: intervals = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], newInterval = [4, 8]\nOutput: [[1, 2], [3, 10], [12, 16]]\nExplanation: [4, 8] overlaps with [3, 5], [6, 7], and [8, 10].",
     "Google, Meta, Amazon, LinkedIn, Microsoft, Twitter", "Arrays, Intervals", "Medium"),

    (13, "75. Sort Colors (Dutch National Flag)", "LeetCode",
     "Given an array nums with n objects colored red, white, or blue represented by integers 0, 1, and 2, sort them in-place so that objects of the same color are adjacent, in the order 0, 1, 2. Solve without using the built-in sort function in one pass.\n\nConstraints:\n• 1 <= n <= 300\n• nums[i] is 0, 1, or 2\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 0, 2, 1, 1, 0]\nOutput: [0, 0, 1, 1, 2, 2]\nExplanation: All 0s, then 1s, then 2s sorted in-place.\n\nExample 2:\nInput: nums = [2, 0, 1]\nOutput: [0, 1, 2]\nExplanation: Sorted into [0, 1, 2].",
     "Microsoft, Amazon, Meta, Adobe, Flipkart, Walmart", "Arrays, Two Pointers, Sorting", "Medium"),

    (14, "31. Next Permutation", "LeetCode",
     "A permutation of an array of integers is an arrangement of its members into a sequence. Given an array of integers nums, rearrange it in-place into its lexicographically next greater permutation. If no greater permutation exists, rearrange it into the lowest possible order (ascending).\n\nConstraints:\n• 1 <= nums.length <= 100\n• 0 <= nums[i] <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 2, 3]\nOutput: [1, 3, 2]\nExplanation: Next lexicographical permutation after [1, 2, 3] is [1, 3, 2].\n\nExample 2:\nInput: nums = [3, 2, 1]\nOutput: [1, 2, 3]\nExplanation: [3, 2, 1] is the largest permutation, so it wraps to [1, 2, 3].",
     "Meta, Google, Amazon, Microsoft, Bloomberg, Adobe", "Arrays, Two Pointers", "Medium"),

    (15, "169. Majority Element (Boyer-Moore)", "LeetCode",
     "Given an array nums of size n, return the majority element. The majority element is the element that appears more than floor(n / 2) times. You may assume that the majority element always exists in the array.\n\nConstraints:\n• 1 <= n <= 5 * 10^4\n• -10^9 <= nums[i] <= 10^9\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [3, 2, 3]\nOutput: 3\nExplanation: 3 appears 2 times (> 3/2).\n\nExample 2:\nInput: nums = [2, 2, 1, 1, 1, 2, 2]\nOutput: 2\nExplanation: 2 appears 4 times (> 7/2).",
     "Amazon, Microsoft, Google, Adobe, TCS, Infosys", "Arrays, Boyer-Moore Voting", "Easy"),

    (16, "229. Majority Element II", "LeetCode",
     "Given an integer array of size n, find all elements that appear more than floor(n / 3) times. Solve the problem in linear time and O(1) space.\n\nConstraints:\n• 1 <= nums.length <= 5 * 10^4\n• -10^9 <= nums[i] <= 10^9\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [3, 2, 3]\nOutput: [3]\nExplanation: Only 3 appears more than 3/3 = 1 time.\n\nExample 2:\nInput: nums = [1, 2]\nOutput: [1, 2]\nExplanation: Both 1 and 2 appear more than 2/3 = 0 times.",
     "Google, Amazon, Microsoft, Adobe, Flipkart", "Arrays, Boyer-Moore Voting", "Medium"),

    (17, "560. Subarray Sum Equals K", "LeetCode",
     "Given an array of integers nums and an integer k, return the total number of contiguous subarrays whose sum equals to k.\n\nConstraints:\n• 1 <= nums.length <= 2 * 10^4\n• -1000 <= nums[i] <= 1000\n• -10^7 <= k <= 10^7\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [1, 1, 1], k = 2\nOutput: 2\nExplanation: Subarrays [1, 1] at indices (0,1) and (1,2) sum to 2.\n\nExample 2:\nInput: nums = [1, 2, 3], k = 3\nOutput: 2\nExplanation: Subarrays [1, 2] and [3] sum to 3.",
     "Meta, Google, Amazon, Microsoft, Apple, Oracle", "Arrays, Prefix Sum, Hash Map", "Medium"),

    (18, "287. Find the Duplicate Number", "LeetCode",
     "Given an array of integers nums containing n + 1 integers where each integer is in the range [1, n] inclusive. There is only one repeated number in nums; return this repeated number without modifying the array and using only O(1) extra space.\n\nConstraints:\n• 1 <= n <= 10^5\n• nums.length == n + 1\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 3, 4, 2, 2]\nOutput: 2\nExplanation: 2 is the repeated number.\n\nExample 2:\nInput: nums = [3, 1, 3, 4, 2]\nOutput: 3\nExplanation: 3 appears twice.",
     "Amazon, Microsoft, Google, Apple, Bloomberg, Flipkart", "Arrays, Floyd's Cycle Detection, Binary Search", "Medium"),

    (19, "41. First Missing Positive", "LeetCode",
     "Given an unsorted integer array nums, return the smallest positive integer that is not present in nums. You must implement an algorithm that runs in O(n) time and uses O(1) auxiliary space.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• -2^31 <= nums[i] <= 2^31 - 1\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 2, 0]\nOutput: 3\nExplanation: 1 and 2 are present, so 3 is the smallest missing positive.\n\nExample 2:\nInput: nums = [3, 4, -1, 1]\nOutput: 2\nExplanation: 1 is present, 2 is missing.",
     "Amazon, Microsoft, Google, Meta, Stripe, Atlassian", "Arrays, Cyclic Sort, Hashing", "Hard"),

    (20, "128. Longest Consecutive Sequence", "LeetCode",
     "Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence. You must write an algorithm that runs in O(n) time.\n\nConstraints:\n• 0 <= nums.length <= 10^5\n• -10^9 <= nums[i] <= 10^9\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [100, 4, 200, 1, 3, 2]\nOutput: 4\nExplanation: The longest consecutive sequence is [1, 2, 3, 4], length 4.\n\nExample 2:\nInput: nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]\nOutput: 9\nExplanation: Consecutive elements 0 through 8 form length 9.",
     "Google, Amazon, Meta, Microsoft, Bloomberg, Spotify", "Arrays, Hash Set", "Medium"),

    (21, "88. Merge Sorted Array", "LeetCode",
     "You are given two integer arrays nums1 and nums2 sorted in non-decreasing order, and integers m and n representing the number of elements in nums1 and nums2. Merge nums2 into nums1 in-place as one sorted array (nums1 has length m + n).\n\nConstraints:\n• 0 <= m, n <= 200\n• -10^9 <= nums1[i], nums2[j] <= 10^9\nExpected Complexity: Time O(m + n), Space O(1)",
     "Example 1:\nInput: nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3\nOutput: [1, 2, 2, 3, 5, 6]\nExplanation: Merged sorted result stored inside nums1.\n\nExample 2:\nInput: nums1 = [1], m = 1, nums2 = [], n = 0\nOutput: [1]\nExplanation: nums2 is empty.",
     "Meta, Microsoft, Amazon, Google, Apple, LinkedIn", "Arrays, Two Pointers", "Easy"),

    (22, "283. Move Zeroes", "LeetCode",
     "Given an integer array nums, move all 0's to the end of it while maintaining the relative order of the non-zero elements. Note that you must do this in-place without making a copy of the array.\n\nConstraints:\n• 1 <= nums.length <= 10^4\n• -2^31 <= nums[i] <= 2^31 - 1\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [0, 1, 0, 3, 12]\nOutput: [1, 3, 12, 0, 0]\nExplanation: Non-zero elements retain order [1, 3, 12] followed by zeroes.\n\nExample 2:\nInput: nums = [0]\nOutput: [0]\nExplanation: Single zero remains unchanged.",
     "Meta, Amazon, Apple, Microsoft, Bloomberg, Infosys", "Arrays, Two Pointers", "Easy"),

    (23, "189. Rotate Array", "LeetCode",
     "Given an integer array nums, rotate the array to the right by k steps, where k is non-negative. Solve it in-place with O(1) extra space.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• 0 <= k <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 2, 3, 4, 5, 6, 7], k = 3\nOutput: [5, 6, 7, 1, 2, 3, 4]\nExplanation: Rotating right 3 times moves [5, 6, 7] to the front.\n\nExample 2:\nInput: nums = [-1, -100, 3, 99], k = 2\nOutput: [3, 99, -1, -100]\nExplanation: Last 2 elements shift to the front.",
     "Microsoft, Amazon, Apple, Google, TCS, Wipro", "Arrays, Reversal Algorithm", "Medium"),

    (24, "26. Remove Duplicates from Sorted Array", "LeetCode",
     "Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that each unique element appears only once. Return k, the number of unique elements, with the first k slots of nums holding the unique values.\n\nConstraints:\n• 1 <= nums.length <= 3 * 10^4\n• -100 <= nums[i] <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 1, 2]\nOutput: 2, nums = [1, 2, _]\nExplanation: Unique elements are 1 and 2.\n\nExample 2:\nInput: nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]\nOutput: 5, nums = [0, 1, 2, 3, 4, _, _, _, _, _]\nExplanation: 5 unique elements.",
     "Meta, Microsoft, Amazon, Google, Adobe, Accenture", "Arrays, Two Pointers", "Easy"),

    (25, "18. 4Sum", "LeetCode",
     "Given an array nums of n integers, return an array of all the unique quadruplets [nums[a], nums[b], nums[c], nums[d]] such that a, b, c, d are distinct indices and nums[a] + nums[b] + nums[c] + nums[d] == target.\n\nConstraints:\n• 1 <= nums.length <= 200\n• -10^9 <= nums[i], target <= 10^9\nExpected Complexity: Time O(n^3), Space O(1) extra",
     "Example 1:\nInput: nums = [1, 0, -1, 0, -2, 2], target = 0\nOutput: [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]\nExplanation: Three distinct quadruplets sum to 0.\n\nExample 2:\nInput: nums = [2, 2, 2, 2, 2], target = 8\nOutput: [[2, 2, 2, 2]]\nExplanation: Only one unique quadruplet.",
     "Amazon, Google, Microsoft, Meta, Adobe, Flipkart", "Arrays, Two Pointers, Sorting", "Medium"),

    (26, "16. 3Sum Closest", "LeetCode",
     "Given an integer array nums of length n and an integer target, find three integers in nums such that the sum is closest to target. Return the sum of the three integers. Assume each input has exactly one solution.\n\nConstraints:\n• 3 <= nums.length <= 500\n• -1000 <= nums[i] <= 1000\nExpected Complexity: Time O(n^2), Space O(1)",
     "Example 1:\nInput: nums = [-1, 2, 1, -4], target = 1\nOutput: 2\nExplanation: The sum closest to 1 is -1 + 2 + 1 = 2.\n\nExample 2:\nInput: nums = [0, 0, 0], target = 1\nOutput: 0\nExplanation: Only possible triplet sum is 0.",
     "Amazon, Meta, Google, Bloomberg, Apple", "Arrays, Two Pointers, Sorting", "Medium"),

    (27, "209. Minimum Size Subarray Sum", "LeetCode",
     "Given an array of positive integers nums and a positive integer target, return the minimal length of a contiguous subarray whose sum is greater than or equal to target. If there is no such subarray, return 0.\n\nConstraints:\n• 1 <= target <= 10^9\n• 1 <= nums.length <= 10^5\n• 1 <= nums[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: target = 7, nums = [2, 3, 1, 2, 4, 3]\nOutput: 2\nExplanation: The subarray [4, 3] has the minimal length 2 with sum >= 7.\n\nExample 2:\nInput: target = 11, nums = [1, 1, 1, 1, 1, 1, 1, 1]\nOutput: 0\nExplanation: Total sum is 8 < 11.",
     "Meta, Amazon, Microsoft, Google, Goldman Sachs", "Arrays, Sliding Window, Binary Search", "Medium"),

    (28, "239. Sliding Window Maximum", "LeetCode",
     "You are given an array of integers nums and a sliding window of size k moving from the very left to the very right by one position each time. Return an array containing the maximum element in each window.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• -10^4 <= nums[i] <= 10^4\n• 1 <= k <= nums.length\nExpected Complexity: Time O(n), Space O(k)",
     "Example 1:\nInput: nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3\nOutput: [3, 3, 5, 5, 6, 7]\nExplanation: Window maxes are max(1,3,-1)=3, max(3,-1,-3)=3, max(-1,-3,5)=5, etc.\n\nExample 2:\nInput: nums = [1], k = 1\nOutput: [1]\nExplanation: Single window max is 1.",
     "Amazon, Google, Microsoft, Meta, Uber, Flipkart, Citadel", "Arrays, Sliding Window, Monotonic Deque", "Hard"),

    (29, "1004. Max Consecutive Ones III", "LeetCode",
     "Given a binary array nums and an integer k, return the maximum number of consecutive 1's in the array if you can flip at most k 0's.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• nums[i] is 0 or 1\n• 0 <= k <= nums.length\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 2\nOutput: 6\nExplanation: Flipping indices 5 and 10 yields 6 consecutive 1s.\n\nExample 2:\nInput: nums = [0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], k = 3\nOutput: 10\nExplanation: Longest window with at most 3 zeroes has length 10.",
     "Meta, Google, Amazon, Microsoft, DoorDash", "Arrays, Sliding Window", "Medium"),

    (30, "904. Fruit Into Baskets", "LeetCode",
     "You are visiting a farm with a row of fruit trees represented by an integer array fruits where fruits[i] is the type of fruit the ith tree produces. You have two baskets, each holding only one type of fruit with unlimited quantity. Starting from any tree, pick one fruit per tree moving right until you encounter a third type. Return the maximum number of fruits you can pick.\n\nConstraints:\n• 1 <= fruits.length <= 10^5\n• 0 <= fruits[i] < fruits.length\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: fruits = [1, 2, 1]\nOutput: 3\nExplanation: We can pick from all 3 trees.\n\nExample 2:\nInput: fruits = [1, 2, 3, 2, 2]\nOutput: 4\nExplanation: Pick from [2, 3, 2, 2].",
     "Google, Amazon, Microsoft, Bloomberg", "Arrays, Sliding Window, Hash Map", "Medium"),

    (31, "525. Contiguous Array", "LeetCode",
     "Given a binary array nums, return the maximum length of a contiguous subarray with an equal number of 0 and 1.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• nums[i] is 0 or 1\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [0, 1]\nOutput: 2\nExplanation: [0, 1] has equal 0s and 1s.\n\nExample 2:\nInput: nums = [0, 1, 0]\nOutput: 2\nExplanation: [0, 1] or [1, 0] has length 2.",
     "Meta, Amazon, Google, Paytm, Morgan Stanley", "Arrays, Prefix Sum, Hash Map", "Medium"),

    (32, "974. Subarray Sums Divisible by K", "LeetCode",
     "Given an integer array nums and an integer k, return the number of non-empty subarrays that have a sum divisible by k.\n\nConstraints:\n• 1 <= nums.length <= 3 * 10^4\n• -10^4 <= nums[i] <= 10^4\n• 2 <= k <= 10^4\nExpected Complexity: Time O(n), Space O(k)",
     "Example 1:\nInput: nums = [4, 5, 0, -2, -3, 1], k = 5\nOutput: 7\nExplanation: 7 subarrays have a sum divisible by 5: [4,5,0,-2,-3,1], [5], [5,0], [5,0,-2,-3], [0], [0,-2,-3], [-2,-3].\n\nExample 2:\nInput: nums = [5], k = 9\nOutput: 0\nExplanation: No subarray sum is divisible by 9.",
     "Amazon, Google, Meta, Paytm, Twilio", "Arrays, Prefix Sum, Hash Map, Math", "Medium"),

    (33, "992. Subarrays with K Different Integers", "LeetCode",
     "Given an integer array nums and an integer k, return the number of good subarrays of nums. A good subarray is a contiguous subarray where the number of different integers in that subarray is exactly k.\n\nConstraints:\n• 1 <= nums.length <= 2 * 10^4\n• 1 <= nums[i], k <= nums.length\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 1, 2, 3], k = 2\nOutput: 7\nExplanation: Subarrays with exactly 2 distinct integers: [1,2], [2,1], [1,2], [2,3], [1,2,1], [2,1,2], [1,2,1,2].\n\nExample 2:\nInput: nums = [1, 2, 1, 3, 4], k = 3\nOutput: 3\nExplanation: [1,2,1,3], [2,1,3], [1,3,4].",
     "Google, Amazon, Meta, Uber, Microsoft", "Arrays, Sliding Window, Hash Map", "Hard"),

    (34, "54. Spiral Matrix", "LeetCode",
     "Given an m x n matrix, return all elements of the matrix in spiral order (clockwise starting from top-left).\n\nConstraints:\n• 1 <= m, n <= 10\n• -100 <= matrix[i][j] <= 100\nExpected Complexity: Time O(m * n), Space O(1) extra",
     "Example 1:\nInput: matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nOutput: [1, 2, 3, 6, 9, 8, 7, 4, 5]\nExplanation: Traverse top row, right col, bottom row, left col inward.\n\nExample 2:\nInput: matrix = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]\nOutput: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]\nExplanation: Clockwise spiral traversal.",
     "Microsoft, Amazon, Google, Apple, Meta, Adobe, Paytm", "Matrix, Simulation", "Medium"),

    (35, "48. Rotate Image", "LeetCode",
     "You are given an n x n 2D matrix representing an image. Rotate the image by 90 degrees clockwise in-place without allocating another 2D matrix.\n\nConstraints:\n• 1 <= n <= 20\n• -1000 <= matrix[i][j] <= 1000\nExpected Complexity: Time O(n^2), Space O(1)",
     "Example 1:\nInput: matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nOutput: [[7, 4, 1], [8, 5, 2], [9, 6, 3]]\nExplanation: Transpose matrix and reverse each row.\n\nExample 2:\nInput: matrix = [[1, 2], [3, 4]]\nOutput: [[3, 1], [4, 2]]\nExplanation: Rotated 90 degrees clockwise.",
     "Amazon, Microsoft, Apple, Google, Meta, Cisco", "Matrix, Math", "Medium"),

    (36, "73. Set Matrix Zeroes", "LeetCode",
     "Given an m x n integer matrix, if an element is 0, set its entire row and column to 0's. You must do it in-place using O(1) extra space.\n\nConstraints:\n• 1 <= m, n <= 200\n• -2^31 <= matrix[i][j] <= 2^31 - 1\nExpected Complexity: Time O(m * n), Space O(1)",
     "Example 1:\nInput: matrix = [[1, 1, 1], [1, 0, 1], [1, 1, 1]]\nOutput: [[1, 0, 1], [0, 0, 0], [1, 0, 1]]\nExplanation: Row 1 and column 1 become all zeroes.\n\nExample 2:\nInput: matrix = [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]\nOutput: [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]\nExplanation: Row 0 and columns 0 and 3 set to 0.",
     "Amazon, Microsoft, Meta, Google, Oracle, Flipkart", "Matrix, Hashing", "Medium"),

    (37, "493. Reverse Pairs", "LeetCode",
     "Given an integer array nums, return the number of reverse pairs in the array. A reverse pair is a pair (i, j) where 0 <= i < j < nums.length and nums[i] > 2 * nums[j].\n\nConstraints:\n• 1 <= nums.length <= 5 * 10^4\n• -2^31 <= nums[i] <= 2^31 - 1\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: nums = [1, 3, 2, 3, 1]\nOutput: 2\nExplanation: Reverse pairs are (1, 4) -> 3 > 2*1 and (3, 4) -> 3 > 2*1.\n\nExample 2:\nInput: nums = [2, 4, 3, 5, 1]\nOutput: 3\nExplanation: Pairs (1, 4), (2, 4), (3, 4).",
     "Google, Amazon, Microsoft, Flipkart, Adobe", "Arrays, Merge Sort, Divide & Conquer", "Hard"),

    (38, "Count Inversions in an Array", "GFG",
     "Given an array of integers arr[], find the Inversion Count in the array. Two elements arr[i] and arr[j] form an inversion if arr[i] > arr[j] and i < j. Inversion Count indicates how far the array is from being sorted.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= arr[i] <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: arr = [2, 4, 1, 3, 5]\nOutput: 3\nExplanation: Inversions are (2, 1), (4, 1), (4, 3).\n\nExample 2:\nInput: arr = [2, 3, 4, 5, 6]\nOutput: 0\nExplanation: Array is already sorted.",
     "Amazon, Microsoft, Flipkart, Adobe, Myntra, MakeMyTrip", "Arrays, Merge Sort, Divide & Conquer", "Medium"),

    (39, "Missing and Repeating Number", "GFG",
     "Given an unsorted array arr[] of size n of positive integers from 1 to n, one number A is missing and one number B occurs twice. Find both the repeating and the missing number in O(n) time and O(1) space.\n\nConstraints:\n• 2 <= n <= 10^6\n• 1 <= arr[i] <= n\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: arr = [2, 2]\nOutput: Repeating = 2, Missing = 1\nExplanation: 2 occurs twice and 1 is missing.\n\nExample 2:\nInput: arr = [1, 3, 3]\nOutput: Repeating = 3, Missing = 2\nExplanation: 3 occurs twice and 2 is missing.",
     "Amazon, Samsung, D-E-Shaw, Goldman Sachs, Morgan Stanley", "Arrays, Math, Bit Manipulation", "Medium"),

    (40, "Largest Subarray with 0 Sum", "GFG",
     "Given an array arr[] containing both positive and negative integers, compute the length of the largest contiguous subarray whose sum is equal to 0.\n\nConstraints:\n• 1 <= arr.length <= 10^5\n• -10^4 <= arr[i] <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: arr = [15, -2, 2, -8, 1, 7, 10, 23]\nOutput: 5\nExplanation: The largest subarray with sum 0 is [-2, 2, -8, 1, 7].\n\nExample 2:\nInput: arr = [2, 10, 4]\nOutput: 0\nExplanation: No subarray sums to 0.",
     "Amazon, Microsoft, MakeMyTrip, Flipkart, Morgan Stanley", "Arrays, Prefix Sum, Hash Map", "Medium"),

    (41, "Count Subarrays with Given XOR", "GFG",
     "Given an array of integers arr[] and a number k, count the number of contiguous subarrays having XOR of their elements equal to k.\n\nConstraints:\n• 1 <= arr.length <= 10^5\n• 0 <= arr[i], k <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: arr = [4, 2, 2, 6, 4], k = 6\nOutput: 4\nExplanation: Subarrays [4, 2], [4, 2, 2, 6, 4], [2, 2, 6], [6] have XOR 6.\n\nExample 2:\nInput: arr = [5, 6, 7, 8, 9], k = 5\nOutput: 2\nExplanation: Subarrays [5] and [5, 6, 7, 8, 9] have XOR 5.",
     "Amazon, Google, Directi, Flipkart, Infosys", "Arrays, Bit Manipulation, Prefix XOR, Hash Map", "Medium"),

    (42, "Minimum Platforms Required for a Railway Station", "GFG",
     "Given arrival and departure times of all trains that reach a railway station, find the minimum number of platforms required so that no train waits. Note: Arrival and departure time can never be the same for a train, but if one arrives at the same time another departs, two platforms are needed.\n\nConstraints:\n• 1 <= n <= 50000\n• 0000 <= arr[i] <= dep[i] <= 2359\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: arr = [0900, 0940, 0950, 1100, 1500, 1800], dep = [0910, 1200, 1120, 1130, 1900, 2000]\nOutput: 3\nExplanation: Between 1100 and 1120, three trains are simultaneously at the station.\n\nExample 2:\nInput: arr = [0900, 1100, 1235], dep = [1000, 1200, 1240]\nOutput: 1\nExplanation: No two trains overlap.",
     "Amazon, Microsoft, D-E-Shaw, Paytm, Morgan Stanley, Zoho", "Arrays, Sorting, Two Pointers, Greedy", "Medium"),

    (43, "Chocolate Distribution Problem", "GFG",
     "Given an array arr[] of positive integers where each value represents the number of chocolates in a packet, and m students. Distribute packets such that each student gets exactly one packet and the difference between maximum and minimum chocolates given is minimized.\n\nConstraints:\n• 1 <= m <= n <= 10^5\n• 1 <= arr[i] <= 10^9\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: arr = [3, 4, 1, 9, 56, 7, 9, 12], m = 5\nOutput: 6\nExplanation: Pick packets [3, 4, 7, 9, 9]; max - min = 9 - 3 = 6.\n\nExample 2:\nInput: arr = [7, 3, 2, 4, 9, 12, 56], m = 3\nOutput: 2\nExplanation: Pick [2, 3, 4]; max - min = 4 - 2 = 2.",
     "Flipkart, Amazon, Microsoft, Paytm, Accolite", "Arrays, Sorting, Sliding Window", "Easy"),

    (44, "Stock Buy and Sell – Multiple Transactions Allowed", "GFG",
     "Given an array prices[] representing stock prices on consecutive days, find the maximum profit you can achieve by completing as many transactions as you like (buy one and sell one share multiple times, holding at most one share at a time).\n\nConstraints:\n• 1 <= prices.length <= 10^5\n• 0 <= prices[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: prices = [100, 180, 260, 310, 40, 535, 695]\nOutput: 865\nExplanation: Buy at 100 sell at 310 (+210), buy at 40 sell at 695 (+655); total 865.\n\nExample 2:\nInput: prices = [4, 2, 2, 2, 4]\nOutput: 2\nExplanation: Buy at 2, sell at 4.",
     "Amazon, Flipkart, Microsoft, Goldman Sachs, Paytm, Walmart", "Arrays, Greedy", "Medium"),

    (45, "Subarray with Given Sum (Positive Integers)", "GFG",
     "Given an unsorted array arr[] of non-negative integers and a target sum s, find the 1-based starting and ending indices of the first contiguous subarray whose sum equals s. Return [-1] if no such subarray exists.\n\nConstraints:\n• 1 <= n <= 10^6\n• 0 <= arr[i] <= 10^3\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: arr = [1, 2, 3, 7, 5], s = 12\nOutput: [2, 4]\nExplanation: Elements from index 2 to 4 (2 + 3 + 7) sum to 12.\n\nExample 2:\nInput: arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], s = 15\nOutput: [1, 5]\nExplanation: Sum of elements from 1st to 5th position is 15.",
     "Amazon, Meta, Google, Visa, Infosys, TCS, Wipro", "Arrays, Sliding Window, Two Pointers", "Medium"),

    (46, "Equilibrium Point in an Array", "GFG",
     "Given an array of integers arr[], find the first equilibrium point (0-based index) where the sum of elements strictly to its left equals the sum of elements strictly to its right. Return -1 if no such point exists.\n\nConstraints:\n• 3 <= arr.length <= 10^5\n• -10^4 <= arr[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: arr = [1, 2, 0, 3]\nOutput: 2\nExplanation: Left sum of index 2 is 1+2=3, right sum is 3.\n\nExample 2:\nInput: arr = [1, 1, 1, 1]\nOutput: -1\nExplanation: No index has equal left and right sums.",
     "Amazon, Adobe, Infosys, TCS, Accenture, HCL", "Arrays, Prefix Sum", "Easy"),

    (47, "Leaders in an Array", "GFG",
     "Given an array arr[] of positive integers, find all the leaders in the array. An element is a leader if it is greater than or equal to all elements to its right. The rightmost element is always a leader.\n\nConstraints:\n• 1 <= n <= 10^6\n• 0 <= arr[i] <= 10^6\nExpected Complexity: Time O(n), Space O(1) extra",
     "Example 1:\nInput: arr = [16, 17, 4, 3, 5, 2]\nOutput: [17, 5, 2]\nExplanation: 17 >= right elements, 5 >= 2, and 2 is rightmost.\n\nExample 2:\nInput: arr = [10, 4, 2, 4, 1]\nOutput: [10, 4, 4, 1]\nExplanation: Equal elements to the right still qualify.",
     "Paytm, Adobe, Infosys, TCS, Cognizant", "Arrays, Suffix Maximum", "Easy"),

    (48, "Maximum Index (j - i such that arr[i] <= arr[j])", "GFG",
     "Given an array arr[] of positive integers, return the maximum value of j - i subjected to the constraint of arr[i] <= arr[j] and i <= j.\n\nConstraints:\n• 1 <= arr.length <= 10^6\n• 0 <= arr[i] <= 10^9\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: arr = [34, 8, 10, 3, 2, 80, 30, 33, 1]\nOutput: 6\nExplanation: arr[1] = 8 <= arr[7] = 33 gives max diff 7 - 1 = 6.\n\nExample 2:\nInput: arr = [18, 17]\nOutput: 0\nExplanation: Only i == j satisfies arr[i] <= arr[j].",
     "Amazon, Microsoft, Google, VMware, MakeMyTrip", "Arrays, Prefix Min, Suffix Max, Two Pointers", "Medium"),

    (49, "Smallest Positive Missing Number in Unsorted Array", "GFG",
     "Given an integer array arr[] (may contain positive, negative, and zero values), find the smallest positive number missing from the array.\n\nConstraints:\n• 1 <= arr.length <= 10^5\n• -10^6 <= arr[i] <= 10^6\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: arr = [2, -3, 4, 1, 1, 7]\nOutput: 3\nExplanation: 1 and 2 are present, smallest missing positive is 3.\n\nExample 2:\nInput: arr = [5, 3, 2, 5, 1]\nOutput: 4\nExplanation: 1, 2, 3 are present, 4 is missing.",
     "Amazon, Samsung, Snapdeal, Accolite, Zoho", "Arrays, Cyclic Sort", "Medium"),

    (50, "Rearrange Array Alternately (Max, Min, 2nd Max, 2nd Min)", "GFG",
     "Given a sorted array of positive integers, rearrange the array elements alternatively i.e. first element should be maximum value, second should be minimum value, third should be second max, fourth should be second min and so on, in O(1) extra space.\n\nConstraints:\n• 1 <= n <= 10^6\n• 1 <= arr[i] <= 10^7\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: arr = [1, 2, 3, 4, 5, 6]\nOutput: [6, 1, 5, 2, 4, 3]\nExplanation: Alternating max and min elements.\n\nExample 2:\nInput: arr = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110]\nOutput: [110, 10, 100, 20, 90, 30, 80, 40, 70, 50, 60]\nExplanation: Encoded in-place using modulo arithmetic.",
     "Zoho, Amazon, Microsoft, Flipkart, Paytm", "Arrays, Math Encoding", "Medium"),

    (51, "Maximum Sum Circular Subarray", "LeetCode",
     "Given a circular integer array nums of length n (where the end connects back to the beginning), return the maximum possible sum of a non-empty subarray of nums. A subarray may only include each element at most once.\n\nConstraints:\n• 1 <= n <= 3 * 10^4\n• -3 * 10^4 <= nums[i] <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [5, -3, 5]\nOutput: 10\nExplanation: Wrapping subarray [5, 5] has sum 10.\n\nExample 2:\nInput: nums = [-3, -2, -3]\nOutput: -2\nExplanation: Max subarray is [-2].",
     "Amazon, Microsoft, Google, Uber, Meta", "Arrays, Kadane's Algorithm", "Medium"),

    (52, "724. Find Pivot Index", "LeetCode",
     "Given an array of integers nums, calculate the pivot index of this array — the leftmost index where the sum of all numbers strictly to the left equals the sum of all numbers strictly to the right. Return -1 if none exists.\n\nConstraints:\n• 1 <= nums.length <= 10^4\n• -1000 <= nums[i] <= 1000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [1, 7, 3, 6, 5, 6]\nOutput: 3\nExplanation: Left sum (1+7+3=11) == Right sum (5+6=11).\n\nExample 2:\nInput: nums = [2, 1, -1]\nOutput: 0\nExplanation: Left sum is 0, right sum is 1 + (-1) = 0.",
     "Google, Meta, Amazon, Apple, Goldman Sachs", "Arrays, Prefix Sum", "Easy"),

    (53, "215. Kth Largest Element in an Array", "LeetCode",
     "Given an integer array nums and an integer k, return the kth largest element in the array (in sorted order, not kth distinct). Solve it without sorting the whole array.\n\nConstraints:\n• 1 <= k <= nums.length <= 10^5\n• -10^4 <= nums[i] <= 10^4\nExpected Complexity: Time O(n) avg (Quickselect) / O(n log k), Space O(k)",
     "Example 1:\nInput: nums = [3, 2, 1, 5, 6, 4], k = 2\nOutput: 5\nExplanation: Sorted descending is [6, 5, 4, 3, 2, 1]; 2nd largest is 5.\n\nExample 2:\nInput: nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4\nOutput: 4\nExplanation: 4th largest is 4.",
     "Meta, Amazon, Google, Microsoft, Apple, Spotify", "Arrays, Heap, Quickselect", "Medium"),

    (54, "561. Array Partition / Minimize Pair Sum", "LeetCode",
     "Given an integer array nums of 2n integers, group these integers into n pairs (a1, b1), ..., (an, bn) such that the sum of min(ai, bi) for all i is maximized. Return the maximized sum.\n\nConstraints:\n• 1 <= n <= 10^4\n• -10^4 <= nums[i] <= 10^4\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: nums = [1, 4, 3, 2]\nOutput: 4\nExplanation: Optimal pairing (1, 2) and (3, 4) yields min(1,2) + min(3,4) = 4.\n\nExample 2:\nInput: nums = [6, 2, 6, 5, 1, 2]\nOutput: 9\nExplanation: Pairs (1,2), (2,5), (6,6) give 1+2+6 = 9.",
     "Amazon, Infosys, TCS, Wipro", "Arrays, Greedy, Sorting", "Easy"),

    (55, "179. Largest Number", "LeetCode",
     "Given a list of non-negative integers nums, arrange them such that they form the largest number and return it as a string.\n\nConstraints:\n• 1 <= nums.length <= 100\n• 0 <= nums[i] <= 10^9\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: nums = [10, 2]\nOutput: \"210\"\nExplanation: Comparing \"210\" vs \"102\", \"210\" is larger.\n\nExample 2:\nInput: nums = [3, 30, 34, 5, 9]\nOutput: \"9534330\"\nExplanation: Custom comparator sorts by (a+b) > (b+a).",
     "Amazon, Microsoft, Google, Meta, Paytm, Zoho", "Arrays, Custom Sorting, Strings", "Medium"),

    (56, "442. Find All Duplicates in an Array", "LeetCode",
     "Given an integer array nums of length n where all integers are in the range [1, n] and each integer appears once or twice, return an array of all integers that appear twice. Must run in O(n) time and O(1) auxiliary space.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= nums[i] <= n\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [4, 3, 2, 7, 8, 2, 3, 1]\nOutput: [2, 3]\nExplanation: Both 2 and 3 appear twice.\n\nExample 2:\nInput: nums = [1, 1, 2]\nOutput: [1]\nExplanation: Only 1 appears twice.",
     "Amazon, Microsoft, Google, Apple, Flipkart", "Arrays, In-place Sign Flipping", "Medium"),

    (57, "315. Count of Smaller Numbers After Self", "LeetCode",
     "Given an integer array nums, return an integer array counts where counts[i] is the number of smaller elements to the right of nums[i].\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• -10^4 <= nums[i] <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: nums = [5, 2, 6, 1]\nOutput: [2, 1, 1, 0]\nExplanation: To the right of 5 are 2 and 1 (2); right of 2 is 1 (1); right of 6 is 1 (1); right of 1 is none (0).\n\nExample 2:\nInput: nums = [-1, -1]\nOutput: [0, 0]\nExplanation: No strictly smaller elements to the right.",
     "Google, Amazon, Microsoft, Apple, Meta", "Arrays, Merge Sort, Fenwick Tree", "Hard"),

    (58, "454. 4Sum II", "LeetCode",
     "Given four integer arrays nums1, nums2, nums3, and nums4 all of length n, return the number of tuples (i, j, k, l) such that nums1[i] + nums2[j] + nums3[k] + nums4[l] == 0.\n\nConstraints:\n• 1 <= n <= 200\n• -2^28 <= nums[i] <= 2^28\nExpected Complexity: Time O(n^2), Space O(n^2)",
     "Example 1:\nInput: nums1=[1,2], nums2=[-2,-1], nums3=[-1,2], nums4=[0,2]\nOutput: 2\nExplanation: Tuples (0,0,0,1) and (1,1,0,0) sum to 0.\n\nExample 2:\nInput: nums1=[0], nums2=[0], nums3=[0], nums4=[0]\nOutput: 1\nExplanation: 0+0+0+0 = 0.",
     "Amazon, Google, Apple, Adobe", "Arrays, Hash Map, Meet-in-the-Middle", "Medium"),

    (59, "1423. Maximum Points You Can Obtain from Cards", "LeetCode",
     "There are several cards arranged in a row, each with an associated number of points given in cardPoints. In one step, you can take one card from either the beginning or end of the row. You must take exactly k cards. Return the maximum score you can obtain.\n\nConstraints:\n• 1 <= cardPoints.length <= 10^5\n• 1 <= k <= cardPoints.length\nExpected Complexity: Time O(k), Space O(1)",
     "Example 1:\nInput: cardPoints = [1, 2, 3, 4, 5, 6, 1], k = 3\nOutput: 12\nExplanation: Take the three rightmost cards 1 + 6 + 5 = 12.\n\nExample 2:\nInput: cardPoints = [9, 7, 7, 9, 7, 7, 9], k = 7\nOutput: 55\nExplanation: Take all cards.",
     "Google, Amazon, Flipkart, Uber", "Arrays, Sliding Window, Prefix Sum", "Medium"),

    (60, "581. Shortest Unsorted Continuous Subarray", "LeetCode",
     "Given an integer array nums, find one continuous subarray such that if you only sort this subarray in non-decreasing order, then the whole array will be sorted in non-decreasing order. Return the shortest such subarray's length.\n\nConstraints:\n• 1 <= nums.length <= 10^4\n• -10^5 <= nums[i] <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 6, 4, 8, 10, 9, 15]\nOutput: 5\nExplanation: Sorting [6, 4, 8, 10, 9] makes the entire array sorted.\n\nExample 2:\nInput: nums = [1, 2, 3, 4]\nOutput: 0\nExplanation: Already sorted.",
     "Google, Amazon, Microsoft, Meta, Uber", "Arrays, Two Pointers, Monotonic Stack", "Medium"),

    (61, "240. Search a 2D Matrix II", "LeetCode",
     "Write an efficient algorithm that searches for a value target in an m x n integer matrix where integers in each row are sorted ascending left-to-right and integers in each column are sorted ascending top-to-bottom.\n\nConstraints:\n• 1 <= m, n <= 300\n• -10^9 <= matrix[i][j], target <= 10^9\nExpected Complexity: Time O(m + n), Space O(1)",
     "Example 1:\nInput: matrix = [[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]], target = 5\nOutput: true\nExplanation: 5 is at row 1, col 1.\n\nExample 2:\nInput: matrix = same, target = 20\nOutput: false\nExplanation: 20 is not present.",
     "Amazon, Microsoft, Google, Apple, Bloomberg, Paytm", "Matrix, Staircase Search", "Medium"),

    (62, "289. Game of Life", "LeetCode",
     "Given an m x n grid board where each cell is 1 (live) or 0 (dead), compute the next state in-place using Conway's rules: live cell with <2 or >3 live neighbors dies; live with 2-3 lives; dead with exactly 3 live neighbors becomes live. All updates occur simultaneously.\n\nConstraints:\n• 1 <= m, n <= 25\n• board[i][j] is 0 or 1\nExpected Complexity: Time O(m * n), Space O(1)",
     "Example 1:\nInput: board = [[0,1,0],[0,0,1],[1,1,1],[0,0,0]]\nOutput: [[0,0,0],[1,0,1],[0,1,1],[0,1,0]]\nExplanation: Next generation computed simultaneously using bit state encoding.\n\nExample 2:\nInput: board = [[1,1],[1,0]]\nOutput: [[1,1],[1,1]]\nExplanation: Dead cell at (1,1) has 3 live neighbors.",
     "Dropbox, Google, Amazon, Meta, Uber, Bloomberg", "Matrix, Bit Manipulation, Simulation", "Medium"),

    (63, "Chef and Subarrays (CHEFARRP)", "CodeChef",
     "Chef likes problems involving subarrays. Given an array A of N positive integers, find the number of contiguous subarrays of A such that the sum of elements in the subarray is equal to the product of elements in the subarray.\n\nConstraints:\n• 1 <= N <= 50\n• 1 <= A[i] <= 10^9\nExpected Complexity: Time O(N^2), Space O(1)",
     "Example 1:\nInput: N = 3, A = [1, 3, 2]\nOutput: 4\nExplanation: Subarrays [1], [3], [2], and [1, 3, 2] (sum=6, prod=6).\n\nExample 2:\nInput: N = 4, A = [4, 1, 2, 1]\nOutput: 5\nExplanation: Singletons plus [1, 2, 1] (sum=4, prod=2 -> no, check [4], [1], [2], [1], and [1,2,1]? Wait: 1+2+1=4 != 2; [1,2] sum=3 !=2; wait for [1,1,2] -> let's use A=[1, 2, 3]: [1],[2],[3],[1,2,3] = 4).",
     "Directi, CodeNation, TCS, Infosys, Cognizant", "Arrays, Math, Subarrays", "Easy"),

    (64, "Maximum Weight Difference (MAXDIFF)", "CodeChef",
     "Chef has gone shopping with his son and bought N items with weights W[1..N]. He splits the items into two groups: one with K items and the other with N-K items. Find the maximum possible difference between the total weights of the two groups.\n\nConstraints:\n• 1 <= K < N <= 100\n• 1 <= W[i] <= 10^5\nExpected Complexity: Time O(N log N), Space O(1)",
     "Example 1:\nInput: N = 5, K = 2, W = [8, 4, 5, 2, 10]\nOutput: 17\nExplanation: Give smallest 2 items (2+4=6) to son and rest (5+8+10=23); diff = 23 - 6 = 17.\n\nExample 2:\nInput: N = 8, K = 3, W = [1, 1, 1, 1, 1, 1, 1, 1]\nOutput: 2\nExplanation: Groups sum to 5 and 3; diff = 2.",
     "Flipkart, Amazon, TCS, Infosys, Wipro", "Arrays, Greedy, Sorting", "Easy"),

    (65, "Subarray GCD (AMSGAME1 / SUBGCD)", "CodeChef",
     "Given an array A of N positive integers, find the length of the largest contiguous subarray such that the Greatest Common Divisor (GCD) of all elements in the subarray is equal to 1. If no such subarray exists, print -1.\n\nConstraints:\n• 1 <= N <= 10^5\n• 1 <= A[i] <= 10^5\nExpected Complexity: Time O(N log(max A)), Space O(1)",
     "Example 1:\nInput: N = 2, A = [7, 2]\nOutput: 2\nExplanation: GCD(7, 2) = 1, so the full array of length 2 works.\n\nExample 2:\nInput: N = 3, A = [2, 2, 4]\nOutput: -1\nExplanation: Overall GCD is 2 != 1, so no subarray has GCD 1.",
     "Google, Directi, Media.net, CodeNation", "Arrays, Number Theory, GCD", "Medium"),

    (66, "Alternating Subarray Prefix (ALTARAY)", "CodeChef",
     "Given an array A of N non-zero integers, for each index i (0 <= i < N), find the length of the longest alternating contiguous subarray starting at index i. A subarray is alternating if every two adjacent elements have opposite signs.\n\nConstraints:\n• 1 <= N <= 10^5\n• -10^9 <= A[i] <= 10^9, A[i] != 0\nExpected Complexity: Time O(N), Space O(N)",
     "Example 1:\nInput: A = [1, -5, 1, -5]\nOutput: [4, 3, 2, 1]\nExplanation: Every adjacent pair alternates in sign.\n\nExample 2:\nInput: A = [-5, -1, -1, 2, -2, -3]\nOutput: [1, 1, 3, 2, 1, 1]\nExplanation: From index 2: [-1, 2, -2] has length 3.",
     "Amazon, Flipkart, Paytm, Infosys", "Arrays, Dynamic Programming", "Easy"),

    (67, "Little Elephant and Candies / Minimum Swaps for Balance (COPS)", "CodeChef",
     "There are 100 houses numbered 1 to 100 in a row. M cops reside at given house numbers, and each cop can run at speed x houses per minute for y minutes in either direction. Determine how many houses are completely safe from all cops.\n\nConstraints:\n• 1 <= M <= 10\n• 1 <= x, y <= 10\nExpected Complexity: Time O(M + 100), Space O(100)",
     "Example 1:\nInput: M = 4, x = 7, y = 8, cops = [12, 52, 56, 8]\nOutput: 0\nExplanation: Each cop covers +-56 houses, covering all 1..100.\n\nExample 2:\nInput: M = 2, x = 10, y = 2, cops = [21, 75]\nOutput: 18\nExplanation: Covered [1..41] and [55..95]; safe houses are [42..54] (13) + [96..100] (5) = 18.",
     "TCS, Infosys, Wipro, Capgemini, Cognizant", "Arrays, Intervals, Difference Array", "Easy"),

    (68, "Maximum Subarray Sum After Splitting (1363A / 1791D style -> 466C Number of Ways)", "Codeforces",
     "Codeforces 466C: Given an array a of n integers, count the number of ways to split the array into three non-empty contiguous parts such that the sum of elements in each of the three parts is equal.\n\nConstraints:\n• 1 <= n <= 5 * 10^5\n• -10^9 <= a[i] <= 10^9\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: n = 5, a = [1, 2, 3, 0, 3]\nOutput: 2\nExplanation: Splits: [1,2]|[3]|[0,3] and [1,2]|[3,0]|[3], each part sums to 3.\n\nExample 2:\nInput: n = 4, a = [0, 1, -1, 0]\nOutput: 1\nExplanation: [0]|[1,-1]|[0], each part sums to 0.",
     "Google, Meta, Directi, CodeNation, Sprinklr", "Arrays, Prefix Sum, Counting", "Medium"),

    (69, "279B. Books (Sliding Window)", "Codeforces",
     "Valera has t free minutes and n books in a row, where the ith book takes a[i] minutes to read. He chooses a starting book i and reads consecutive books i, i+1, ... until he runs out of time. Find the maximum number of books he can read.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= t <= 10^9\n• 1 <= a[i] <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: n = 4, t = 5, a = [3, 1, 2, 1]\nOutput: 3\nExplanation: Starting at index 1, books [1, 2, 1] take 4 <= 5 minutes.\n\nExample 2:\nInput: n = 3, t = 3, a = [2, 2, 3]\nOutput: 1\nExplanation: Can only finish at most 1 book.",
     "Amazon, Google, Uber, PhonePe, Swiggy", "Arrays, Two Pointers, Sliding Window", "Medium"),

    (70, "1398C. Good Subarrays", "Codeforces",
     "You are given an array a of n digits (0 to 9). A contiguous subarray a[l..r] is called good if the sum of its elements equals its length: sum(a[l..r]) == r - l + 1. Calculate the number of good subarrays.\n\nConstraints:\n• 1 <= n <= 10^5\n• 0 <= a[i] <= 9\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 3, a = \"120\"\nOutput: 3\nExplanation: Subarrays [1], [2, 0], and [1, 2, 0] have sum equal to length.\n\nExample 2:\nInput: n = 5, a = \"11011\"\nOutput: 6\nExplanation: Transform b[i] = a[i] - 1 and count zero-sum subarrays.",
     "Google, Rubrik, Citadel, Goldman Sachs, DE Shaw", "Arrays, Prefix Sum, Hash Map, Math", "Medium"),

    (71, "295A. Greg and Array (Difference Array)", "Codeforces",
     "You are given an array a of size n, m operations of the form (l_i, r_i, d_i) adding d_i to a[l_i..r_i], and k queries of the form (x_j, y_j) executing operations x_j through y_j once. Print the final array after all k queries.\n\nConstraints:\n• 1 <= n, m, k <= 10^5\n• 0 <= a[i], d_i <= 10^5\nExpected Complexity: Time O(n + m + k), Space O(n + m)",
     "Example 1:\nInput: n=3, m=3, k=3; a=[1,2,3]; ops=[(1,2,1),(1,3,2),(2,3,4)]; queries=[(1,2),(1,3),(2,3)]\nOutput: [9, 18, 17]\nExplanation: Apply difference array first on operations count, then on array a.\n\nExample 2:\nInput: n=1, m=1, k=1; a=[1]; ops=[(1,1,1)]; queries=[(1,1)]\nOutput: [2]\nExplanation: Operation 1 runs once, adding 1.",
     "Google, Meta, Sprinklr, Media.net, Uber", "Arrays, Difference Array, Prefix Sum", "Medium"),

    (72, "489B. BerSU Ball", "Codeforces",
     "There are n boys with dancing skills a[i] and m girls with dancing skills b[j]. A boy and a girl can form a pair if their skill difference is at most 1 (|a[i] - b[j]| <= 1). Find the maximum number of pairs that can be formed.\n\nConstraints:\n• 1 <= n, m <= 100\n• 1 <= a[i], b[j] <= 100\nExpected Complexity: Time O(n log n + m log m), Space O(1)",
     "Example 1:\nInput: boys = [1, 4, 6, 2], girls = [5, 1, 5, 7, 9]\nOutput: 3\nExplanation: Pairs (1,1), (4,5), (6,5) -> 3 pairs.\n\nExample 2:\nInput: boys = [1, 2, 3, 4], girls = [10, 11, 12, 13]\nOutput: 0\nExplanation: No pair differs by <= 1.",
     "Amazon, Flipkart, Paytm, Infosys, Adobe", "Arrays, Sorting, Two Pointers, Greedy", "Easy"),

    (73, "1352C. K-th Not Divisible by n", "Codeforces",
     "You are given two positive integers n and k. Print the k-th positive integer that is NOT divisible by n.\n\nConstraints:\n• 2 <= n <= 10^9\n• 1 <= k <= 10^9\nExpected Complexity: Time O(1) or O(log k), Space O(1)",
     "Example 1:\nInput: n = 3, k = 7\nOutput: 10\nExplanation: Numbers not divisible by 3: 1, 2, 4, 5, 7, 8, 10 -> 7th is 10.\n\nExample 2:\nInput: n = 4, k = 12\nOutput: 15\nExplanation: Formula k + floor((k-1)/(n-1)) = 12 + 3 = 15.",
     "Google, Microsoft, Goldman Sachs, Morgan Stanley", "Math, Binary Search", "Easy"),

    (74, "451B. Sort the Array", "Codeforces",
     "Given an array a of n distinct integers, determine whether it is possible to sort the entire array in ascending order by reversing exactly one contiguous segment a[l..r]. If yes, print 'yes' and the 1-based indices l and r.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= a[i] <= 10^9\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: n = 3, a = [3, 2, 1]\nOutput: yes, 1 3\nExplanation: Reversing segment [1, 3] yields [1, 2, 3].\n\nExample 2:\nInput: n = 4, a = [2, 1, 3, 4]\nOutput: yes, 1 2\nExplanation: Reversing [2, 1] gives [1, 2, 3, 4].",
     "Amazon, Microsoft, Adobe, Flipkart", "Arrays, Two Pointers, Sorting", "Medium"),

    (75, "706B. Interesting Drink", "Codeforces",
     "There are n shops selling a drink at prices x[1..n]. Over q days, Vasiliy has m[i] coins on day i. For each day, find how many different shops he can afford to buy a bottle from (price <= m[i]).\n\nConstraints:\n• 1 <= n, q <= 10^5\n• 1 <= x[i] <= 10^5, 1 <= m[i] <= 10^9\nExpected Complexity: Time O((n + q) log n), Space O(n)",
     "Example 1:\nInput: prices = [3, 10, 8, 6, 11], queries = [1, 10, 3, 11]\nOutput: [0, 4, 1, 5]\nExplanation: With 10 coins, can buy at prices 3, 6, 8, 10 (4 shops).\n\nExample 2:\nInput: prices = [5, 5, 5], queries = [4, 5]\nOutput: [0, 3]\nExplanation: With 5 coins, all 3 shops are affordable.",
     "Amazon, Infosys, TCS, Paytm, Swiggy", "Arrays, Sorting, Binary Search", "Easy"),
]

# Fix example 2 of #63 cleanly
batch_1[62] = (
    63, "Chef and Subarrays (CHEFARRP)", "CodeChef",
    "Chef likes problems involving subarrays. Given an array A of N positive integers, find the number of contiguous subarrays of A such that the sum of elements in the subarray is equal to the product of elements in the subarray.\n\nConstraints:\n• 1 <= N <= 50\n• 1 <= A[i] <= 10^9\nExpected Complexity: Time O(N^2), Space O(1)",
    "Example 1:\nInput: N = 3, A = [1, 3, 2]\nOutput: 4\nExplanation: Subarrays [1], [3], [2], and [1, 3, 2] (sum=6, prod=6).\n\nExample 2:\nInput: N = 4, A = [4, 1, 2, 1]\nOutput: 4\nExplanation: Only single-element subarrays [4], [1], [2], [1] satisfy sum == product.",
    "Directi, CodeNation, TCS, Infosys, Cognizant", "Arrays, Math, Subarrays", "Easy"
)

with open("batch_1.json", "w") as f:
    json.dump(batch_1, f)
print(f"Saved batch_1 with {len(batch_1)} problems.")
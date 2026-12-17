import json

batch_3 = [
    (151, "206. Reverse Linked List", "LeetCode",
     "Given the head of a singly linked list, reverse the list, and return the reversed list. Solve both iteratively and recursively.\n\nConstraints:\n• 0 <= number of nodes <= 5000\n• -5000 <= Node.val <= 5000\nExpected Complexity: Time O(n), Space O(1) iterative",
     "Example 1:\nInput: head = [1, 2, 3, 4, 5]\nOutput: [5, 4, 3, 2, 1]\nExplanation: Reversing all next pointers reverses the list.\n\nExample 2:\nInput: head = [1, 2]\nOutput: [2, 1]\nExplanation: Two nodes swapped.",
     "Amazon, Microsoft, Meta, Google, Apple, Bloomberg, TCS", "Linked List", "Easy"),

    (152, "21. Merge Two Sorted Lists", "LeetCode",
     "You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted list by splicing together the nodes of the first two lists. Return the head of the merged linked list.\n\nConstraints:\n• 0 <= length <= 50\n• -100 <= Node.val <= 100\nExpected Complexity: Time O(n + m), Space O(1)",
     "Example 1:\nInput: list1 = [1, 2, 4], list2 = [1, 3, 4]\nOutput: [1, 1, 2, 3, 4, 4]\nExplanation: Merged in non-decreasing order.\n\nExample 2:\nInput: list1 = [], list2 = [0]\nOutput: [0]\nExplanation: First list is empty.",
     "Amazon, Microsoft, Apple, Meta, Google, Adobe, Infosys", "Linked List, Two Pointers", "Easy"),

    (153, "141. Linked List Cycle", "LeetCode",
     "Given head, the head of a linked list, determine if the linked list has a cycle in it using O(1) memory.\n\nConstraints:\n• 0 <= number of nodes <= 10^4\n• -10^5 <= Node.val <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [3, 2, 0, -4], pos = 1 (tail connects to index 1)\nOutput: true\nExplanation: Fast and slow pointers meet inside the cycle.\n\nExample 2:\nInput: head = [1], pos = -1\nOutput: false\nExplanation: No cycle exists.",
     "Amazon, Microsoft, Google, Meta, Goldman Sachs, TCS", "Linked List, Floyd's Tortoise & Hare", "Easy"),

    (154, "142. Linked List Cycle II (Find Cycle Start)", "LeetCode",
     "Given the head of a linked list, return the node where the cycle begins. If there is no cycle, return null. Do not modify the linked list.\n\nConstraints:\n• 0 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [3, 2, 0, -4], pos = 1\nOutput: Node with val 2 (index 1)\nExplanation: Reset slow to head after meeting; next meeting point is cycle entry.\n\nExample 2:\nInput: head = [1, 2], pos = 0\nOutput: Node with val 1 (index 0)\nExplanation: Cycle begins at head.",
     "Amazon, Microsoft, Meta, Google, Flipkart, Adobe", "Linked List, Two Pointers", "Medium"),

    (155, "19. Remove Nth Node From End of List", "LeetCode",
     "Given the head of a linked list, remove the nth node from the end of the list and return its head in a single pass.\n\nConstraints:\n• 1 <= sz <= 30\n• 1 <= n <= sz\nExpected Complexity: Time O(L), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 4, 5], n = 2\nOutput: [1, 2, 3, 5]\nExplanation: 2nd node from end (4) is removed.\n\nExample 2:\nInput: head = [1], n = 1\nOutput: []\nExplanation: Single node removed.",
     "Meta, Amazon, Google, Microsoft, Apple, Bloomberg", "Linked List, Two Pointers", "Medium"),

    (156, "2. Add Two Numbers", "LeetCode",
     "You are given two non-empty linked lists representing two non-negative integers stored in reverse order, each node containing a single digit. Add the two numbers and return the sum as a linked list in reverse order.\n\nConstraints:\n• 1 <= length <= 100\n• 0 <= Node.val <= 9\nExpected Complexity: Time O(max(m, n)), Space O(max(m, n))",
     "Example 1:\nInput: l1 = [2, 4, 3], l2 = [5, 6, 4]\nOutput: [7, 0, 8]\nExplanation: 342 + 465 = 807.\n\nExample 2:\nInput: l1 = [9, 9, 9], l2 = [9, 9]\nOutput: [8, 9, 0, 1]\nExplanation: 999 + 99 = 1098.",
     "Amazon, Google, Microsoft, Meta, Apple, Adobe, Bloomberg", "Linked List, Math", "Medium"),

    (157, "160. Intersection of Two Linked Lists", "LeetCode",
     "Given the heads of two singly linked-lists headA and headB, return the node at which the two lists intersect. If the two linked lists have no intersection, return null. Lists must retain original structure.\n\nConstraints:\n• 1 <= m, n <= 3 * 10^4\nExpected Complexity: Time O(m + n), Space O(1)",
     "Example 1:\nInput: listA = [4, 1, 8, 4, 5], listB = [5, 6, 1, 8, 4, 5] (intersect at node 8)\nOutput: Reference to node with value 8\nExplanation: Pointer switching aligns remaining lengths.\n\nExample 2:\nInput: listA = [2, 6, 4], listB = [1, 5]\nOutput: null\nExplanation: Disjoint lists.",
     "Microsoft, Amazon, Meta, Google, Bloomberg, Adobe", "Linked List, Two Pointers", "Easy"),

    (158, "25. Reverse Nodes in k-Group", "LeetCode",
     "Given the head of a linked list, reverse the nodes of the list k at a time, and return the modified list. If the number of remaining nodes is less than k, leave them as-is. You may not alter node values, only pointers.\n\nConstraints:\n• 1 <= k <= n <= 5000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 4, 5], k = 2\nOutput: [2, 1, 4, 3, 5]\nExplanation: Groups (1,2) and (3,4) reversed; 5 stays as-is.\n\nExample 2:\nInput: head = [1, 2, 3, 4, 5], k = 3\nOutput: [3, 2, 1, 4, 5]\nExplanation: First 3 nodes reversed; remaining 2 untouched.",
     "Amazon, Microsoft, Meta, Google, Apple, Uber, Flipkart", "Linked List, Recursion", "Hard"),

    (159, "23. Merge k Sorted Lists", "LeetCode",
     "You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.\n\nConstraints:\n• 0 <= k <= 10^4\n• Total nodes across all lists <= 10^4\nExpected Complexity: Time O(N log k), Space O(k)",
     "Example 1:\nInput: lists = [[1, 4, 5], [1, 3, 4], [2, 6]]\nOutput: [1, 1, 2, 3, 4, 4, 5, 6]\nExplanation: Use a min-heap of size k or divide-and-conquer pairwise merging.\n\nExample 2:\nInput: lists = []\nOutput: []\nExplanation: Empty list array.",
     "Meta, Amazon, Google, Microsoft, Apple, Uber, LinkedIn", "Linked List, Heap, Divide & Conquer", "Hard"),

    (160, "138. Copy List with Random Pointer", "LeetCode",
     "A linked list of length n is given such that each node contains an additional random pointer which could point to any node in the list or null. Construct a deep copy of the list.\n\nConstraints:\n• 0 <= n <= 1000\nExpected Complexity: Time O(n), Space O(1) via interweaving nodes",
     "Example 1:\nInput: head = [[7,null],[13,0],[11,4],[10,2],[1,0]]\nOutput: Deep copy with identical val, next, and random structure\nExplanation: Interweave cloned nodes A->A'->B->B', copy random pointers, then separate.\n\nExample 2:\nInput: head = [[1,1],[2,1]]\nOutput: Deep copy of 2-node list\nExplanation: No node in copy points to original list.",
     "Meta, Amazon, Microsoft, Google, Bloomberg, Adobe", "Linked List, Hash Map", "Medium"),

    (161, "146. LRU Cache", "LeetCode",
     "Design a data structure that follows Least Recently Used (LRU) cache constraints: LRUCache(capacity), int get(key) returns value or -1, void put(key, value) inserts/updates and evicts least recently used key if capacity exceeded. Both get and put must run in O(1) average time.\n\nConstraints:\n• 1 <= capacity <= 3000\n• Up to 2 * 10^5 calls\nExpected Complexity: Time O(1) per op, Space O(capacity)",
     "Example 1:\nInput: LRUCache(2), put(1,1), put(2,2), get(1), put(3,3), get(2)\nOutput: get(1)->1, get(2)->-1\nExplanation: Accessing key 1 made key 2 least recently used, so put(3,3) evicted key 2.\n\nExample 2:\nInput: put(4,4), get(1), get(3), get(4)\nOutput: -1, 3, 4\nExplanation: Key 1 evicted when 4 inserted.",
     "Amazon, Meta, Google, Microsoft, Uber, Apple, Atlassian, Flipkart", "Linked List, Doubly Linked List, Hash Map, Design", "Medium"),

    (162, "460. LFU Cache", "LeetCode",
     "Design and implement a data structure for a Least Frequently Used (LFU) cache supporting get(key) and put(key, value) in O(1) average time. On frequency tie during eviction, evict the least recently used key.\n\nConstraints:\n• 1 <= capacity <= 10^4\n• Up to 2 * 10^5 calls\nExpected Complexity: Time O(1) per op, Space O(capacity)",
     "Example 1:\nInput: LFUCache(2), put(1,1), put(2,2), get(1), put(3,3), get(2), get(3)\nOutput: get(1)->1, get(2)->-1, get(3)->3\nExplanation: Key 1 has freq 2 while key 2 has freq 1, so key 2 is evicted.\n\nExample 2:\nInput: put(4,4), get(1), get(3), get(4)\nOutput: get(1)->-1, get(3)->3, get(4)->4\nExplanation: Keys 1 and 3 tied at freq 2? Key 1 was less recent -> evicted.",
     "Amazon, Google, Meta, Microsoft, Bloomberg, Uber", "Linked List, Hash Map, Design", "Hard"),

    (163, "234. Palindrome Linked List", "LeetCode",
     "Given the head of a singly linked list, return true if it is a palindrome or false otherwise. Solve in O(n) time and O(1) space.\n\nConstraints:\n• 1 <= n <= 10^5\n• 0 <= Node.val <= 9\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 2, 1]\nOutput: true\nExplanation: Reverse second half and compare with first half.\n\nExample 2:\nInput: head = [1, 2]\nOutput: false\nExplanation: 1 != 2.",
     "Amazon, Meta, Microsoft, Google, Apple, Infosys", "Linked List, Two Pointers", "Easy"),

    (164, "143. Reorder List", "LeetCode",
     "Given a singly linked list L0 -> L1 -> ... -> Ln-1 -> Ln, reorder it in-place to L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ... without modifying node values.\n\nConstraints:\n• 1 <= n <= 5 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 4]\nOutput: [1, 4, 2, 3]\nExplanation: Find mid, reverse second half, interleave halves.\n\nExample 2:\nInput: head = [1, 2, 3, 4, 5]\nOutput: [1, 5, 2, 4, 3]\nExplanation: Reordered in-place.",
     "Meta, Amazon, Microsoft, Google, Bloomberg", "Linked List, Two Pointers", "Medium"),

    (165, "148. Sort List (Merge Sort on Linked List)", "LeetCode",
     "Given the head of a linked list, return the list after sorting it in ascending order in O(n log n) time and O(1) extra space (or O(log n) recursion stack).\n\nConstraints:\n• 0 <= n <= 5 * 10^4\nExpected Complexity: Time O(n log n), Space O(log n) / O(1)",
     "Example 1:\nInput: head = [4, 2, 1, 3]\nOutput: [1, 2, 3, 4]\nExplanation: Split via slow/fast pointers and merge sort.\n\nExample 2:\nInput: head = [-1, 5, 3, 4, 0]\nOutput: [-1, 0, 3, 4, 5]\nExplanation: Sorted ascending.",
     "Microsoft, Amazon, Meta, Google, ByteDance", "Linked List, Merge Sort", "Medium"),

    (166, "61. Rotate List", "LeetCode",
     "Given the head of a linked list, rotate the list to the right by k places.\n\nConstraints:\n• 0 <= n <= 500\n• 0 <= k <= 2 * 10^9\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 4, 5], k = 2\nOutput: [4, 5, 1, 2, 3]\nExplanation: Connect tail to head to form ring, break at n - (k % n).\n\nExample 2:\nInput: head = [0, 1, 2], k = 4\nOutput: [2, 0, 1]\nExplanation: 4 % 3 = 1 rotation right.",
     "Amazon, Microsoft, LinkedIn, Bloomberg, Paytm", "Linked List, Two Pointers", "Medium"),

    (167, "Flattening a Linked List", "GFG",
     "Given a linked list where every node represents a sorted sub-linked-list using a bottom pointer and is linked to the next list via a next pointer, flatten all nodes into a single sorted linked list using the bottom pointer.\n\nConstraints:\n• 0 <= N <= 50\n• 1 <= Mi <= 20\nExpected Complexity: Time O(N * M), Space O(1) auxiliary",
     "Example 1:\nInput: 5->10->19->28 with sorted bottom lists [5,7,8,30], [10,20], [19,22,50], [28,35,40,45]\nOutput: 5->7->8->10->19->20->22->28->30->35->40->45->50\nExplanation: Recursively merge rightmost sorted lists.\n\nExample 2:\nInput: [5,7,8] -> [10,20]\nOutput: 5->7->8->10->20\nExplanation: Single merged sorted chain.",
     "Amazon, Microsoft, Flipkart, Paytm, Goldman Sachs, Qualcomm", "Linked List, Merge", "Medium"),

    (168, "Detect and Remove Loop in Linked List", "GFG",
     "Given the head of a linked list that may contain a loop, remove the loop from the linked list if it exists without losing any nodes.\n\nConstraints:\n• 1 <= n <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: 1 -> 3 -> 4 -> (back to 3)\nOutput: 1 -> 3 -> 4 -> NULL\nExplanation: Find loop start via Floyd's algorithm and set last node's next to NULL.\n\nExample 2:\nInput: 1 -> 8 -> 3 -> 4 -> NULL\nOutput: 1 -> 8 -> 3 -> 4 -> NULL\nExplanation: No loop present.",
     "Amazon, Microsoft, Morgan Stanley, MakeMyTrip, Oracle, Samsung", "Linked List, Floyd's Cycle", "Medium"),

    (169, "20. Valid Parentheses", "LeetCode",
     "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid: open brackets must be closed by the same type and in the correct order.\n\nConstraints:\n• 1 <= s.length <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"()[]{}\"\nOutput: true\nExplanation: All brackets match properly.\n\nExample 2:\nInput: s = \"(]\"\nOutput: false\nExplanation: Mismatched bracket types.",
     "Amazon, Meta, Google, Microsoft, Bloomberg, Adobe, TCS", "Stack, Strings", "Easy"),

    (170, "155. Min Stack", "LeetCode",
     "Design a stack that supports push, pop, top, and retrieving the minimum element in constant O(1) time.\n\nConstraints:\n• -2^31 <= val <= 2^31 - 1\n• At most 3 * 10^4 calls\nExpected Complexity: Time O(1) per op, Space O(n)",
     "Example 1:\nInput: push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()\nOutput: getMin()->-3, top()->0, getMin()->-2\nExplanation: Track running minimum alongside each stack entry or via encoded diff.\n\nExample 2:\nInput: push(5), push(3), getMin(), pop(), getMin()\nOutput: 3, 5\nExplanation: Minimum restores to 5 after popping 3.",
     "Amazon, Google, Microsoft, Meta, Bloomberg, Goldman Sachs", "Stack, Design", "Medium"),

    (171, "84. Largest Rectangle in Histogram", "LeetCode",
     "Given an array of integers heights representing the histogram's bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.\n\nConstraints:\n• 1 <= heights.length <= 10^5\n• 0 <= heights[i] <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: heights = [2, 1, 5, 6, 2, 3]\nOutput: 10\nExplanation: Bars of height 5 and 6 form a rectangle of height 5 and width 2 = 10.\n\nExample 2:\nInput: heights = [2, 4]\nOutput: 4\nExplanation: Bar of height 4 (area 4) or both bars at height 2 (area 4).",
     "Amazon, Google, Microsoft, Meta, Uber, Adobe, Flipkart", "Monotonic Stack, Arrays", "Hard"),

    (172, "85. Maximal Rectangle", "LeetCode",
     "Given a rows x cols binary matrix filled with '0's and '1's, find the largest rectangle containing only '1's and return its area.\n\nConstraints:\n• 1 <= rows, cols <= 200\nExpected Complexity: Time O(rows * cols), Space O(cols)",
     "Example 1:\nInput: matrix = [[\"1\",\"0\",\"1\",\"0\",\"0\"],[\"1\",\"0\",\"1\",\"1\",\"1\"],[\"1\",\"1\",\"1\",\"1\",\"1\"],[\"1\",\"0\",\"0\",\"1\",\"0\"]]\nOutput: 6\nExplanation: 2x3 rectangle of 1s gives area 6 using row-wise histogram stack.\n\nExample 2:\nInput: matrix = [[\"0\"]]\nOutput: 0\nExplanation: No 1s present.",
     "Google, Amazon, Microsoft, Meta, Apple, ByteDance", "Monotonic Stack, Matrix, Dynamic Programming", "Hard"),

    (173, "739. Daily Temperatures", "LeetCode",
     "Given an array of integers temperatures representing daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature. If no future day is warmer, answer[i] = 0.\n\nConstraints:\n• 1 <= temperatures.length <= 10^5\n• 30 <= temperatures[i] <= 100\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: temperatures = [73, 74, 75, 71, 69, 72, 76, 73]\nOutput: [1, 1, 4, 2, 1, 1, 0, 0]\nExplanation: Day 2 (75) waits 4 days until day 6 (76).\n\nExample 2:\nInput: temperatures = [30, 40, 50, 60]\nOutput: [1, 1, 1, 0]\nExplanation: Every next day is warmer.",
     "Meta, Amazon, Google, Microsoft, Uber, Bloomberg", "Monotonic Stack, Arrays", "Medium"),

    (174, "503. Next Greater Element II (Circular Array)", "LeetCode",
     "Given a circular integer array nums (the next element of nums[n-1] is nums[0]), return the next greater number for every element in nums, or -1 if none exists.\n\nConstraints:\n• 1 <= nums.length <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 1]\nOutput: [2, -1, 2]\nExplanation: For last 1, wrapping around finds 2.\n\nExample 2:\nInput: nums = [1, 2, 3, 4, 3]\nOutput: [2, 3, 4, -1, 4]\nExplanation: Traverse 2n indices with monotonic decreasing stack.",
     "Amazon, Google, Microsoft, Flipkart, Paytm", "Monotonic Stack, Circular Array", "Medium"),

    (175, "907. Sum of Subarray Minimums", "LeetCode",
     "Given an array of integers arr, find the sum of min(b), where b ranges over every contiguous subarray of arr. Return the answer modulo 10^9 + 7.\n\nConstraints:\n• 1 <= arr.length <= 3 * 10^4\n• 1 <= arr[i] <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: arr = [3, 1, 2, 4]\nOutput: 17\nExplanation: Subarrays have mins summing to 3+1+2+4+1+1+2+1+1+1 = 17.\n\nExample 2:\nInput: arr = [11, 81, 94, 43, 3]\nOutput: 444\nExplanation: Contribution of each element = val * leftCount * rightCount.",
     "Amazon, Google, Meta, Uber, Goldman Sachs", "Monotonic Stack, Contribution Technique", "Medium"),

    (176, "402. Remove K Digits", "LeetCode",
     "Given string num representing a non-negative integer and an integer k, return the smallest possible integer after removing k digits from num (no leading zeroes).\n\nConstraints:\n• 1 <= k <= num.length <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: num = \"1432219\", k = 3\nOutput: \"1219\"\nExplanation: Remove 4, 3, and 2 to form \"1219\".\n\nExample 2:\nInput: num = \"10200\", k = 1\nOutput: \"200\"\nExplanation: Removing '1' leaves \"0200\", stripped to \"200\".",
     "Amazon, Microsoft, Google, Meta, Adobe, Flipkart", "Monotonic Stack, Greedy, Strings", "Medium"),

    (177, "735. Asteroid Collision", "LeetCode",
     "Given an array asteroids of integers where absolute value is size and sign is direction (+ right, - left) moving at the same speed. When two collide, the smaller explodes; if equal, both explode. Return the state of asteroids after all collisions.\n\nConstraints:\n• 2 <= asteroids.length <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: asteroids = [5, 10, -5]\nOutput: [5, 10]\nExplanation: 10 and -5 collide -> 10 survives.\n\nExample 2:\nInput: asteroids = [8, -8]\nOutput: []\nExplanation: Equal sizes destroy each other.",
     "Meta, Amazon, Google, Uber, DoorDash, Lyft", "Stack, Simulation", "Medium"),

    (178, "150. Evaluate Reverse Polish Notation", "LeetCode",
     "You are given an array of strings tokens representing an arithmetic expression in Reverse Polish Notation (postfix). Evaluate the expression supporting '+', '-', '*', '/' (division truncates toward zero) and return an integer.\n\nConstraints:\n• 1 <= tokens.length <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: tokens = [\"2\", \"1\", \"+\", \"3\", \"*\"]\nOutput: 9\nExplanation: ((2 + 1) * 3) = 9.\n\nExample 2:\nInput: tokens = [\"4\", \"13\", \"5\", \"/\", \"+\"]\nOutput: 6\nExplanation: (4 + (13 / 5)) = 6.",
     "Amazon, LinkedIn, Google, Microsoft, Meta", "Stack, Math", "Medium"),

    (179, "224. Basic Calculator", "LeetCode",
     "Given a string s representing a valid expression containing non-negative integers, '+', '-', '(', ')', and spaces, evaluate it and return the integer result without using eval().\n\nConstraints:\n• 1 <= s.length <= 3 * 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"(1+(4+5+2)-3)+(6+8)\"\nOutput: 23\nExplanation: Evaluates nested signs using a stack.\n\nExample 2:\nInput: s = \" 2-1 + 2 \"\nOutput: 3\nExplanation: 2 - 1 + 2 = 3.",
     "Meta, Google, Amazon, Uber, DoorDash, Roblox", "Stack, Strings, Math", "Hard"),

    (180, "394. Decode String", "LeetCode",
     "Given an encoded string of the form k[encoded_string] where encoded_string inside square brackets is repeated exactly k times (may be nested), return its decoded string.\n\nConstraints:\n• 1 <= s.length <= 30\n• 1 <= k <= 300\nExpected Complexity: Time O(output length), Space O(output length)",
     "Example 1:\nInput: s = \"3[a]2[bc]\"\nOutput: \"aaabcbc\"\nExplanation: \"a\" repeated 3 times + \"bc\" repeated 2 times.\n\nExample 2:\nInput: s = \"3[a2[c]]\"\nOutput: \"accaccacc\"\nExplanation: Inner 2[c] -> \"cc\", then 3[acc] -> \"accaccacc\".",
     "Google, Amazon, Meta, Bloomberg, Microsoft, Cisco", "Stack, Recursion, Strings", "Medium"),

    (181, "32. Longest Valid Parentheses", "LeetCode",
     "Given a string containing just the characters '(' and ')', return the length of the longest valid (well-formed) parentheses substring.\n\nConstraints:\n• 0 <= s.length <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(n) stack or O(1) two-pass",
     "Example 1:\nInput: s = \"(()\"\nOutput: 2\nExplanation: Longest valid substring is \"()\".\n\nExample 2:\nInput: s = \")()())\"\nOutput: 4\nExplanation: Longest valid substring is \"()()\".",
     "Amazon, Google, Microsoft, Meta, Uber, Adobe", "Stack, Dynamic Programming, Strings", "Hard"),

    (182, "232. Implement Queue using Stacks", "LeetCode",
     "Implement a FIFO queue using only two stacks. Support push(x), pop(), peek(), and empty() such that each operation runs in amortized O(1) time.\n\nConstraints:\n• At most 100 calls\nExpected Complexity: Time O(1) amortized, Space O(n)",
     "Example 1:\nInput: push(1), push(2), peek(), pop(), empty()\nOutput: peek()->1, pop()->1, empty()->false\nExplanation: Transfer elements from input stack to output stack only when output is empty.\n\nExample 2:\nInput: push(5), pop(), empty()\nOutput: pop()->5, empty()->true\nExplanation: Queue becomes empty.",
     "Amazon, Microsoft, Meta, Goldman Sachs, TCS, Infosys", "Stack, Queue, Design", "Easy"),

    (183, "The Celebrity Problem", "GFG",
     "A celebrity is a person who is known to all others at a party of n people, but knows no one. Given an n x n matrix mat[][] where mat[i][j] = 1 means person i knows person j, find the index of the celebrity, or return -1 if none exists.\n\nConstraints:\n• 1 <= n <= 3000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: mat = [[0, 1, 0], [0, 0, 0], [0, 1, 0]]\nOutput: 1\nExplanation: Person 0 and 2 know 1; person 1 knows no one.\n\nExample 2:\nInput: mat = [[0, 1], [1, 0]]\nOutput: -1\nExplanation: Both know each other; no celebrity.",
     "Amazon, Microsoft, Google, Flipkart, LinkedIn, Zoho", "Stack, Two Pointers, Matrix", "Medium"),

    (184, "Stock Span Problem", "GFG",
     "The stock span of a stock's price on day i is the maximum number of consecutive days just before and including day i for which the price was less than or equal to today's price. Given daily prices[], compute the span for every day.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= price[i] <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: prices = [100, 80, 60, 70, 60, 75, 85]\nOutput: [1, 1, 1, 2, 1, 4, 6]\nExplanation: On day 6 (price 85), 6 consecutive days [80,60,70,60,75,85] are <= 85.\n\nExample 2:\nInput: prices = [10, 4, 5, 90, 120, 80]\nOutput: [1, 1, 2, 4, 5, 1]\nExplanation: Previous greater element found via monotonic stack.",
     "Amazon, Microsoft, Flipkart, Samsung, Accolite, Adobe", "Monotonic Stack", "Medium"),

    (185, "First Non-Repeating Character in a Stream", "GFG",
     "Given an input stream of lowercase characters s, for every character added to the stream, find the first non-repeating character so far. If no non-repeating character exists at that step, append '#'.\n\nConstraints:\n• 1 <= s.length <= 10^5\nExpected Complexity: Time O(n), Space O(1) (26 chars)",
     "Example 1:\nInput: s = \"aabc\"\nOutput: \"a#bb\"\nExplanation: \"a\"->a, \"aa\"->#, \"aab\"->b, \"aabc\"->b.\n\nExample 2:\nInput: s = \"zz\"\nOutput: \"z#\"\nExplanation: After second z, no unique character remains.",
     "Amazon, Microsoft, Flipkart, Yahoo, Paytm, Adobe", "Queue, Hashing, Strings", "Medium"),

    (186, "134. Gas Station (Circular Tour)", "LeetCode",
     "There are n gas stations along a circular route, where the amount of gas at station i is gas[i] and cost to travel to i+1 is cost[i]. Return the starting gas station's index if you can travel around the circuit once clockwise, otherwise return -1 (guaranteed unique if it exists).\n\nConstraints:\n• 1 <= n <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2]\nOutput: 3\nExplanation: Starting at index 3 maintains non-negative tank throughout the full loop.\n\nExample 2:\nInput: gas = [2, 3, 4], cost = [3, 4, 3]\nOutput: -1\nExplanation: Total gas (9) < total cost (10).",
     "Amazon, Google, Microsoft, Meta, Flipkart, Uber", "Greedy, Arrays, Queue", "Medium"),

    (187, "Infix to Postfix Conversion", "GFG",
     "Given an infix expression string containing operands (alphanumeric), operators (+, -, *, /, ^), and parentheses, convert it into its equivalent Postfix (Reverse Polish) expression respecting operator precedence and associativity.\n\nConstraints:\n• 1 <= s.length <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"a+b*(c^d-e)^(f+g*h)-i\"\nOutput: \"abcd^e-fgh*+^*+i-\"\nExplanation: Shunting-Yard stack algorithm preserves precedence (^ > *,/ > +,-).\n\nExample 2:\nInput: s = \"A*(B+C)/D\"\nOutput: \"ABC+*D/\"\nExplanation: Parenthesized B+C evaluated first.",
     "Amazon, Paytm, VMware, Infosys, TCS, Cognizant", "Stack, Shunting-Yard", "Medium"),

    (188, "295. Find Median from Data Stream", "LeetCode",
     "Implement the MedianFinder class supporting addNum(int num) to add an integer from a data stream and findMedian() to return the median of all elements added so far.\n\nConstraints:\n• -10^5 <= num <= 10^5\n• Up to 5 * 10^4 calls\nExpected Complexity: Time O(log n) addNum, O(1) findMedian, Space O(n)",
     "Example 1:\nInput: addNum(1), addNum(2), findMedian(), addNum(3), findMedian()\nOutput: 1.5, 2.0\nExplanation: Max-heap stores smaller half, min-heap stores larger half.\n\nExample 2:\nInput: addNum(5), addNum(15), addNum(1), addNum(3), findMedian()\nOutput: 4.0\nExplanation: Sorted [1, 3, 5, 15] has median (3+5)/2 = 4.0.",
     "Amazon, Google, Meta, Microsoft, Apple, Uber, Goldman Sachs", "Heap, Two Heaps, Design", "Hard"),

    (189, "347. Top K Frequent Elements", "LeetCode",
     "Given an integer array nums and an integer k, return the k most frequent elements in any order. Time complexity must be better than O(n log n).\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• 1 <= k <= unique elements\nExpected Complexity: Time O(n) bucket sort / O(n log k) heap, Space O(n)",
     "Example 1:\nInput: nums = [1, 1, 1, 2, 2, 3], k = 2\nOutput: [1, 2]\nExplanation: 1 appears 3 times and 2 appears 2 times.\n\nExample 2:\nInput: nums = [1], k = 1\nOutput: [1]\nExplanation: Single element.",
     "Meta, Amazon, Google, Microsoft, Apple, Uber, Bloomberg", "Heap, Hash Map, Bucket Sort", "Medium"),

    (190, "621. Task Scheduler", "LeetCode",
     "You are given an array of CPU tasks (letters A-Z) and a cooling interval n between identical tasks. Each interval completes one task or remains idle. Return the minimum number of CPU intervals required to finish all tasks.\n\nConstraints:\n• 1 <= tasks.length <= 10^4\n• 0 <= n <= 100\nExpected Complexity: Time O(N), Space O(1)",
     "Example 1:\nInput: tasks = [\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"], n = 2\nOutput: 8\nExplanation: A -> B -> idle -> A -> B -> idle -> A -> B.\n\nExample 2:\nInput: tasks = [\"A\",\"A\",\"A\",\"B\",\"B\",\"B\"], n = 0\nOutput: 6\nExplanation: No cooldown needed.",
     "Meta, Amazon, Google, Microsoft, Uber, Rubrik", "Heap, Greedy, Counting", "Medium"),

    (191, "767. Reorganize String", "LeetCode",
     "Given a string s, rearrange the characters of s so that any two adjacent characters are not the same. Return any valid rearrangement, or \"\" if not possible.\n\nConstraints:\n• 1 <= s.length <= 500\n• Lowercase English letters\nExpected Complexity: Time O(n log 26) = O(n), Space O(1)",
     "Example 1:\nInput: s = \"aab\"\nOutput: \"aba\"\nExplanation: No two identical letters are adjacent.\n\nExample 2:\nInput: s = \"aaab\"\nOutput: \"\"\nExplanation: Max frequency 3 > ceil(4/2) = 2, so impossible.",
     "Amazon, Google, Meta, Microsoft, Uber, DoorDash", "Heap, Greedy, Strings", "Medium"),

    (192, "973. K Closest Points to Origin", "LeetCode",
     "Given an array of points where points[i] = [xi, yi] on the X-Y plane and an integer k, return the k closest points to the origin (0, 0) using Euclidean distance.\n\nConstraints:\n• 1 <= k <= points.length <= 10^4\nExpected Complexity: Time O(n log k) heap / O(n) quickselect, Space O(k)",
     "Example 1:\nInput: points = [[1, 3], [-2, 2]], k = 1\nOutput: [[-2, 2]]\nExplanation: Distance^2 of (-2,2) is 8 < 10 for (1,3).\n\nExample 2:\nInput: points = [[3, 3], [5, -1], [-2, 4]], k = 2\nOutput: [[3, 3], [-2, 4]]\nExplanation: Squared distances 18 and 20 are smallest.",
     "Meta, Amazon, Google, Uber, Asana, DoorDash", "Heap, Quickselect, Geometry", "Medium"),

    (193, "502. IPO (Maximize Capital)", "LeetCode",
     "Suppose LeetCode will start its IPO soon. You have initial capital w and can finish at most k distinct projects. Project i requires minimum capital capital[i] and gives pure profit profits[i]. Return the final maximized capital.\n\nConstraints:\n• 1 <= k <= 10^5\n• 1 <= n <= 10^5\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: k = 2, w = 0, profits = [1, 2, 3], capital = [0, 1, 1]\nOutput: 4\nExplanation: Do project 0 (w=1), then project 2 (w=4).\n\nExample 2:\nInput: k = 3, w = 0, profits = [1, 2, 3], capital = [0, 1, 2]\nOutput: 6\nExplanation: Complete all 3 projects sequentially.",
     "Amazon, Google, Meta, Goldman Sachs, Microsoft", "Heap, Greedy, Sorting", "Hard"),

    (194, "632. Smallest Range Covering Elements from K Lists", "LeetCode",
     "You have k lists of sorted integers in non-decreasing order. Find the smallest range [a, b] that includes at least one number from each of the k lists. Range [a, b] is smaller than [c, d] if b - a < d - c, or a < c if equal.\n\nConstraints:\n• 1 <= k <= 3500\nExpected Complexity: Time O(N log k), Space O(k)",
     "Example 1:\nInput: nums = [[4,10,15,24,26], [0,9,12,20], [5,18,22,30]]\nOutput: [20, 24]\nExplanation: 24 from list 1, 20 from list 2, 22 from list 3 all fall in [20, 24].\n\nExample 2:\nInput: nums = [[1,2,3],[1,2,3],[1,2,3]]\nOutput: [1, 1]\nExplanation: 1 is present in all lists.",
     "Amazon, Google, Meta, Snap, Flipkart", "Heap, Sliding Window, Greedy", "Hard"),

    (195, "Minimum Cost of Ropes", "GFG",
     "Given an array arr[] of rope lengths, connect all ropes into a single rope. The cost to connect two ropes is equal to the sum of their lengths. Return the minimum total cost to connect all ropes.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= arr[i] <= 10^6\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: arr = [4, 3, 2, 6]\nOutput: 29\nExplanation: Merge 2+3=5, 4+5=9, 6+9=15; total = 5 + 9 + 15 = 29.\n\nExample 2:\nInput: arr = [4, 2, 7, 6, 9]\nOutput: 62\nExplanation: Always merge two shortest ropes using a min-heap.",
     "Amazon, Microsoft, Goldman Sachs, OYO, Flipkart", "Heap, Greedy", "Medium"),

    (196, "Merge K Sorted Arrays", "GFG",
     "Given K sorted arrays arranged in the form of a matrix of size K x K, merge all of them into a single sorted array.\n\nConstraints:\n• 1 <= K <= 100\nExpected Complexity: Time O(K^2 log K), Space O(K^2)",
     "Example 1:\nInput: arr = [[1,2,3], [4,5,6], [7,8,9]]\nOutput: [1, 2, 3, 4, 5, 6, 7, 8, 9]\nExplanation: Min-heap tracks (value, row, col) across all K rows.\n\nExample 2:\nInput: arr = [[1,2,3,4], [2,2,3,4], [5,5,6,6], [7,8,9,9]]\nOutput: [1,2,2,2,3,3,4,4,5,5,6,6,7,8,9,9]\nExplanation: Pop min and push next element from same row.",
     "Amazon, Microsoft, Flipkart, Citrix, VMWare", "Heap, Matrix", "Medium"),

    (197, "55. Jump Game", "LeetCode",
     "You are given an integer array nums where each element represents your maximum jump length from that index. Starting at index 0, return true if you can reach the last index, or false otherwise.\n\nConstraints:\n• 1 <= nums.length <= 10^4\n• 0 <= nums[i] <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 3, 1, 1, 4]\nOutput: true\nExplanation: Jump 1 step from 0 to 1, then 3 steps to last index.\n\nExample 2:\nInput: nums = [3, 2, 1, 0, 4]\nOutput: false\nExplanation: Maximum reachable index stops at 3.",
     "Amazon, Meta, Google, Microsoft, Apple, Adobe", "Greedy, Arrays", "Medium"),

    (198, "45. Jump Game II", "LeetCode",
     "Given an array nums where nums[i] is the maximum jump length forward from index i, return the minimum number of jumps to reach index n - 1 (guaranteed reachable).\n\nConstraints:\n• 1 <= nums.length <= 10^4\n• 0 <= nums[i] <= 1000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [2, 3, 1, 1, 4]\nOutput: 2\nExplanation: Index 0 -> 1 -> 4 takes 2 jumps.\n\nExample 2:\nInput: nums = [2, 3, 0, 1, 4]\nOutput: 2\nExplanation: BFS-level greedy range tracking.",
     "Amazon, Google, Meta, Microsoft, Bloomberg, DoorDash", "Greedy, BFS-style Range", "Medium"),

    (199, "135. Candy", "LeetCode",
     "There are n children standing in a line with ratings[i]. Give candies so each child gets at least one candy and children with a higher rating than an immediate neighbor get more candies than that neighbor. Return the minimum candies required.\n\nConstraints:\n• 1 <= n <= 2 * 10^4\nExpected Complexity: Time O(n), Space O(n) / O(1)",
     "Example 1:\nInput: ratings = [1, 0, 2]\nOutput: 5\nExplanation: Allocate [2, 1, 2] candies -> sum 5.\n\nExample 2:\nInput: ratings = [1, 2, 2]\nOutput: 4\nExplanation: Allocate [1, 2, 1] candies -> sum 4.",
     "Google, Amazon, Microsoft, Meta, Flipkart, Uber", "Greedy, Two-Pass", "Hard"),

    (200, "435. Non-overlapping Intervals", "LeetCode",
     "Given an array of intervals where intervals[i] = [start_i, end_i], return the minimum number of intervals you need to remove to make the rest of the intervals non-overlapping.\n\nConstraints:\n• 1 <= intervals.length <= 10^5\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: intervals = [[1, 2], [2, 3], [3, 4], [1, 3]]\nOutput: 1\nExplanation: Remove [1, 3] to keep 3 non-overlapping intervals.\n\nExample 2:\nInput: intervals = [[1, 2], [1, 2], [1, 2]]\nOutput: 2\nExplanation: Must remove 2 duplicate intervals.",
     "Meta, Amazon, Google, Microsoft, Salesforce, Apple", "Greedy, Intervals, Sorting", "Medium"),

    (201, "452. Minimum Number of Arrows to Burst Balloons", "LeetCode",
     "Balloons are taped on a flat wall represented as horizontal intervals [x_start, x_end]. An arrow shot vertically at x bursts all balloons with x_start <= x <= x_end. Return the minimum number of arrows required to burst all balloons.\n\nConstraints:\n• 1 <= points.length <= 10^5\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: points = [[10,16], [2,8], [1,6], [7,12]]\nOutput: 2\nExplanation: Shoot at x = 6 (bursts [2,8],[1,6]) and x = 11 (bursts [10,16],[7,12]).\n\nExample 2:\nInput: points = [[1,2], [3,4], [5,6], [7,8]]\nOutput: 4\nExplanation: All disjoint, need 4 arrows.",
     "Google, Amazon, Microsoft, Meta, Bloomberg", "Greedy, Intervals, Sorting", "Medium"),

    (202, "763. Partition Labels", "LeetCode",
     "You are given a string s. Partition the string into as many parts as possible so that each letter appears in at most one part, and concatenating the parts restores s. Return a list of integers representing the size of these parts.\n\nConstraints:\n• 1 <= s.length <= 500\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"ababcbacadefegdehijhklij\"\nOutput: [9, 7, 8]\nExplanation: Parts are \"ababcbaca\", \"defegde\", \"hijhklij\".\n\nExample 2:\nInput: s = \"eccbbbbdec\"\nOutput: [10]\nExplanation: 'e' and 'c' force the entire string into one partition.",
     "Amazon, Meta, Google, Microsoft, Apple", "Greedy, Two Pointers, Hash Map", "Medium"),

    (203, "N Meetings in One Room (Activity Selection)", "GFG",
     "You are given timings of n meetings as start[i] and end[i]. Only one meeting can take place in the meeting room at a time, and start time of one meeting cannot equal end time of another. Find the maximum number of meetings that can be accommodated.\n\nConstraints:\n• 1 <= n <= 10^5\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: start = [1, 3, 0, 5, 8, 5], end = [2, 4, 6, 7, 9, 9]\nOutput: 4\nExplanation: Select meetings (1,2), (3,4), (5,7), (8,9) sorted by end time.\n\nExample 2:\nInput: start = [10, 12, 20], end = [20, 25, 30]\nOutput: 1\nExplanation: Only one meeting can fit without touching endpoints.",
     "Amazon, Flipkart, Microsoft, MakeMyTrip, Goldman Sachs, Infosys", "Greedy, Sorting, Intervals", "Easy"),

    (204, "Job Sequencing Problem", "GFG",
     "Given N jobs where every job has a deadline and associated profit if finished before or on its deadline, and every job takes 1 unit of time (only one job scheduled at a time). Maximize total profit and return [count of jobs, max profit].\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N log N) via DSU / Priority Queue, Space O(N)",
     "Example 1:\nInput: jobs = [(id=1,d=4,p=20), (2,1,10), (3,1,40), (4,1,30)]\nOutput: [2, 60]\nExplanation: Do Job 3 at slot 1 (profit 40) and Job 1 at slot 4 (profit 20).\n\nExample 2:\nInput: jobs = [(1,2,100), (2,1,19), (3,2,27), (4,1,25), (5,1,15)]\nOutput: [2, 127]\nExplanation: Do Job 1 (100) and Job 3 (27).",
     "Microsoft, Amazon, Flipkart, Accolite, Infosys, TCS", "Greedy, Sorting, Disjoint Set", "Medium"),

    (205, "Fractional Knapsack", "GFG",
     "Given weights and values of N items and a knapsack of capacity W, put items into the knapsack to get the maximum total value. Unlike 0/1 knapsack, you can break items into fractions.\n\nConstraints:\n• 1 <= N <= 10^5\n• 1 <= W <= 10^9\nExpected Complexity: Time O(N log N), Space O(1) extra",
     "Example 1:\nInput: val = [60, 100, 120], wt = [10, 20, 30], W = 50\nOutput: 240.00\nExplanation: Take full items 1 & 2 (wt 30, val 160) + 2/3 of item 3 (val 80) = 240.\n\nExample 2:\nInput: val = [60, 100], wt = [10, 20], W = 50\nOutput: 160.00\nExplanation: Both items fit completely.",
     "Microsoft, Amazon, Flipkart, Goldman Sachs, Infosys", "Greedy, Sorting", "Medium"),

    (206, "Huffman Encoding", "GFG",
     "Given a string S of distinct characters of size N and their corresponding frequencies f[], build the Huffman tree (merging two smallest frequency nodes at each step) and print all Huffman codes in preorder traversal.\n\nConstraints:\n• 1 <= N <= 26\nExpected Complexity: Time O(N log N), Space O(N)",
     "Example 1:\nInput: S = \"abcdef\", f = [5, 9, 12, 13, 16, 45]\nOutput: f:0, c:100, d:101, a:1100, b:1101, e:111\nExplanation: Min-heap greedily builds optimal prefix-free binary tree.\n\nExample 2:\nInput: S = \"abc\", f = [1, 2, 3]\nOutput: c:0, a:10, b:11\nExplanation: Frequent symbol 'c' gets shortest 1-bit code.",
     "Amazon, Microsoft, Google, Cisco, Adobe", "Greedy, Heap, Binary Tree", "Medium"),

    (207, "Page Faults in LRU", "GFG",
     "In operating systems using paging with LRU replacement policy, given an array pages[] of N page references and memory capacity C, calculate the total number of page faults.\n\nConstraints:\n• 1 <= N <= 1000\n• 1 <= C <= 1000\nExpected Complexity: Time O(N), Space O(C)",
     "Example 1:\nInput: pages = [5, 0, 1, 3, 2, 4, 1, 0, 5], C = 4\nOutput: 8\nExplanation: Only the second reference to 1 is a cache hit; all other 8 fault.\n\nExample 2:\nInput: pages = [1, 2, 1, 2], C = 2\nOutput: 2\nExplanation: Pages 1 and 2 fault once each.",
     "Amazon, Microsoft, Cisco, Oracle, Samsung", "Greedy, Linked List, Hash Map, OS", "Medium"),

    (208, "Chef and Street Food / Cleaning Up -> Compilers and Parsers (COMPILER)", "CodeChef",
     "CodeChef COMPILER: Given a string of '<' and '>' brackets, find the length of the longest prefix that is a valid balanced bracket expression.\n\nConstraints:\n• 1 <= |S| <= 10^6\nExpected Complexity: Time O(N), Space O(1)",
     "Example 1:\nInput: S = \"<<>>\"\nOutput: 4\nExplanation: Entire string is balanced.\n\nExample 2:\nInput: S = \"><\"\nOutput: 0\nExplanation: Prefix balance immediately goes negative.",
     "Directi, Amazon, Infosys, TCS, Cognizant", "Stack, Greedy, Strings", "Easy"),

    (209, "Matched Brackets (ZCO12001)", "CodeChef",
     "Given a well-bracketed sequence of length N (1 for '(', 2 for ')'), find: (1) maximum nesting depth, (2) first position achieving max depth, (3) maximum length of symbols between a matching pair, and (4) starting position of that longest pair.\n\nConstraints:\n• 2 <= N <= 10^5\nExpected Complexity: Time O(N), Space O(1)",
     "Example 1:\nInput: N = 20, seq = [1,2,1,1,2,2,1,2,1,1,2,1,2,2,1,1,2,1,2,2]\nOutput: 2 4 6 9\nExplanation: Max depth 2 first at index 4; longest top-level block has length 6 starting at index 9.\n\nExample 2:\nInput: N = 4, seq = [1, 1, 2, 2]\nOutput: 2 2 4 1\nExplanation: Depth 2 at index 2, length 4 from index 1.",
     "Google, Directi, CodeNation, Flipkart", "Stack, Simulation", "Easy"),

    (210, "Lowest Sum / IPC Trainers (IPCTRAIN)", "CodeChef",
     "N trainers arrive at a coding camp lasting D days. Trainer i arrives on day Di, wants to teach Ti lectures, and adds Si sadness per untaught lecture. At most one lecture is held per day. Minimize the total sadness across all trainers.\n\nConstraints:\n• 1 <= N, D <= 10^5\nExpected Complexity: Time O((N + D) log N), Space O(N)",
     "Example 1:\nInput: N=2, D=3; trainers=[(day=1,lec=2,sad=300), (day=2,lec=2,sad=100)]\nOutput: 100\nExplanation: Day 1: T1, Day 2: T1, Day 3: T2 -> 1 lecture of T2 untaught -> sadness 100.\n\nExample 2:\nInput: N=2, D=2; trainers=[(1,1,500), (1,1,200)]\nOutput: 0\nExplanation: Both finish their single lectures.",
     "Google, Amazon, Directi, Sprinklr, Media.net", "Heap, Greedy", "Medium"),

    (211, "1526C2. Potions (Hard Version)", "Codeforces",
     "There are n potions in a line from left to right. Drinking potion i changes your health by a[i] (can be negative). Starting with 0 health, your health must NEVER become negative. Find the maximum number of potions you can drink.\n\nConstraints:\n• 1 <= n <= 2 * 10^5\n• -10^9 <= a[i] <= 10^9\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: n = 6, a = [4, -4, 1, -3, 1, -3]\nOutput: 5\nExplanation: Skip only the worst negative potion (-4) using a min-heap undo greedy strategy.\n\nExample 2:\nInput: n = 3, a = [-1, -2, -3]\nOutput: 0\nExplanation: Cannot drink any negative potion at health 0.",
     "Google, Meta, Citadel, Rubrik, Uber", "Heap, Greedy (Regret Greedy)", "Medium"),

    (212, "343B. Alternating Current", "Codeforces",
     "Two entangled wires form a sequence of '+' and '-' crossings. Two adjacent identical crossings ('++' or '--') can be untangled and removed. Determine if the entire sequence can be completely untangled.\n\nConstraints:\n• 1 <= |s| <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"-++-\"\nOutput: Yes\nExplanation: Remove \"++\" -> \"--\" -> empty.\n\nExample 2:\nInput: s = \"+-+-\"\nOutput: No\nExplanation: No adjacent equal characters ever appear.",
     "Amazon, Microsoft, Directi, Adobe", "Stack", "Easy"),

    (213, "5C. Longest Regular Bracket Sequence", "Codeforces",
     "Given a string of '(' and ')', find the length of the longest valid regular bracket substring AND the number of substrings achieving that maximum length. If no valid substring exists, print \"0 1\".\n\nConstraints:\n• 1 <= |s| <= 10^6\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \")((())))(()())\"\nOutput: 6 2\nExplanation: Both \"((()))\" and \"(()())\" have maximum length 6.\n\nExample 2:\nInput: s = \"))(\"\nOutput: 0 1\nExplanation: No valid bracket substring.",
     "Google, Meta, Microsoft, Sprinklr", "Stack, Dynamic Programming", "Hard"),

    (214, "1353D. Constructing the Array", "Codeforces",
     "Start with an array of n zeroes. Perform n actions: at step i (1..n), pick the longest contiguous subarray of zeroes (leftmost on tie) [l, r] and set a[(l+r)//2] = i. Output the resulting array.\n\nConstraints:\n• 1 <= n <= 2 * 10^5\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: n = 5\nOutput: [2, 4, 1, 3, 5]\nExplanation: Max-heap of (-length, l, r) splits [1,5] -> mid 3 (=1), then [1,2], [4,5], etc.\n\nExample 2:\nInput: n = 6\nOutput: [3, 5, 1, 4, 2, 6]\nExplanation: Priority queue always extracts longest leftmost segment.",
     "Google, Amazon, CodeNation, PhonePe", "Heap, Simulation", "Medium"),

    (215, "545D. Queue", "Codeforces",
     "n people stand in a queue where person i takes t[i] seconds to be served. A person is disappointed if their total waiting time exceeds t[i]. You can rearrange the queue arbitrarily. Find the maximum number of non-disappointed people.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= t[i] <= 10^9\nExpected Complexity: Time O(n log n), Space O(1)",
     "Example 1:\nInput: n = 5, t = [15, 2, 1, 5, 3]\nOutput: 4\nExplanation: Serve [1, 2, 3, 15] -> wait times 0, 1, 3, 6 (all <= t[i]); put 5 at end.\n\nExample 2:\nInput: n = 3, t = [1, 1, 1]\nOutput: 2\nExplanation: Wait times 0, 1 succeed; third waits 2 > 1.",
     "Amazon, Flipkart, Paytm, Infosys, Wipro", "Greedy, Sorting", "Easy"),

    (216, "218. The Skyline Problem", "LeetCode",
     "Given the locations and heights of all buildings as [left_i, right_i, height_i], return the skyline formed by these buildings collectively as a list of key points [x, y] marking horizontal line segment starts.\n\nConstraints:\n• 1 <= buildings.length <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: buildings = [[2,9,10],[3,7,15],[5,12,12],[15,20,10],[19,24,8]]\nOutput: [[2,10],[3,15],[7,12],[12,0],[15,10],[20,8],[24,0]]\nExplanation: Sweep line with max-heap/multiset tracks current tallest active building.\n\nExample 2:\nInput: buildings = [[0,2,3],[2,5,3]]\nOutput: [[0,3],[5,0]]\nExplanation: Adjacent equal-height buildings merge.",
     "Google, Meta, Microsoft, Amazon, Twitter, Airbnb", "Heap, Sweep Line, Divide & Conquer", "Hard"),

    (217, "857. Minimum Cost to Hire K Workers", "LeetCode",
     "There are n workers with quality[i] and min wage[i]. Hire exactly k workers paying proportional to quality while satisfying every hired worker's minimum wage. Return the least total money needed.\n\nConstraints:\n• 1 <= k <= n <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: quality = [10, 20, 5], wage = [70, 50, 30], k = 2\nOutput: 105.00000\nExplanation: Sort by wage/quality ratio and maintain min sum of k qualities via max-heap.\n\nExample 2:\nInput: quality = [3,1,10,10,1], wage = [4,8,2,2,7], k = 3\nOutput: 30.66667\nExplanation: Hire workers 0, 2, 3.",
     "Google, Amazon, Uber, Meta, Goldman Sachs", "Heap, Greedy, Sorting", "Hard"),

    (218, "355. Design Twitter", "LeetCode",
     "Design a simplified version of Twitter supporting postTweet(userId, tweetId), getNewsFeed(userId) returning the 10 most recent tweet IDs from the user and followed users, follow(followerId, followeeId), and unfollow(followerId, followeeId).\n\nConstraints:\n• Up to 3 * 10^4 calls\nExpected Complexity: Time O(k log k) getNewsFeed via k-way merge heap, Space O(users + tweets)",
     "Example 1:\nInput: postTweet(1, 5), getNewsFeed(1), follow(1, 2), postTweet(2, 6), getNewsFeed(1), unfollow(1, 2), getNewsFeed(1)\nOutput: [5], [6, 5], [5]\nExplanation: News feed merges sorted tweet lists of followed accounts.\n\nExample 2:\nInput: User follows 50 accounts each with 100 tweets\nOutput: Top 10 newest timestamps globally\nExplanation: Max-heap pulls newest tweet per followee.",
     "Twitter, Amazon, Meta, Google, Uber, Microsoft", "Heap, Hash Map, Design", "Medium"),

    (219, "1094. Car Pooling", "LeetCode",
     "A car has capacity empty seats and only drives east. Given trips[i] = [numPassengers, from, to], return true if it is possible to pick up and drop off all passengers for all given trips.\n\nConstraints:\n• 1 <= trips.length <= 1000\n• 0 <= from < to <= 1000\nExpected Complexity: Time O(n + max_loc), Space O(max_loc)",
     "Example 1:\nInput: trips = [[2, 1, 5], [3, 3, 7]], capacity = 4\nOutput: false\nExplanation: At location 3, 2 + 3 = 5 passengers exceed capacity 4.\n\nExample 2:\nInput: trips = [[2, 1, 5], [3, 3, 7]], capacity = 5\nOutput: true\nExplanation: Peak load is 5 <= 5.",
     "Amazon, Google, Meta, Uber, Lyft, DoorDash", "Difference Array, Heap, Intervals", "Medium"),

    (220, "253. Meeting Rooms II", "LeetCode",
     "Given an array of meeting time intervals intervals[i] = [start_i, end_i], return the minimum number of conference rooms required.\n\nConstraints:\n• 1 <= intervals.length <= 10^4\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: intervals = [[0, 30], [5, 10], [15, 20]]\nOutput: 2\nExplanation: [0, 30] overlaps with [5, 10] and [15, 20], needing 2 rooms.\n\nExample 2:\nInput: intervals = [[7, 10], [2, 4]]\nOutput: 1\nExplanation: Meetings do not overlap.",
     "Meta, Amazon, Google, Microsoft, Bloomberg, Uber, Oracle", "Heap, Sweep Line, Intervals", "Medium"),

    (221, "860. Lemonade Change", "LeetCode",
     "At a lemonade stand, each lemonade costs $5. Customers pay with a $5, $10, or $20 bill in order. Starting with no change, return true if you can provide every customer with the correct change.\n\nConstraints:\n• 1 <= bills.length <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: bills = [5, 5, 5, 10, 20]\nOutput: true\nExplanation: Give $5 for $10, then $10+$5 for $20.\n\nExample 2:\nInput: bills = [5, 5, 10, 10, 20]\nOutput: false\nExplanation: Cannot make $15 change using two $10 bills.",
     "Amazon, Google, Infosys, TCS, Wipro", "Greedy", "Easy"),

    (222, "455. Assign Cookies", "LeetCode",
     "Each child i has a greed factor g[i] (minimum cookie size needed) and each cookie j has size s[j]. Each child gets at most one cookie. Maximize the number of content children.\n\nConstraints:\n• 1 <= g.length <= 3 * 10^4\n• 0 <= s.length <= 3 * 10^4\nExpected Complexity: Time O(n log n + m log m), Space O(1)",
     "Example 1:\nInput: g = [1, 2, 3], s = [1, 1]\nOutput: 1\nExplanation: Only child with greed 1 can be satisfied.\n\nExample 2:\nInput: g = [1, 2], s = [1, 2, 3]\nOutput: 2\nExplanation: Both children satisfied.",
     "Amazon, Infosys, Accenture, Cognizant", "Greedy, Sorting, Two Pointers", "Easy"),

    (223, "678. Valid Parenthesis String (With Wildcard *)", "LeetCode",
     "Given a string s containing only '(', ')', and '*', return true if s is valid, where '*' can be treated as '(', ')', or an empty string \"\".\n\nConstraints:\n• 1 <= s.length <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"(*))\"\nOutput: true\nExplanation: Treat '*' as '(' to form \"(())\".\n\nExample 2:\nInput: s = \"(*()\"\nOutput: true\nExplanation: Treat '*' as empty string.",
     "Amazon, Meta, Google, Microsoft, LinkedIn", "Greedy, Stack, Strings", "Medium"),

    (224, "227. Basic Calculator II", "LeetCode",
     "Given a string s representing a mathematical expression containing non-negative integers, '+', '-', '*', '/', and spaces (no parentheses), evaluate it and return its integer value.\n\nConstraints:\n• 1 <= s.length <= 3 * 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"3+2*2\"\nOutput: 7\nExplanation: Multiplication precedes addition: 3 + 4 = 7.\n\nExample 2:\nInput: s = \" 3+5 / 2 \"\nOutput: 5\nExplanation: Integer division 5/2 = 2, plus 3 = 5.",
     "Meta, Amazon, Microsoft, Google, DoorDash, Apple", "Stack, Strings, Math", "Medium"),

    (225, "895. Maximum Frequency Stack", "LeetCode",
     "Design a stack-like data structure FreqStack with push(val) and pop() that removes and returns the most frequent element in the stack. If there is a tie for highest frequency, remove the element closest to the stack's top.\n\nConstraints:\n• Up to 2 * 10^4 calls\nExpected Complexity: Time O(1) per op, Space O(n)",
     "Example 1:\nInput: push(5),push(7),push(5),push(7),push(4),push(5), pop(),pop(),pop(),pop()\nOutput: 5, 7, 5, 4\nExplanation: Maintain freq map + map of frequency -> stack of elements.\n\nExample 2:\nInput: push(1), push(2), pop()\nOutput: 2\nExplanation: Tie at freq 1 breaks by recency.",
     "Amazon, Google, Meta, Microsoft, Apple, Bloomberg", "Stack, Hash Map, Design", "Hard"),

    (226, "1381. Design a Stack With Increment Operation", "LeetCode",
     "Design a stack supporting push(x) up to maxSize, pop(), and increment(k, val) which increments the bottom k elements of the stack by val in O(1) lazy time.\n\nConstraints:\n• 1 <= maxSize, calls <= 1000\nExpected Complexity: Time O(1) per op (lazy array), Space O(maxSize)",
     "Example 1:\nInput: CustomStack(3), push(1), push(2), pop(), push(2), push(3), inc(5, 100), inc(2, 100), pop(), pop(), pop()\nOutput: 2, 103, 202, 201\nExplanation: Lazy increment array propagates deltas downward on pop().\n\nExample 2:\nInput: CustomStack(2), pop()\nOutput: -1\nExplanation: Pop on empty stack returns -1.",
     "Amazon, Google, Atlassian, TikTok, Adobe", "Stack, Lazy Propagation, Design", "Medium"),

    (227, "2104. Sum of Subarray Ranges", "LeetCode",
     "You are given an integer array nums. The range of a subarray is the difference between the largest and smallest element in the subarray. Return the sum of all subarray ranges of nums in O(n) time.\n\nConstraints:\n• 1 <= nums.length <= 1000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 3]\nOutput: 4\nExplanation: Ranges: [1,2]->1, [2,3]->1, [1,2,3]->2; total 4.\n\nExample 2:\nInput: nums = [4, -2, -3, 4, 1]\nOutput: 59\nExplanation: Compute Sum(subarray maxes) - Sum(subarray mins) using monotonic stacks.",
     "Amazon, Google, Meta, Uber", "Monotonic Stack, Arrays", "Medium"),

    (228, "901. Online Stock Span", "LeetCode",
     "Design a StockSpanner class whose next(price) method returns the span of today's price: the maximum number of consecutive days (ending today) for which the stock price was <= today's price.\n\nConstraints:\n• 1 <= price <= 10^5\n• Up to 10^4 calls\nExpected Complexity: Time O(1) amortized, Space O(n)",
     "Example 1:\nInput: next(100), next(80), next(60), next(70), next(60), next(75), next(85)\nOutput: [1, 1, 1, 2, 1, 4, 6]\nExplanation: Stack stores (price, span) pairs and merges popped spans.\n\nExample 2:\nInput: next(31), next(41), next(48)\nOutput: [1, 2, 3]\nExplanation: Strictly rising prices accumulate full span.",
     "Amazon, Microsoft, Bloomberg, Goldman Sachs", "Monotonic Stack, Design", "Medium"),

    (229, "1472. Design Browser History", "LeetCode",
     "Implement BrowserHistory(homepage) supporting visit(url) (clears forward history), back(steps), and forward(steps) moving at most steps pages.\n\nConstraints:\n• Up to 5000 calls\nExpected Complexity: Time O(1) per op with dynamic array, Space O(n)",
     "Example 1:\nInput: visit(\"google\"), visit(\"fb\"), visit(\"yt\"), back(1), back(1), forward(1), visit(\"li\"), forward(2)\nOutput: \"fb\", \"google\", \"fb\", \"li\"\nExplanation: Visiting \"li\" clears forward history beyond \"fb\".\n\nExample 2:\nInput: back(10)\nOutput: \"homepage\"\nExplanation: Clamps at index 0.",
     "Meta, Amazon, Google, Bloomberg, Roblox", "Doubly Linked List, Stack, Design", "Medium"),

    (230, "707. Design Linked List / Circular Deque (641)", "LeetCode",
     "LeetCode 641: Design your implementation of the circular double-ended queue (deque) supporting insertFront, insertLast, deleteFront, deleteLast, getFront, getRear, isEmpty, and isFull in O(1) time.\n\nConstraints:\n• 1 <= k <= 1000\n• Up to 2000 calls\nExpected Complexity: Time O(1) per op, Space O(k)",
     "Example 1:\nInput: MyCircularDeque(3), insertLast(1), insertLast(2), insertFront(3), insertFront(4), getRear(), isFull()\nOutput: true, true, true, false, 2, true\nExplanation: Circular buffer with head/tail modular indices.\n\nExample 2:\nInput: deleteLast(), insertFront(4), getFront()\nOutput: true, true, 4\nExplanation: Front becomes 4.",
     "Amazon, Microsoft, Google, Uber, Cisco", "Queue, Deque, Design", "Medium"),
]

with open("/tmp/batch_3.json", "w") as f:
    json.dump(batch_3, f)
print(f"Saved batch_3 with {len(batch_3)} problems.")
import json

batch_6 = [
    (411, "217. Contains Duplicate", "LeetCode",
     "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• -10^9 <= nums[i] <= 10^9\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 3, 1]\nOutput: true\nExplanation: 1 appears at indices 0 and 3.\n\nExample 2:\nInput: nums = [1, 2, 3, 4]\nOutput: false\nExplanation: All elements are distinct.",
     "Amazon, Apple, Microsoft, Google, Adobe, TCS", "Arrays, Hash Set", "Easy"),

    (412, "36. Valid Sudoku", "LeetCode",
     "Determine if a 9x9 partially filled Sudoku board is valid: each row, column, and 3x3 sub-box must contain digits 1-9 without repetition (empty cells are '.').\n\nConstraints:\n• board.length == 9, board[i].length == 9\nExpected Complexity: Time O(1) (81 cells), Space O(1)",
     "Example 1:\nInput: Valid 9x9 board with no conflicting row/col/box digits\nOutput: true\nExplanation: Track seen digits with 9 row, 9 col, and 9 box bitmasks.\n\nExample 2:\nInput: Board with two '8's in column 0\nOutput: false\nExplanation: Violates column uniqueness.",
     "Amazon, Apple, Uber, Microsoft, Meta, Visa", "Matrix, Hashing, Bitmask", "Medium"),

    (413, "167. Two Sum II - Input Array Is Sorted", "LeetCode",
     "Given a 1-indexed array of integers numbers sorted in non-decreasing order, find two numbers that add up to target and return their 1-based indices [index1, index2] using O(1) extra space.\n\nConstraints:\n• 2 <= numbers.length <= 3 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: numbers = [2, 7, 11, 15], target = 9\nOutput: [1, 2]\nExplanation: 2 + 7 = 9 at 1-based positions 1 and 2.\n\nExample 2:\nInput: numbers = [2, 3, 4], target = 6\nOutput: [1, 3]\nExplanation: 2 + 4 = 6.",
     "Amazon, Meta, Google, Microsoft, Apple, Adobe", "Arrays, Two Pointers", "Medium"),

    (414, "680. Valid Palindrome II (Delete At Most One Char)", "LeetCode",
     "Given a string s, return true if s can become a palindrome after deleting at most one character from it.\n\nConstraints:\n• 1 <= s.length <= 10^5\n• Lowercase English letters\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"abca\"\nOutput: true\nExplanation: Delete 'c' (or 'b') to form \"aba\" (or \"aca\").\n\nExample 2:\nInput: s = \"abc\"\nOutput: false\nExplanation: Deleting any single character still leaves a non-palindrome.",
     "Meta, Amazon, Microsoft, Google, Uber", "Strings, Two Pointers, Greedy", "Easy"),

    (415, "271. Encode and Decode Strings", "LeetCode",
     "Design an algorithm to encode a list of strings (which may contain ANY ASCII/UTF-8 character including delimiters) to a single string, and decode it back to the exact original list.\n\nConstraints:\n• 1 <= strs.length <= 200\n• 0 <= strs[i].length <= 200\nExpected Complexity: Time O(total chars), Space O(total chars)",
     "Example 1:\nInput: [\"Hello\", \"World\"]\nOutput: Encoded \"5#Hello5#World\" -> Decoded [\"Hello\", \"World\"]\nExplanation: Length-prefix chunk framing handles '#' inside strings safely.\n\nExample 2:\nInput: [\"\"]\nOutput: Encoded \"0#\" -> Decoded [\"\"]\nExplanation: Distinguishes empty string from empty list.",
     "Google, Meta, Amazon, Uber, Microsoft, Airbnb", "Strings, Design, Protocol Encoding", "Medium"),

    (416, "71. Simplify Path (Unix Canonical Path)", "LeetCode",
     "Given an absolute Unix-style file path string, convert it to the simplified canonical path handling '.', '..', multiple slashes '//', and trailing slashes.\n\nConstraints:\n• 1 <= path.length <= 3000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: path = \"/home//foo/\"\nOutput: \"/home/foo\"\nExplanation: Collapses duplicate slashes and removes trailing slash.\n\nExample 2:\nInput: path = \"/a/./b/../../c/\"\nOutput: \"/c\"\nExplanation: Stack pops directory on '..' and ignores '.'.",
     "Meta, Amazon, Google, Microsoft, Apple, Databricks", "Stack, Strings", "Medium"),

    (417, "1249. Minimum Remove to Make Valid Parentheses", "LeetCode",
     "Given a string s of '(', ')', and lowercase English characters, remove the minimum number of parentheses so that the resulting string is valid. Return any valid result.\n\nConstraints:\n• 1 <= s.length <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"lee(t(c)o)de)\"\nOutput: \"lee(t(c)o)de\"\nExplanation: Remove the unmatched trailing ')'.\n\nExample 2:\nInput: s = \"))((\"\nOutput: \"\"\nExplanation: All 4 brackets are unmatched and must be removed.",
     "Meta, Amazon, Google, Bloomberg, Microsoft, Uber", "Stack, Strings", "Medium"),

    (418, "921. Minimum Add to Make Parentheses Valid", "LeetCode",
     "Given a parentheses string s consisting of '(' and ')', return the minimum number of parentheses you must insert at any positions to make the string valid.\n\nConstraints:\n• 1 <= s.length <= 1000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"())\"\nOutput: 1\nExplanation: Insert one '(' at the beginning.\n\nExample 2:\nInput: s = \"(((\"\nOutput: 3\nExplanation: Need three ')' to close all open parentheses.",
     "Meta, Amazon, Google, Twitter, Adobe", "Stack, Greedy, Strings", "Medium"),

    (419, "853. Car Fleet", "LeetCode",
     "There are n cars traveling toward target mile along a one-lane highway starting at position[i] with speed[i]. Faster cars behind slower cars catch up and form a single fleet moving at the slower car's speed. Return the number of car fleets that arrive at target.\n\nConstraints:\n• 1 <= n <= 10^5\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]\nOutput: 3\nExplanation: Sort descending by position; compare arrival times (target-pos)/speed.\n\nExample 2:\nInput: target = 10, position = [3], speed = [3]\nOutput: 1\nExplanation: Single car forms 1 fleet.",
     "Google, Amazon, Meta, Uber, Microsoft", "Monotonic Stack, Sorting, Math", "Medium"),

    (420, "1539. Kth Missing Positive Number", "LeetCode",
     "Given an array arr of positive integers sorted in strictly increasing order and an integer k, return the kth positive integer that is missing from this array in O(log n) time.\n\nConstraints:\n• 1 <= arr.length, k <= 1000\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: arr = [2, 3, 4, 7, 11], k = 5\nOutput: 9\nExplanation: Missing positives: [1, 5, 6, 8, 9, 10, ...]; 5th is 9.\n\nExample 2:\nInput: arr = [1, 2, 3, 4], k = 2\nOutput: 6\nExplanation: Missing positives start at 5, 6.",
     "Meta, Amazon, Google, Apple, Microsoft", "Binary Search, Arrays", "Easy"),

    (421, "1901. Find a Peak Element II (2D Matrix)", "LeetCode",
     "A peak element in a 2D grid is strictly greater than all four adjacent neighbors (assume outer border is -1). Given an m x n matrix where no two adjacent cells are equal, find any peak cell [i, j] in O(m log n) or O(n log m) time.\n\nConstraints:\n• 1 <= m, n <= 500\nExpected Complexity: Time O(m log n), Space O(1)",
     "Example 1:\nInput: mat = [[1, 4], [3, 2]]\nOutput: [0, 1] (or [1, 0])\nExplanation: Binary search on columns; pick global max in mid column and move toward larger neighbor.\n\nExample 2:\nInput: mat = [[10, 20, 15], [21, 30, 14], [7, 16, 32]]\nOutput: [1, 1] (30) or [2, 2] (32)\nExplanation: Both are strictly greater than all 4 neighbors.",
     "Google, Amazon, Meta, Microsoft", "Binary Search, Matrix", "Medium"),

    (422, "202. Happy Number", "LeetCode",
     "A happy number is defined by replacing the number with the sum of squares of its digits repeatedly until it equals 1 (happy) or loops endlessly in a cycle not including 1 (unhappy). Return true if n is happy.\n\nConstraints:\n• 1 <= n <= 2^31 - 1\nExpected Complexity: Time O(log n), Space O(1) via Floyd's Cycle Detection",
     "Example 1:\nInput: n = 19\nOutput: true\nExplanation: 1^2+9^2=82 -> 68 -> 100 -> 1.\n\nExample 2:\nInput: n = 2\nOutput: false\nExplanation: Enters infinite cycle 4->16->37->58->89->145->42->20->4.",
     "Amazon, Google, Apple, Adobe, Infosys, TCS", "Math, Two Pointers, Cycle Detection", "Easy"),

    (423, "66. Plus One", "LeetCode",
     "You are given a large integer represented as an integer array digits (most significant digit first). Increment the large integer by one and return the resulting array of digits.\n\nConstraints:\n• 1 <= digits.length <= 100\nExpected Complexity: Time O(n), Space O(1) extra",
     "Example 1:\nInput: digits = [1, 2, 3]\nOutput: [1, 2, 4]\nExplanation: 123 + 1 = 124.\n\nExample 2:\nInput: digits = [9, 9, 9]\nOutput: [1, 0, 0, 0]\nExplanation: Carry propagates through all 9s.",
     "Google, Amazon, Microsoft, Apple, TCS, Wipro", "Arrays, Math", "Easy"),

    (424, "43. Multiply Strings", "LeetCode",
     "Given two non-negative integers num1 and num2 represented as strings, return the product of num1 and num2 also represented as a string, without converting the inputs to built-in big integers directly.\n\nConstraints:\n• 1 <= num1.length, num2.length <= 200\nExpected Complexity: Time O(m * n), Space O(m + n)",
     "Example 1:\nInput: num1 = \"123\", num2 = \"456\"\nOutput: \"56088\"\nExplanation: Grade-school digit multiplication places num1[i]*num2[j] at indices i+j and i+j+1.\n\nExample 2:\nInput: num1 = \"2\", num2 = \"3\"\nOutput: \"6\"\nExplanation: Simple single-digit product.",
     "Meta, Google, Amazon, Microsoft, Adobe, Cisco", "Strings, Math, Simulation", "Medium"),

    (425, "77. Combinations", "LeetCode",
     "Given two integers n and k, return all possible combinations of k numbers chosen from the range [1, n] in any order.\n\nConstraints:\n• 1 <= n <= 20\n• 1 <= k <= n\nExpected Complexity: Time O(k * C(n, k)), Space O(k)",
     "Example 1:\nInput: n = 4, k = 2\nOutput: [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]\nExplanation: All C(4, 2) = 6 pairs.\n\nExample 2:\nInput: n = 1, k = 1\nOutput: [[1]]\nExplanation: Single combination.",
     "Amazon, Google, Meta, Microsoft, Apple", "Backtracking, Recursion", "Medium"),

    (426, "47. Permutations II (With Duplicates)", "LeetCode",
     "Given a collection of numbers nums that might contain duplicates, return all possible UNIQUE permutations in any order.\n\nConstraints:\n• 1 <= nums.length <= 8\nExpected Complexity: Time O(n * n!), Space O(n)",
     "Example 1:\nInput: nums = [1, 1, 2]\nOutput: [[1,1,2], [1,2,1], [2,1,1]]\nExplanation: Sort array and avoid placing duplicate values in the same recursion slot.\n\nExample 2:\nInput: nums = [1, 2, 3]\nOutput: All 6 distinct permutations\nExplanation: Standard permutations when no duplicates exist.",
     "Amazon, Meta, Microsoft, Google, LinkedIn", "Backtracking, Recursion", "Medium"),

    (427, "216. Combination Sum III", "LeetCode",
     "Find all valid combinations of k distinct numbers from 1 through 9 that sum up to n. Each number is used at most once.\n\nConstraints:\n• 2 <= k <= 9\n• 1 <= n <= 60\nExpected Complexity: Time O(C(9, k) * k), Space O(k)",
     "Example 1:\nInput: k = 3, n = 7\nOutput: [[1, 2, 4]]\nExplanation: 1 + 2 + 4 = 7 is the only valid triple.\n\nExample 2:\nInput: k = 3, n = 9\nOutput: [[1,2,6], [1,3,5], [2,3,4]]\nExplanation: Three distinct triples sum to 9.",
     "Amazon, Google, Meta, Microsoft", "Backtracking, Recursion", "Medium"),

    (428, "93. Restore IP Addresses", "LeetCode",
     "A valid IP address consists of exactly four integers (0 to 255, no leading zeroes) separated by single dots. Given a digit string s, return all possible valid IP addresses formed by inserting dots into s.\n\nConstraints:\n• 1 <= s.length <= 20\nExpected Complexity: Time O(3^4) = O(1), Space O(1)",
     "Example 1:\nInput: s = \"25525511135\"\nOutput: [\"255.255.11.135\", \"255.255.111.35\"]\nExplanation: Backtrack across 4 segments of length 1..3 validating <= 255 and no leading zero.\n\nExample 2:\nInput: s = \"0000\"\nOutput: [\"0.0.0.0\"]\nExplanation: Single valid IP.",
     "Amazon, Meta, Google, Microsoft, Cisco, VMware", "Backtracking, Strings", "Medium"),

    (429, "282. Expression Add Operators", "LeetCode",
     "Given a string num containing only digits and an integer target, return all possibilities to insert the binary operators '+', '-', and/or '*' between the digits of num so that the resultant expression evaluates to target (no leading zeros in operands).\n\nConstraints:\n• 1 <= num.length <= 10\nExpected Complexity: Time O(n * 4^n), Space O(n)",
     "Example 1:\nInput: num = \"123\", target = 6\nOutput: [\"1*2*3\", \"1+2+3\"]\nExplanation: Track prevOperand in DFS to correctly undo addition when applying '*' precedence.\n\nExample 2:\nInput: num = \"232\", target = 8\nOutput: [\"2*3+2\", \"2+3*2\"]\nExplanation: Both evaluate to 8.",
     "Meta, Google, Amazon, LinkedIn, Uber", "Backtracking, Recursion, Math", "Hard"),

    (430, "301. Remove Invalid Parentheses", "LeetCode",
     "Given a string s that contains parentheses and letters, remove the minimum number of invalid parentheses to make the input string valid. Return a list of ALL unique valid strings.\n\nConstraints:\n• 1 <= s.length <= 25\nExpected Complexity: Time O(2^n), Space O(2^n)",
     "Example 1:\nInput: s = \"()())()\"\nOutput: [\"(())()\", \"()()()\"]\nExplanation: BFS level-by-level (or pruned DFS with minRemLeft/minRemRight) finds minimum removals.\n\nExample 2:\nInput: s = \"(a)())()\"\nOutput: [\"(a())()\", \"(a)()()\"]\nExplanation: Non-parenthesis letters stay untouched.",
     "Meta, Amazon, Google, Uber, Bloomberg", "Backtracking, BFS, Strings", "Hard"),

    (431, "237. Delete Node in a Linked List (No Head Given)", "LeetCode",
     "Given only direct access to a non-tail node in a singly-linked list (without access to head), delete that node in O(1) time.\n\nConstraints:\n• 2 <= number of nodes <= 1000\nExpected Complexity: Time O(1), Space O(1)",
     "Example 1:\nInput: head = [4, 5, 1, 9], node = 5\nOutput: [4, 1, 9]\nExplanation: Copy node.next.val into node.val and bypass node.next.\n\nExample 2:\nInput: head = [4, 5, 1, 9], node = 1\nOutput: [4, 5, 9]\nExplanation: Value 9 copied into node 1 and tail removed.",
     "Amazon, Microsoft, Apple, Adobe, Infosys, TCS", "Linked List", "Medium"),

    (432, "82. Remove Duplicates from Sorted List II", "LeetCode",
     "Given the head of a sorted linked list, delete ALL nodes that have duplicate numbers, leaving only distinct numbers from the original list.\n\nConstraints:\n• 0 <= number of nodes <= 300\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 3, 4, 4, 5]\nOutput: [1, 2, 5]\nExplanation: Nodes with values 3 and 4 are completely removed.\n\nExample 2:\nInput: head = [1, 1, 1, 2, 3]\nOutput: [2, 3]\nExplanation: Dummy head handles removal of head duplicates cleanly.",
     "Amazon, Microsoft, Meta, Google, Adobe", "Linked List, Two Pointers", "Medium"),

    (433, "92. Reverse Linked List II (Between Left and Right)", "LeetCode",
     "Given the head of a singly linked list and two integers left and right (1 <= left <= right <= n), reverse the nodes of the list from position left to position right in one pass.\n\nConstraints:\n• 1 <= n <= 500\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 4, 5], left = 2, right = 4\nOutput: [1, 4, 3, 2, 5]\nExplanation: Sublist [2, 3, 4] reversed in-place.\n\nExample 2:\nInput: head = [5], left = 1, right = 1\nOutput: [5]\nExplanation: Single node unchanged.",
     "Meta, Amazon, Microsoft, Google, Apple", "Linked List", "Medium"),

    (434, "328. Odd Even Linked List", "LeetCode",
     "Given the head of a singly linked list, group all nodes with odd 1-based indices together followed by the nodes with even indices, preserving relative order within both groups, in O(n) time and O(1) space.\n\nConstraints:\n• 0 <= n <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3, 4, 5]\nOutput: [1, 3, 5, 2, 4]\nExplanation: Maintain separate odd and even chains and link oddTail.next = evenHead.\n\nExample 2:\nInput: head = [2, 1, 3, 5, 6, 4, 7]\nOutput: [2, 3, 6, 7, 1, 5, 4]\nExplanation: Grouped strictly by node position, not value.",
     "Amazon, Microsoft, Google, Meta, Adobe, Paytm", "Linked List", "Medium"),

    (435, "430. Flatten a Multilevel Doubly Linked List", "LeetCode",
     "Given a doubly linked list where nodes also have a child pointer pointing to a separate doubly linked list, flatten it so all nodes appear in a single-level doubly linked list in DFS preorder.\n\nConstraints:\n• 0 <= number of nodes <= 1000\nExpected Complexity: Time O(n), Space O(1) iterative / O(depth) stack",
     "Example 1:\nInput: 1-2-3-4-5-6 with 3's child 7-8-9-10 and 8's child 11-12\nOutput: [1,2,3,7,8,11,12,9,10,4,5,6]\nExplanation: Splice each child list immediately between curr and curr.next.\n\nExample 2:\nInput: [1, 2, null, 3]\nOutput: [1, 3, 2]\nExplanation: Child 3 inserted after 1.",
     "Bloomberg, Amazon, Meta, Microsoft, Uber", "Doubly Linked List, DFS", "Medium"),

    (436, "2095. Delete the Middle Node of a Linked List", "LeetCode",
     "Given the head of a linked list, delete the middle node (floor(n / 2)-th 0-indexed node) and return the head of the modified linked list.\n\nConstraints:\n• 1 <= n <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 3, 4, 7, 1, 2, 6]\nOutput: [1, 3, 4, 1, 2, 6]\nExplanation: Middle node at index 3 (value 7) is removed using fast/slow pointers.\n\nExample 2:\nInput: head = [1]\nOutput: []\nExplanation: Single node removed.",
     "Amazon, Microsoft, Meta, Google, Infosys", "Linked List, Two Pointers", "Medium"),

    (437, "112. Path Sum & 113. Path Sum II", "LeetCode",
     "Given the root of a binary tree and an integer targetSum, return all root-to-leaf paths where the sum of the node values in the path equals targetSum.\n\nConstraints:\n• 0 <= number of nodes <= 5000\nExpected Complexity: Time O(n^2) worst output, Space O(h)",
     "Example 1:\nInput: root = [5,4,8,11,null,13,4,7,2,null,null,5,1], targetSum = 22\nOutput: [[5,4,11,2], [5,8,4,5]]\nExplanation: DFS backtracking records valid root-to-leaf sums.\n\nExample 2:\nInput: root = [1, 2, 3], targetSum = 5\nOutput: []\nExplanation: Leaf sums are 3 and 4, neither equals 5.",
     "Amazon, Meta, Microsoft, Google, Bloomberg", "Binary Tree, DFS, Backtracking", "Medium"),

    (438, "94. Binary Tree Inorder Traversal (Morris O(1) Space)", "LeetCode",
     "Given the root of a binary tree, return the inorder traversal of its nodes' values using Morris Traversal in O(n) time and strict O(1) auxiliary space (no recursion or explicit stack).\n\nConstraints:\n• 0 <= number of nodes <= 100\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: root = [1, null, 2, 3]\nOutput: [1, 3, 2]\nExplanation: Temporarily thread inorder predecessor's right pointer to current node.\n\nExample 2:\nInput: root = [1, 2, 3, 4, 5]\nOutput: [4, 2, 5, 1, 3]\nExplanation: Restores original tree structure after visiting.",
     "Google, Amazon, Microsoft, Meta, Adobe", "Binary Tree, Morris Traversal", "Easy"),

    (439, "108. Convert Sorted Array to Height-Balanced BST", "LeetCode",
     "Given an integer array nums sorted in strictly ascending order, convert it to a height-balanced binary search tree.\n\nConstraints:\n• 1 <= nums.length <= 10^4\nExpected Complexity: Time O(n), Space O(log n)",
     "Example 1:\nInput: nums = [-10, -3, 0, 5, 9]\nOutput: [0, -3, 9, -10, null, 5]\nExplanation: Pick middle element as root recursively for left and right halves.\n\nExample 2:\nInput: nums = [1, 3]\nOutput: [3, 1] (or [1, null, 3])\nExplanation: Both are height-balanced BSTs.",
     "Amazon, Microsoft, Google, Apple, Infosys", "BST, Divide & Conquer", "Easy"),

    (440, "109. Convert Sorted List to Binary Search Tree", "LeetCode",
     "Given the head of a singly linked list where elements are sorted in ascending order, convert it to a height-balanced binary search tree in O(n) time.\n\nConstraints:\n• 0 <= n <= 2 * 10^4\nExpected Complexity: Time O(n) via inorder simulation, Space O(log n)",
     "Example 1:\nInput: head = [-10, -3, 0, 5, 9]\nOutput: [0, -3, 9, -10, null, 5]\nExplanation: Simulate inorder traversal advancing list pointer exactly once per node.\n\nExample 2:\nInput: head = []\nOutput: []\nExplanation: Empty list gives null root.",
     "Meta, Amazon, Google, Microsoft, Oracle", "BST, Linked List, Divide & Conquer", "Medium"),

    (441, "538 / 1038. Convert BST to Greater Sum Tree", "LeetCode",
     "Given the root of a Binary Search Tree (BST), convert it to a Greater Tree such that every key of the original BST is changed to the original key plus the sum of all keys strictly greater than the original key in BST.\n\nConstraints:\n• 1 <= number of nodes <= 100\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [4,1,6,0,2,5,7,null,null,null,3,null,null,null,8]\nOutput: [30,36,21,36,35,26,15,null,null,null,33,null,null,null,8]\nExplanation: Reverse inorder traversal (Right -> Node -> Left) accumulates running suffix sum.\n\nExample 2:\nInput: root = [0, null, 1]\nOutput: [1, null, 1]\nExplanation: Node 0 adds 1.",
     "Amazon, Google, Meta, Microsoft", "BST, Reverse Inorder DFS", "Medium"),

    (442, "1161. Maximum Level Sum of a Binary Tree", "LeetCode",
     "Given the root of a binary tree (root at level 1), return the smallest level x such that the sum of all values of nodes at level x is maximal.\n\nConstraints:\n• 1 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [1, 7, 0, 7, -8, null, null]\nOutput: 2\nExplanation: Level 1 sum = 1, Level 2 sum = 7+0 = 7, Level 3 sum = -1 -> max at level 2.\n\nExample 2:\nInput: root = [989, null, 10250, 98693, -89388, null, null, null, -32127]\nOutput: 2\nExplanation: Level 2 sum 10250 is highest.",
     "Meta, Google, Amazon, Microsoft", "Binary Tree, BFS", "Medium"),

    (443, "2096. Step-By-Step Directions From a Binary Tree Node to Another", "LeetCode",
     "Given a binary tree with unique values 1..n, startValue, and destValue, find the shortest path string consisting of 'L', 'R', and 'U' from startValue to destValue.\n\nConstraints:\n• 2 <= n <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [5,1,2,3,null,6,4], startValue = 3, destValue = 6\nOutput: \"UURL\"\nExplanation: Paths from root: start=\"LL\", dest=\"RL\"; strip common prefix, convert start remainder to 'U's + dest remainder.\n\nExample 2:\nInput: root = [2, 1], startValue = 2, destValue = 1\nOutput: \"L\"\nExplanation: Direct left child.",
     "Google, Meta, Amazon, Microsoft", "Binary Tree, LCA, DFS", "Medium"),

    (444, "2416. Sum of Prefix Scores of Strings (Trie Counting)", "LeetCode",
     "You are given an array words of size n. The score of a string is the number of words in the array that have it as a prefix. Return an array answer where answer[i] is the sum of scores of every non-empty prefix of words[i].\n\nConstraints:\n• 1 <= words.length <= 1000\n• 1 <= words[i].length <= 1000\nExpected Complexity: Time O(total chars), Space O(total chars)",
     "Example 1:\nInput: words = [\"abc\", \"ab\", \"bc\", \"b\"]\nOutput: [5, 4, 3, 2]\nExplanation: \"abc\" has prefixes \"a\"(2) + \"ab\"(2) + \"abc\"(1) = 5.\n\nExample 2:\nInput: words = [\"abcd\"]\nOutput: [4]\nExplanation: 4 prefixes each with count 1.",
     "Google, Amazon, Meta, Uber", "Trie, Strings", "Hard"),

    (445, "1268. Search Suggestions System (Autocomplete)", "LeetCode",
     "You are given an array of strings products and a string searchWord. After each character of searchWord is typed, suggest at most three product names from products that share a common prefix with the typed prefix, sorted lexicographically.\n\nConstraints:\n• 1 <= products.length <= 1000\nExpected Complexity: Time O(N log N + L log N) binary search / Trie, Space O(N)",
     "Example 1:\nInput: products = [\"mobile\",\"mouse\",\"moneypot\",\"monitor\",\"mousepad\"], searchWord = \"mouse\"\nOutput: [[\"mobile\",\"moneypot\",\"monitor\"], [\"mobile\",\"moneypot\",\"monitor\"], [\"mouse\",\"mousepad\"], [\"mouse\",\"mousepad\"], [\"mouse\",\"mousepad\"]]\nExplanation: Sort products lexicographically and narrow prefix range via binary search or Trie.\n\nExample 2:\nInput: products = [\"havana\"], searchWord = \"havana\"\nOutput: [[\"havana\"]] repeated 6 times\nExplanation: Only one matching product.",
     "Amazon, Google, Meta, Microsoft, DoorDash, Uber", "Trie, Binary Search, Strings", "Medium"),

    (446, "547. Number of Provinces (Connected Components)", "LeetCode",
     "There are n cities given as an n x n adjacency matrix isConnected where isConnected[i][j] = 1 means city i and city j are directly connected. Return the total number of provinces (connected components).\n\nConstraints:\n• 1 <= n <= 200\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: isConnected = [[1,1,0],[1,1,0],[0,0,1]]\nOutput: 2\nExplanation: Cities {0,1} and {2} form 2 provinces.\n\nExample 2:\nInput: isConnected = [[1,0,0],[0,1,0],[0,0,1]]\nOutput: 3\nExplanation: All 3 cities isolated.",
     "Amazon, Meta, Google, Bloomberg, Two Sigma", "Graphs, DFS, Union-Find", "Medium"),

    (447, "130. Surrounded Regions", "LeetCode",
     "Given an m x n matrix board containing 'X' and 'O', capture all regions that are 4-directionally surrounded by 'X' (flip all 'O's that are NOT connected to any border 'O' into 'X').\n\nConstraints:\n• 1 <= m, n <= 200\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: board = [[\"X\",\"X\",\"X\",\"X\"],[\"X\",\"O\",\"O\",\"X\"],[\"X\",\"X\",\"O\",\"X\"],[\"X\",\"O\",\"X\",\"X\"]]\nOutput: Interior 'O's flipped to 'X', bottom border 'O' at (3,1) stays 'O'\nExplanation: Run DFS/BFS from border 'O's to mark safe cells, then flip remaining 'O's.\n\nExample 2:\nInput: board = [[\"X\"]]\nOutput: [[\"X\"]]\nExplanation: Unchanged.",
     "Google, Amazon, Meta, Microsoft, Uber", "Graphs, DFS, BFS, Matrix", "Medium"),

    (448, "542. 01 Matrix (Nearest Zero Distance)", "LeetCode",
     "Given an m x n binary matrix mat, return a matrix of the same size where each cell holds the shortest Manhattan distance to the nearest 0.\n\nConstraints:\n• 1 <= m, n <= 10^4, m * n <= 10^4\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: mat = [[0,0,0],[0,1,0],[0,0,0]]\nOutput: [[0,0,0],[0,1,0],[0,0,0]]\nExplanation: Multi-source BFS starts from all 0 cells simultaneously.\n\nExample 2:\nInput: mat = [[0,0,0],[0,1,0],[1,1,1]]\nOutput: [[0,0,0],[0,1,0],[1,2,1]]\nExplanation: Center bottom 1 has distance 2 from nearest 0.",
     "Google, Amazon, Meta, Microsoft, Uber", "Graphs, Multi-Source BFS, Dynamic Programming", "Medium"),

    (449, "752. Open the Lock", "LeetCode",
     "You have a 4-wheel circular combination lock starting at \"0000\" (each wheel spins '0'-'9' wrapping around). Given deadends (forbidden states) and target, return the minimum number of turns to reach target, or -1 if impossible.\n\nConstraints:\n• 1 <= deadends.length <= 500\nExpected Complexity: Time O(10^4 * 8) BFS, Space O(10^4)",
     "Example 1:\nInput: deadends = [\"0201\",\"0101\",\"0102\",\"1212\",\"2002\"], target = \"0202\"\nOutput: 6\nExplanation: Shortest path in state graph via BFS takes 6 wheel turns.\n\nExample 2:\nInput: deadends = [\"8888\"], target = \"0009\"\nOutput: 1\nExplanation: Turn last wheel backward 0 -> 9 in 1 move.",
     "Google, Amazon, Meta, Uber, Citadel", "Graphs, BFS, State Space Search", "Medium"),

    (450, "261. Graph Valid Tree", "LeetCode",
     "You have a graph of n nodes labeled 0 to n-1 and a list of undirected edges. Write a function to check whether these edges make up a valid tree (connected and acyclic).\n\nConstraints:\n• 1 <= n <= 2000\nExpected Complexity: Time O(n * alpha(n)), Space O(n)",
     "Example 1:\nInput: n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]\nOutput: true\nExplanation: Exactly n - 1 = 4 edges and no cycle via Union-Find.\n\nExample 2:\nInput: n = 5, edges = [[0,1],[1,2],[2,3],[1,3],[1,4]]\nOutput: false\nExplanation: Contains cycle 1-2-3-1.",
     "Google, Meta, Amazon, LinkedIn, Microsoft", "Graphs, Disjoint Set Union, DFS", "Medium"),

    (451, "323. Number of Connected Components in an Undirected Graph", "LeetCode",
     "You have a graph of n nodes labeled 0 to n-1 and an array of undirected edges. Return the number of connected components in the graph.\n\nConstraints:\n• 1 <= n <= 2000\nExpected Complexity: Time O(V + E), Space O(V)",
     "Example 1:\nInput: n = 5, edges = [[0,1],[1,2],[3,4]]\nOutput: 2\nExplanation: Components {0, 1, 2} and {3, 4}.\n\nExample 2:\nInput: n = 5, edges = [[0,1],[1,2],[2,3],[3,4]]\nOutput: 1\nExplanation: Single connected chain.",
     "Amazon, Meta, Google, LinkedIn, Microsoft", "Graphs, Disjoint Set Union, DFS", "Medium"),

    (452, "1197. Minimum Knight Moves", "LeetCode",
     "In an infinite chessboard with coordinates (-inf, +inf), a knight starts at (0, 0). Return the minimum number of steps needed to move the knight to square (x, y).\n\nConstraints:\n• |x| + |y| <= 300\nExpected Complexity: Time O(|x| * |y|) BFS / O(1) math, Space O(|x| * |y|)",
     "Example 1:\nInput: x = 2, y = 1\nOutput: 1\nExplanation: Single standard L-shaped knight move.\n\nExample 2:\nInput: x = 5, y = 5\nOutput: 4\nExplanation: Restrict search by symmetry to first quadrant (|x|, |y|) with BFS or memoized DFS.",
     "Meta, Amazon, Google, Expedia, Indeed", "Graphs, BFS, Math, Memoization", "Medium"),

    (453, "286. Walls and Gates", "LeetCode",
     "You are given an m x n grid rooms initialized with -1 (wall), 0 (gate), or INF (empty room). Fill each empty room in-place with the distance to its nearest gate.\n\nConstraints:\n• 1 <= m, n <= 250\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: 4x4 grid with gates at (0,2) and (3,0) and walls\nOutput: Each empty room populated with shortest BFS distance to nearest gate\nExplanation: Enqueue all gates simultaneously for O(m*n) multi-source BFS.\n\nExample 2:\nInput: rooms = [[-1]]\nOutput: [[-1]]\nExplanation: Wall stays -1.",
     "Meta, Amazon, Google, DoorDash, Uber", "Graphs, Multi-Source BFS", "Medium"),

    (454, "934. Shortest Bridge (Between Two Islands)", "LeetCode",
     "You are given an n x n binary matrix grid containing exactly TWO islands of '1's. Flip the smallest number of '0's to '1's to connect the two islands into one. Return the minimum flips.\n\nConstraints:\n• 2 <= n <= 100\nExpected Complexity: Time O(n^2), Space O(n^2)",
     "Example 1:\nInput: grid = [[0,1],[1,0]]\nOutput: 1\nExplanation: Flip either 0 to connect both islands.\n\nExample 2:\nInput: grid = [[0,1,0],[0,0,0],[0,0,1]]\nOutput: 2\nExplanation: DFS marks all cells of island 1; multi-source BFS expands outward until hitting island 2.",
     "Google, Meta, Amazon, Uber, Microsoft", "Graphs, DFS + Multi-Source BFS", "Medium"),

    (455, "1514. Path with Maximum Probability", "LeetCode",
     "You are given an undirected weighted graph of n nodes where edge i has success probability succProb[i]. Find the path with maximum probability of success to go from start to end and return its probability (0 if unreachable).\n\nConstraints:\n• 2 <= n <= 10^4\nExpected Complexity: Time O(E log V), Space O(V + E)",
     "Example 1:\nInput: n = 3, edges = [[0,1],[1,2],[0,2]], succProb = [0.5, 0.5, 0.2], start = 0, end = 2\nOutput: 0.25000\nExplanation: 0 -> 1 -> 2 gives 0.5 * 0.5 = 0.25 > direct 0.2; use max-heap Dijkstra.\n\nExample 2:\nInput: n = 3, edges = [[0,1]], succProb = [0.5], start = 0, end = 2\nOutput: 0.00000\nExplanation: Unreachable.",
     "Google, Amazon, Meta, Uber, Goldman Sachs", "Graphs, Max-Heap Dijkstra", "Medium"),

    (456, "746. Min Cost Climbing Stairs", "LeetCode",
     "Given an integer array cost where cost[i] is the cost of the ith step on a staircase. Once you pay the cost, you can climb either 1 or 2 steps. You can start from index 0 or index 1. Return the minimum cost to reach the top (index n).\n\nConstraints:\n• 2 <= cost.length <= 1000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: cost = [10, 15, 20]\nOutput: 15\nExplanation: Start at index 1, pay 15, jump 2 steps to top.\n\nExample 2:\nInput: cost = [1, 100, 1, 1, 1, 100, 1, 1, 100, 1]\nOutput: 6\nExplanation: Step only on cost-1 stairs.",
     "Amazon, Google, Microsoft, Meta, Infosys", "Dynamic Programming (1D)", "Easy"),

    (457, "63. Unique Paths II (With Obstacles)", "LeetCode",
     "Given an m x n grid where 1 represents an obstacle and 0 represents open space, return the number of unique paths from top-left (0,0) to bottom-right (m-1,n-1) moving only down or right.\n\nConstraints:\n• 1 <= m, n <= 100\nExpected Complexity: Time O(m * n), Space O(n)",
     "Example 1:\nInput: obstacleGrid = [[0,0,0],[0,1,0],[0,0,0]]\nOutput: 2\nExplanation: Go around center obstacle via top-right or bottom-left.\n\nExample 2:\nInput: obstacleGrid = [[0,1],[0,0]]\nOutput: 1\nExplanation: Single path down then right.",
     "Amazon, Google, Meta, Microsoft, Bloomberg", "Dynamic Programming (2D Grid)", "Medium"),

    (458, "120. Triangle (Minimum Path Sum)", "LeetCode",
     "Given a triangle array of integers, return the minimum path sum from top to bottom. At each step, you may move to index i or i + 1 on the row below. Solve in O(n) extra space.\n\nConstraints:\n• 1 <= triangle.length <= 200\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: triangle = [[2],[3,4],[6,5,7],[4,1,8,3]]\nOutput: 11\nExplanation: Path 2 + 3 + 5 + 1 = 11 computed bottom-up.\n\nExample 2:\nInput: triangle = [[-10]]\nOutput: -10\nExplanation: Single element.",
     "Amazon, Google, Meta, Apple, Microsoft", "Dynamic Programming (Triangle Grid)", "Medium"),

    (459, "931. Minimum Falling Path Sum", "LeetCode",
     "Given an n x n array of integers matrix, return the minimum sum of any falling path through matrix (starting at any column in row 0, moving diagonally left, straight down, or diagonally right to the next row).\n\nConstraints:\n• 1 <= n <= 100\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: matrix = [[2,1,3],[6,5,4],[7,8,9]]\nOutput: 13\nExplanation: Paths 1->5->7 and 1->4->8 both sum to 13.\n\nExample 2:\nInput: matrix = [[-19,57],[-40,-5]]\nOutput: -59\nExplanation: -19 + (-40) = -59.",
     "Google, Amazon, Microsoft, Goldman Sachs", "Dynamic Programming (2D Grid)", "Medium"),

    (460, "377. Combination Sum IV (Ordered Ways)", "LeetCode",
     "Given an array of distinct positive integers nums and a target integer target, return the number of possible ORDERED sequences (permutations) that add up to target.\n\nConstraints:\n• 1 <= nums.length <= 200\n• 1 <= target <= 1000\nExpected Complexity: Time O(n * target), Space O(target)",
     "Example 1:\nInput: nums = [1, 2, 3], target = 4\nOutput: 7\nExplanation: (1,1,1,1), (1,1,2), (1,2,1), (2,1,1), (1,3), (3,1), (2,2).\n\nExample 2:\nInput: nums = [9], target = 3\nOutput: 0\nExplanation: Target smaller than minimum element.",
     "Google, Meta, Amazon, Microsoft, Snapchat", "Dynamic Programming (1D)", "Medium"),

    (461, "474. Ones and Zeroes (2D 0/1 Knapsack)", "LeetCode",
     "You are given an array of binary strings strs and two integers m and n. Return the size of the largest subset of strs such that there are at most m 0's and n 1's in the subset.\n\nConstraints:\n• 1 <= strs.length <= 600\n• 1 <= m, n <= 100\nExpected Complexity: Time O(len * m * n), Space O(m * n)",
     "Example 1:\nInput: strs = [\"10\",\"0001\",\"111001\",\"1\",\"0\"], m = 5, n = 3\nOutput: 4\nExplanation: Subset {\"10\", \"0001\", \"1\", \"0\"} uses 5 zeros and 3 ones.\n\nExample 2:\nInput: strs = [\"10\",\"0\",\"1\"], m = 1, n = 1\nOutput: 2\nExplanation: Subset {\"0\", \"1\"}.",
     "Google, Amazon, Meta, Uber", "Dynamic Programming (2D Knapsack)", "Medium"),

    (462, "1049. Last Stone Weight II", "LeetCode",
     "You are given an array of stone weights stones. Smash any two stones x and y together: if x == y both disappear, else stone of weight |x - y| remains. Return the smallest possible weight of the last remaining stone (or 0).\n\nConstraints:\n• 1 <= stones.length <= 30\n• 1 <= stones[i] <= 100\nExpected Complexity: Time O(n * sum/2), Space O(sum/2)",
     "Example 1:\nInput: stones = [2, 7, 4, 1, 8, 1]\nOutput: 1\nExplanation: Equivalent to partitioning stones into two groups minimizing |S1 - S2| -> 12 vs 11 = 1.\n\nExample 2:\nInput: stones = [31, 26, 33, 21, 40]\nOutput: 5\nExplanation: Partition {31,26,21}=78 and {33,40}=73 -> diff 5.",
     "Google, Amazon, Meta, DoorDash", "Dynamic Programming (0/1 Knapsack)", "Medium"),

    (463, "714. Best Time to Buy and Sell Stock with Transaction Fee", "LeetCode",
     "Given prices[] and a fixed transaction fee per buy-sell pair, find the maximum profit achievable with unlimited non-overlapping transactions.\n\nConstraints:\n• 1 <= prices.length <= 5 * 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: prices = [1, 3, 2, 8, 4, 9], fee = 2\nOutput: 8\nExplanation: Buy at 1 sell at 8 (profit 5), buy at 4 sell at 9 (profit 3) -> total 8.\n\nExample 2:\nInput: prices = [1, 3, 7, 5, 10, 3], fee = 3\nOutput: 6\nExplanation: Single trade 1 -> 10 minus fee 3 = 6.",
     "Amazon, Meta, Google, Bloomberg, Goldman Sachs", "Dynamic Programming (State Machine)", "Medium"),

    (464, "740. Delete and Earn", "LeetCode",
     "Given an integer array nums, pick any nums[i] to earn nums[i] points, deleting every occurrence of nums[i] - 1 and nums[i] + 1. Maximize total points earned.\n\nConstraints:\n• 1 <= nums.length <= 2 * 10^4\n• 1 <= nums[i] <= 10^4\nExpected Complexity: Time O(n + max_val), Space O(max_val)",
     "Example 1:\nInput: nums = [3, 4, 2]\nOutput: 6\nExplanation: Take 4 (deletes 3), then take 2 -> 6.\n\nExample 2:\nInput: nums = [2, 2, 3, 3, 3, 4]\nOutput: 9\nExplanation: Take all three 3s -> 9 (reduces to House Robber).",
     "Amazon, Google, Meta, Goldman Sachs, Uber", "Dynamic Programming (1D)", "Medium"),

    (465, "1043. Partition Array for Maximum Sum", "LeetCode",
     "Given an integer array arr, partition the array into contiguous subarrays of length at most k. After partitioning, each subarray has its values changed to become the maximum value of that subarray. Return the largest sum of the given array after partitioning.\n\nConstraints:\n• 1 <= arr.length <= 500\n• 1 <= k <= arr.length\nExpected Complexity: Time O(n * k), Space O(n)",
     "Example 1:\nInput: arr = [1, 15, 7, 9, 2, 5, 10], k = 3\nOutput: 84\nExplanation: Partitions [1,15,7]->45, [9]->9, [2,5,10]->30 -> total 84.\n\nExample 2:\nInput: arr = [1, 4, 1, 5, 7, 3, 6, 1, 9, 9, 3], k = 4\nOutput: 83\nExplanation: Linear front-partition DP checking last 1..k elements.",
     "Google, Amazon, Meta, Microsoft", "Dynamic Programming (Partition DP)", "Medium"),

    (466, "1277. Count Square Submatrices with All Ones", "LeetCode",
     "Given an m x n matrix of ones and zeros, return how many square submatrices have all ones.\n\nConstraints:\n• 1 <= m, n <= 300\nExpected Complexity: Time O(m * n), Space O(1) in-place or O(n)",
     "Example 1:\nInput: matrix = [[0,1,1,1],[1,1,1,1],[0,1,1,1]]\nOutput: 15\nExplanation: 10 of size 1x1, 4 of size 2x2, 1 of size 3x3; sum of all dp[i][j] = 15.\n\nExample 2:\nInput: matrix = [[1,0,1],[1,1,0],[1,1,0]]\nOutput: 7\nExplanation: 6 of size 1x1 + 1 of size 2x2.",
     "Google, Amazon, Microsoft, Meta", "Dynamic Programming (2D Matrix)", "Medium"),

    (467, "1335. Minimum Difficulty of a Job Schedule", "LeetCode",
     "Schedule n dependent jobs (must execute in order) over d days (at least 1 job per day). A day's difficulty is the maximum difficulty of jobs done that day. Return the minimum total difficulty over all d days, or -1 if impossible.\n\nConstraints:\n• 1 <= n <= 300\n• 1 <= d <= 10\nExpected Complexity: Time O(n^2 * d) DP / O(n * d) Monotonic Stack, Space O(n)",
     "Example 1:\nInput: jobDifficulty = [6, 5, 4, 3, 2, 1], d = 2\nOutput: 7\nExplanation: Day 1: [6,5,4,3,2] (max 6), Day 2: [1] (max 1) -> total 7.\n\nExample 2:\nInput: jobDifficulty = [9, 9, 9], d = 4\nOutput: -1\nExplanation: Cannot assign at least 1 job to each of 4 days.",
     "Amazon, Google, Meta, Uber, DoorDash", "Dynamic Programming (Partition DP)", "Hard"),

    (468, "1155. Number of Dice Rolls With Target Sum", "LeetCode",
     "You have n dice, each with k faces numbered 1 to k. Return the number of possible ways (modulo 10^9 + 7) to roll the dice so the sum of face-up numbers equals target.\n\nConstraints:\n• 1 <= n, k <= 30\n• 1 <= target <= 1000\nExpected Complexity: Time O(n * target) with sliding window sum, Space O(target)",
     "Example 1:\nInput: n = 2, k = 6, target = 7\nOutput: 6\nExplanation: Pairs (1,6),(2,5),(3,4),(4,3),(5,2),(6,1).\n\nExample 2:\nInput: n = 1, k = 6, target = 3\nOutput: 1\nExplanation: Only rolling 3.",
     "Amazon, Google, Microsoft, Meta, Goldman Sachs", "Dynamic Programming, Sliding Window", "Medium"),

    (469, "190. Reverse Bits", "LeetCode",
     "Reverse bits of a given 32-bit unsigned integer.\n\nConstraints:\n• Input is a 32-bit unsigned integer\nExpected Complexity: Time O(1) (32 iterations or bit-swap masks), Space O(1)",
     "Example 1:\nInput: n = 00000010100101000001111010011100 (43261596)\nOutput: 964176192 (00111001011110000010100101000000)\nExplanation: Shift res left and OR with (n & 1) 32 times.\n\nExample 2:\nInput: n = 11111111111111111111111111111101\nOutput: 3221225471\nExplanation: Bit order reversed.",
     "Apple, Amazon, Qualcomm, Microsoft, Cisco, Samsung", "Bit Manipulation", "Easy"),

    (470, "268. Missing Number", "LeetCode",
     "Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array in O(n) time and O(1) space.\n\nConstraints:\n• 1 <= n <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: nums = [3, 0, 1]\nOutput: 2\nExplanation: XOR all indices 0..n with array elements (or Gauss sum n*(n+1)/2 - sum).\n\nExample 2:\nInput: nums = [0, 1]\nOutput: 2\nExplanation: Missing value is 2.",
     "Amazon, Microsoft, Meta, Google, Apple, TCS, Infosys", "Bit Manipulation, Math, Arrays", "Easy"),

    (471, "231. Power of Two", "LeetCode",
     "Given an integer n, return true if it is a power of two (n == 2^x for some integer x), otherwise return false, in O(1) time without loops.\n\nConstraints:\n• -2^31 <= n <= 2^31 - 1\nExpected Complexity: Time O(1), Space O(1)",
     "Example 1:\nInput: n = 16\nOutput: true\nExplanation: n > 0 and (n & (n - 1)) == 0.\n\nExample 2:\nInput: n = 3\nOutput: false\nExplanation: Binary 11 has two set bits.",
     "Google, Amazon, Adobe, Qualcomm, TCS, Wipro", "Bit Manipulation, Math", "Easy"),

    (472, "7. Reverse Integer", "LeetCode",
     "Given a signed 32-bit integer x, return x with its digits reversed. If reversing x causes the value to go outside the signed 32-bit integer range [-2^31, 2^31 - 1], return 0. Do not use 64-bit integers.\n\nConstraints:\n• -2^31 <= x <= 2^31 - 1\nExpected Complexity: Time O(log10 |x|), Space O(1)",
     "Example 1:\nInput: x = -123\nOutput: -321\nExplanation: Sign preserved, digits reversed.\n\nExample 2:\nInput: x = 1534236469\nOutput: 0\nExplanation: Reversed integer overflows 32-bit signed max.",
     "Amazon, Apple, Bloomberg, Microsoft, Meta, Adobe", "Math", "Medium"),

    (473, "9. Palindrome Number", "LeetCode",
     "Given an integer x, return true if x is a palindrome, and false otherwise, WITHOUT converting the integer to a string.\n\nConstraints:\n• -2^31 <= x <= 2^31 - 1\nExpected Complexity: Time O(log10 x), Space O(1)",
     "Example 1:\nInput: x = 121\nOutput: true\nExplanation: Reverse only half the digits until reversed >= x.\n\nExample 2:\nInput: x = -121\nOutput: false\nExplanation: Negative numbers are not palindromes.",
     "Amazon, Google, Meta, Apple, Infosys, TCS, Accenture", "Math", "Easy"),

    (474, "172. Factorial Trailing Zeroes", "LeetCode",
     "Given an integer n, return the number of trailing zeroes in n! in logarithmic time complexity.\n\nConstraints:\n• 0 <= n <= 10^4\nExpected Complexity: Time O(log5 n), Space O(1)",
     "Example 1:\nInput: n = 5\nOutput: 1\nExplanation: 5! = 120 has 1 trailing zero (Legendre's formula counts factors of 5).\n\nExample 2:\nInput: n = 25\nOutput: 6\nExplanation: floor(25/5) + floor(25/25) = 5 + 1 = 6.",
     "Bloomberg, Amazon, Microsoft, Goldman Sachs, Infosys", "Math, Number Theory", "Medium"),

    (475, "273. Integer to English Words", "LeetCode",
     "Convert a non-negative integer num to its English words representation (up to Billions).\n\nConstraints:\n• 0 <= num <= 2^31 - 1\nExpected Complexity: Time O(log10 n), Space O(1)",
     "Example 1:\nInput: num = 12345\nOutput: \"Twelve Thousand Three Hundred Forty Five\"\nExplanation: Process 3-digit chunks recursively/iteratively with Billion, Million, Thousand suffixes.\n\nExample 2:\nInput: num = 0\nOutput: \"Zero\"\nExplanation: Zero edge case.",
     "Meta, Amazon, Microsoft, Google, Uber, LinkedIn", "Strings, Math, Recursion", "Hard"),

    (476, "2013. Detect Squares", "LeetCode",
     "Design a data structure on a 2D plane supporting add(point) (duplicates allowed) and count(point) returning the number of ways to choose 3 previously added points that form an axis-aligned positive-area square with query point.\n\nConstraints:\n• 0 <= x, y <= 1000\n• Up to 3000 calls\nExpected Complexity: Time O(1) add, O(n) count, Space O(n)",
     "Example 1:\nInput: add([3,10]), add([11,2]), add([3,2]), count([11,10])\nOutput: 1\nExplanation: Check diagonal candidates (x, y) where |x - qx| == |y - qy| > 0.\n\nExample 2:\nInput: add([11,2]) again, count([11,10])\nOutput: 2\nExplanation: Duplicate points multiply total square count.",
     "Google, Meta, Amazon, Uber", "Geometry, Hash Map, Design", "Medium"),

    (477, "593. Valid Square", "LeetCode",
     "Given the coordinates of four points in 2D space p1, p2, p3, and p4, return true if the four points construct a valid square (positive side length, any rotation).\n\nConstraints:\n• -10^4 <= xi, yi <= 10^4\nExpected Complexity: Time O(1), Space O(1)",
     "Example 1:\nInput: p1=[0,0], p2=[1,1], p3=[1,0], p4=[0,1]\nOutput: true\nExplanation: All 6 pairwise squared distances have 4 equal non-zero sides and 2 equal diagonals (2 * side^2).\n\nExample 2:\nInput: p1=[0,0], p2=[1,1], p3=[1,0], p4=[0,12]\nOutput: false\nExplanation: Side lengths unequal.",
     "Google, Amazon, Microsoft, Meta, Pure Storage", "Math, Geometry", "Medium"),

    (478, "706. Design HashMap", "LeetCode",
     "Design a HashMap without using any built-in hash table libraries supporting put(key, value), get(key), and remove(key) with collision handling (chaining or open addressing).\n\nConstraints:\n• 0 <= key, value <= 10^6\n• Up to 10^4 calls\nExpected Complexity: Time O(1) average per op, Space O(buckets + n)",
     "Example 1:\nInput: put(1,1), put(2,2), get(1), get(3), put(2,1), get(2), remove(2), get(2)\nOutput: 1, -1, 1, -1\nExplanation: Prime bucket array with linked-list separate chaining.\n\nExample 2:\nInput: put(100000, 42), get(100000)\nOutput: 42\nExplanation: Hash function key % M distributes uniformly.",
     "Microsoft, Amazon, Google, Meta, LinkedIn, Goldman Sachs", "Hash Map, Linked List, Design", "Easy"),

    (479, "1396. Design Underground System", "LeetCode",
     "Design an UndergroundSystem class tracking customer checkIn(id, stationName, t), checkOut(id, stationName, t), and getAverageTime(startStation, endStation) in O(1) time.\n\nConstraints:\n• Up to 2 * 10^4 calls\nExpected Complexity: Time O(1) per op, Space O(customers + routes)",
     "Example 1:\nInput: checkIn(45,\"Leyton\",3), checkOut(45,\"Waterloo\",15), getAverageTime(\"Leyton\",\"Waterloo\")\nOutput: 12.0\nExplanation: Two maps: active check-ins by ID and route -> (totalTime, tripCount).\n\nExample 2:\nInput: Second trip Leyton->Waterloo taking 10 -> getAverageTime()\nOutput: 11.0\nExplanation: (12 + 10) / 2 = 11.0.",
     "Bloomberg, Amazon, Google, Meta, Uber", "Hash Map, Design", "Medium"),

    (480, "528. Random Pick with Weight", "LeetCode",
     "You are given a 0-indexed array of positive integers w where w[i] describes the weight of index i. Implement pickIndex() which randomly picks an index i with probability w[i] / sum(w).\n\nConstraints:\n• 1 <= w.length <= 10^4\nExpected Complexity: Time O(n) init, O(log n) pickIndex, Space O(n)",
     "Example 1:\nInput: w = [1, 3]; pickIndex() called 4 times\nOutput: Index 1 returned ~75% of time, index 0 ~25%\nExplanation: Build prefix sum array [1, 4], pick random int in [1, 4], binary search lower_bound.\n\nExample 2:\nInput: w = [1]\nOutput: Always 0\nExplanation: 100% probability.",
     "Meta, Google, Amazon, Uber, DoorDash, Snap", "Binary Search, Prefix Sum, Randomized", "Medium"),

    (481, "384. Shuffle an Array (Fisher-Yates Algorithm)", "LeetCode",
     "Given an integer array nums, design an algorithm supporting reset() to return the original configuration and shuffle() returning a uniformly random permutation (each of n! permutations equally likely).\n\nConstraints:\n• 1 <= nums.length <= 50\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 3]; shuffle(), reset(), shuffle()\nOutput: e.g. [3, 1, 2], [1, 2, 3], [1, 3, 2]\nExplanation: Fisher-Yates swaps index i with random index j in [i, n-1].\n\nExample 2:\nInput: nums = [5]\nOutput: [5]\nExplanation: Only 1 permutation.",
     "Amazon, Google, Meta, Microsoft, Apple, Uber", "Arrays, Randomized, Fisher-Yates", "Medium"),

    (482, "382. Linked List Random Node (Reservoir Sampling)", "LeetCode",
     "Given a singly linked list of unknown potentially massive length, implement getRandom() returning a random node's value such that all nodes have equal probability 1/n, using O(1) extra space.\n\nConstraints:\n• 1 <= n <= 10^4\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: head = [1, 2, 3]\nOutput: 1, 2, or 3 each with exact 1/3 probability\nExplanation: Reservoir sampling replaces chosen result at step i with probability 1/i.\n\nExample 2:\nInput: Streaming list of 10^9 nodes\nOutput: Uniform random sample in single pass\nExplanation: Never needs to store nodes or pre-count length.",
     "Google, Meta, Amazon, Uber, Netflix", "Linked List, Reservoir Sampling, Randomized", "Medium"),

    (483, "Josephus Problem", "GFG",
     "There are n people standing in a circle numbered 1 to n. Starting from person 1, every kth person in clockwise order is eliminated until only one survivor remains. Return the 1-based position of the survivor.\n\nConstraints:\n• 1 <= n, k <= 10^5\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: n = 5, k = 2\nOutput: 3\nExplanation: Eliminations: 2, 4, 1, 5 -> 3 survives (recurrence J(n,k) = (J(n-1,k) + k) % n).\n\nExample 2:\nInput: n = 7, k = 3\nOutput: 4\nExplanation: Iterative formula computes survivor in O(n) time.",
     "Amazon, Microsoft, Walmart, Goldman Sachs, Infosys, TCS", "Recursion, Math, Dynamic Programming", "Easy"),

    (484, "Sieve of Eratosthenes & Prime Factorization (SPF)", "GFG",
     "Given Q queries of integers x up to 10^6, compute the complete prime factorization of each x in O(log x) time per query by precomputing the Smallest Prime Factor (SPF) array.\n\nConstraints:\n• 1 <= Q <= 10^5\n• 2 <= x <= 10^6\nExpected Complexity: Time O(N log log N) sieve, O(log x) per query, Space O(N)",
     "Example 1:\nInput: x = 12246\nOutput: [2, 3, 13, 157]\nExplanation: Repeatedly divide x by spf[x] until x == 1.\n\nExample 2:\nInput: x = 36\nOutput: [2, 2, 3, 3]\nExplanation: 2 * 2 * 3 * 3 = 36.",
     "Google, Amazon, Goldman Sachs, Directi, CodeNation", "Math, Number Theory, Sieve", "Medium"),

    (485, "Egg Dropping Puzzle (GFG Classic)", "GFG",
     "You are given n identical eggs and k floors. Find the minimum number of trials needed in the worst case to find the critical floor above which an egg breaks.\n\nConstraints:\n• 1 <= n <= 200\n• 1 <= k <= 200\nExpected Complexity: Time O(n * k * log k) or O(n * log k), Space O(n * k)",
     "Example 1:\nInput: n = 2, k = 10\nOutput: 4\nExplanation: Drop at floors 4, 7, 9, 10 guarantees worst-case 4 drops.\n\nExample 2:\nInput: n = 1, k = 5\nOutput: 5\nExplanation: With 1 egg must test sequentially from floor 1 to 5.",
     "Amazon, Microsoft, Flipkart, Goldman Sachs, MakeMyTrip, VMware", "Dynamic Programming, Binary Search", "Medium"),

    (486, "Word Wrap Problem (Minimum Raggedness Cost)", "GFG",
     "Given an array nums[] where nums[i] represents the length of the ith word, and a maximum line width k. Place words in lines in order (separated by 1 space) minimizing the sum of squares of extra spaces at the end of every line EXCEPT the last line.\n\nConstraints:\n• 1 <= n <= 500\n• 1 <= nums[i] <= k <= 2000\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: nums = [3, 2, 2, 5], k = 6\nOutput: 10\nExplanation: Line 1:[3] (3^2=9), Line 2:[2,2] (1^2=1), Line 3:[5] (last line cost 0) -> 10.\n\nExample 2:\nInput: nums = [3, 2, 2], k = 4\nOutput: 5\nExplanation: Line 1:[3] (1^2), Line 2:[2] (2^2), Line 3:[2] (0) -> 5.",
     "Microsoft, Amazon, Flipkart, Google, Adobe", "Dynamic Programming", "Hard"),

    (487, "Palindromic Partitioning & Minimum Deletions for Palindrome", "GFG",
     "Given a string s, find the minimum number of characters that need to be deleted to make the remaining subsequence a palindrome.\n\nConstraints:\n• 1 <= s.length <= 1000\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: s = \"aebcbda\"\nOutput: 2\nExplanation: Delete 'e' and 'd' to leave \"abcba\" (n - LPS(s) = 7 - 5 = 2).\n\nExample 2:\nInput: s = \"aba\"\nOutput: 0\nExplanation: Already a palindrome.",
     "Amazon, Microsoft, Samsung, Paytm, Infosys", "Dynamic Programming (Strings)", "Medium"),

    (488, "Check if Graph Has Eulerian Path / Circuit", "GFG",
     "Given an undirected graph with V vertices and adjacency list adj, determine whether it has an Eulerian Circuit (return 2), an Eulerian Path only (return 1), or neither (return 0).\n\nConstraints:\n• 1 <= V <= 10^4\nExpected Complexity: Time O(V + E), Space O(V)",
     "Example 1:\nInput: Triangle graph 0-1-2-0\nOutput: 2\nExplanation: All non-zero degree vertices are connected and have even degree -> Eulerian Circuit.\n\nExample 2:\nInput: Path 0-1-2\nOutput: 1\nExplanation: Exactly 2 vertices (0 and 2) have odd degree -> Eulerian Path.",
     "Google, Amazon, Microsoft, Directi", "Graphs, Eulerian Path", "Medium"),

    (489, "Minimum Swaps to Sort an Array", "GFG",
     "Given an array of n distinct integers, find the minimum number of swaps required to sort the array in strictly increasing order.\n\nConstraints:\n• 1 <= n <= 10^5\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: nums = [2, 8, 5, 4]\nOutput: 1\nExplanation: Swap 8 and 4 -> [2, 4, 5, 8]; decompose permutation into cycles: sum(cycle_len - 1).\n\nExample 2:\nInput: nums = [10, 19, 6, 3, 5]\nOutput: 2\nExplanation: Cycle decomposition gives 2 minimum swaps.",
     "Amazon, Google, Flipkart, Goldman Sachs, Paytm, Infosys", "Arrays, Graphs, Cycle Decomposition, Sorting", "Medium"),

    (490, "Alien Order / Minimum Time Taken by Each Job in DAG", "GFG",
     "Given a Directed Acyclic Graph (DAG) of N jobs and M dependencies (u -> v means job u must finish before v), each job takes 1 unit of time and independent jobs run in parallel. Find the earliest completion time of every job.\n\nConstraints:\n• 1 <= N, M <= 10^5\nExpected Complexity: Time O(N + M), Space O(N + M)",
     "Example 1:\nInput: N = 4, edges = [(1,2),(1,3),(2,4),(3,4)]\nOutput: [1, 2, 2, 3]\nExplanation: Job 1 at t=1, jobs 2 & 3 in parallel at t=2, job 4 at t=3 (Kahn's BFS level).\n\nExample 2:\nInput: N = 3, edges = [(1,2),(2,3)]\nOutput: [1, 2, 3]\nExplanation: Sequential chain takes 3 time units.",
     "Amazon, Microsoft, Google, Uber, Adobe", "Graphs, Topological Sort, DAG", "Medium"),

    (491, "Lowest Common Ancestor in N-ary Tree / Binary Lifting Queries (TALCA)", "CodeChef",
     "CodeChef TALCA: Given an unrooted tree of N nodes (1..N) and Q queries (r, u, v), find the Lowest Common Ancestor of u and v if the tree were rooted at node r.\n\nConstraints:\n• 1 <= N, Q <= 2 * 10^5\nExpected Complexity: Time O((N + Q) log N), Space O(N log N)",
     "Example 1:\nInput: Tree 1-2, 2-3, 3-4; Query (r=4, u=1, v=3)\nOutput: 3\nExplanation: Rooted at 4, LCA(1, 3) is 3; formula: among LCA(u,v), LCA(u,r), LCA(v,r) return the deepest one!\n\nExample 2:\nInput: Query (r=2, u=1, v=4)\nOutput: 2\nExplanation: Root 2 lies directly on the path between 1 and 4.",
     "Google, Meta, Directi, CodeNation, Rubrik", "Trees, LCA, Binary Lifting", "Hard"),

    (492, "Sereja and Votes / Dish Owner (DISHOWN - Union Find)", "CodeChef",
     "CodeChef DISHOWN: N chefs each own 1 dish with score S[i]. Handle Q queries: (0, x, y) chefs owning dish x and y compete — winner (strictly higher max score) claims all dishes of the loser (no effect if tied or same owner); (1, x) prints current owner of dish x.\n\nConstraints:\n• 1 <= N, Q <= 10^4\nExpected Complexity: Time O(Q * alpha(N)), Space O(N)",
     "Example 1:\nInput: N = 2, S = [1, 2]; (0, 1, 2), (1, 1), (1, 2)\nOutput: 2, 2\nExplanation: Chef 2 (score 2) beats Chef 1 (score 1) and owns both dishes.\n\nExample 2:\nInput: Same owner duel (0, 1, 2) repeated\nOutput: \"Invalid query!\"\nExplanation: Path-compressed DSU checks find(x) == find(y).",
     "Directi, Amazon, Flipkart, CodeNation", "Disjoint Set Union (DSU)", "Medium"),

    (493, "Chef and Digit Jumps (DIGJUMP - BFS with Value Grouping)", "CodeChef",
     "Given a string S of digits ('0'-'9') of length N. Starting at index 0, reach index N-1 in minimum jumps. From index i, you can jump to i-1, i+1, OR any index j where S[j] == S[i].\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N), Space O(N)",
     "Example 1:\nInput: S = \"01234567890\"\nOutput: 1\nExplanation: Jump directly from index 0 ('0') to index 10 ('0') in 1 step.\n\nExample 2:\nInput: S = \"012134444444443\"\nOutput: 4\nExplanation: BFS clears digit bucket after first visit to keep total edge relaxations O(N).",
     "Google, Amazon, Directi, Uber, PhonePe", "Graphs, BFS, Shortest Path", "Medium"),

    (494, "1365D. Solve The Maze", "Codeforces",
     "Given an n x m grid with empty cells '.', walls '#', good people 'G', and bad people 'B', and exit at (n-1, m-1). Can you replace some '.' cells with '#' walls so that ALL good people can reach the exit and NO bad person can reach the exit?\n\nConstraints:\n• 1 <= n, m <= 50\nExpected Complexity: Time O(n * m), Space O(n * m)",
     "Example 1:\nInput: 2x2 grid [['.','G'], ['B','.']]\nOutput: No\nExplanation: Blocking all empty neighbors of 'B' blocks the exit (1,1).\n\nExample 2:\nInput: 3x3 grid with 'G' at (0,0) and 'B' at (2,0)\nOutput: Yes\nExplanation: Wall off all '.' neighbors of every 'B', then run single BFS from exit (n-1, m-1) verifying all 'G' reachable and no 'B' reachable.",
     "Google, Amazon, Meta, Uber, Rubrik", "Graphs, BFS, Greedy, Matrix", "Medium"),

    (495, "1324F. Maximum White Subtree (Rerooting Tree DP)", "Codeforces",
     "Given a tree of n vertices where each vertex is colored white (1) or black (0). For EVERY vertex v (1..n), find the maximum value of (count_white - count_black) over all connected subtrees of the tree that contain vertex v.\n\nConstraints:\n• 2 <= n <= 2 * 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 9, colors = [0,1,1,1,0,0,0,0,1], tree edges\nOutput: [2, 2, 2, 2, 2, 1, 1, 0, 2]\nExplanation: Two-pass rerooting DP: dp_down[u] = val[u] + sum(max(0, dp_down[child])), then propagate parent contribution down.\n\nExample 2:\nInput: n = 4, colors = [0, 0, 1, 0], star centered at 1\nOutput: [0, -1, 1, -1]\nExplanation: Vertex 3 (white) alone gives +1.",
     "Google, Meta, Citadel, CodeNation, Sprinklr", "Trees, Rerooting Tree DP", "Hard"),

    (496, "1176E. Cover it! (Bipartite Coloring on Spanning Tree)", "Codeforces",
     "Given a connected undirected graph with n vertices and m edges, choose AT MOST floor(n / 2) vertices such that every unchosen vertex has at least one chosen neighbor.\n\nConstraints:\n• 2 <= n <= 2 * 10^5\n• n - 1 <= m <= 2 * 10^5\nExpected Complexity: Time O(n + m), Space O(n + m)",
     "Example 1:\nInput: n = 4, edges = [(1,2),(1,3),(1,4),(2,3),(2,4),(3,4)]\nOutput: [1] (or [2])\nExplanation: Run BFS from node 1 to assign even/odd depth levels; pick the smaller parity set (guaranteed <= n/2).\n\nExample 2:\nInput: Path 1-2-3-4-5-6\nOutput: [1, 3, 5] (size 3 <= 6/2)\nExplanation: Every even node has an adjacent odd node in the BFS tree.",
     "Google, Meta, Amazon, Directi, Rubrik", "Graphs, BFS, Constructive, Bipartite", "Medium"),

    (497, "1213G. Path Queries (Offline DSU + Edge Sorting)", "Codeforces",
     "Given a weighted tree with n vertices and m queries q[i]. For each query q, count the number of pairs of vertices (u, v) (u < v) such that the maximum edge weight on the unique path between u and v is at most q.\n\nConstraints:\n• 1 <= n, m <= 2 * 10^5\n• 1 <= w, q <= 2 * 10^5\nExpected Complexity: Time O((n + m) log n), Space O(n + m)",
     "Example 1:\nInput: n = 7, edges with weights 1..4, queries = [1, 2, 3, 4]\nOutput: [1, 3, 15, 21]\nExplanation: Sort edges and queries ascending; merge edge components in DSU adding size[a] * size[b] to running pair count.\n\nExample 2:\nInput: n = 1, queries = [5]\nOutput: [0]\nExplanation: No pairs exist in a 1-node tree.",
     "Google, Meta, Citadel, Sprinklr, Uber", "Trees, Disjoint Set Union, Offline Queries", "Hard"),

    (498, "475D. CGCDSSQ (Subarray GCD Frequency)", "Codeforces",
     "Given an array a of n positive integers and q queries x[i], count how many contiguous subarrays (l, r) have gcd(a[l], a[l+1], ..., a[r]) == x[i].\n\nConstraints:\n• 1 <= n <= 10^5, 1 <= q <= 3 * 10^5\n• 1 <= a[i], x[i] <= 10^9\nExpected Complexity: Time O(n log(max A) + q), Space O(n log(max A))",
     "Example 1:\nInput: a = [2, 6, 3], queries = [1, 2, 3, 4, 6]\nOutput: [1, 2, 2, 0, 1]\nExplanation: Key insight: fixing right endpoint r, GCD changes at most O(log(max A)) times; maintain map of GCDs ending at r.\n\nExample 2:\nInput: a = [4, 4, 4], query = 4\nOutput: 6\nExplanation: All 3*4/2 = 6 subarrays have GCD 4.",
     "Google, Citadel, DE Shaw, CodeNation, Rubrik", "Arrays, Number Theory, GCD, Sparse Table", "Hard"),

    (499, "1006E. Military Problem (Euler Tour / DFS Entry-Exit)", "Codeforces",
     "In a rooted tree of n officers (root 1), officer u sends a command to all subordinates in its subtree visited in sorted child-ID DFS preorder. Answer q queries (u, k): who is the kth officer in u's subtree preorder, or -1 if subtree size < k?\n\nConstraints:\n• 2 <= n, q <= 2 * 10^5\nExpected Complexity: Time O(n + q), Space O(n)",
     "Example 1:\nInput: n = 9, tree rooted at 1; queries (1, 6), (3, 1), (3, 5)\nOutput: Officer at tin[u] + k - 1 (or -1 if k > subtree_size[u])\nExplanation: Flatten tree via Euler Tour (entry time tin[u] and subtree size sz[u]) to answer every query in O(1).\n\nExample 2:\nInput: Single edge 1->2, query (2, 2)\nOutput: -1\nExplanation: Subtree of 2 has size 1 < 2.",
     "Google, Meta, Amazon, Directi, Media.net", "Trees, Euler Tour, DFS", "Medium"),

    (500, "519E. A and B and Lecture Rooms (LCA + Binary Lifting)", "Codeforces",
     "Given a tree of n vertices and m queries (x, y), find the number of vertices in the tree that are strictly equidistant from vertex x and vertex y.\n\nConstraints:\n• 1 <= n, m <= 10^5\nExpected Complexity: Time O((n + m) log n), Space O(n log n)",
     "Example 1:\nInput: n = 4, edges = [(1,2),(1,3),(2,4)], queries = [(2,3), (1,2)]\nOutput: [1, 0]\nExplanation: If dist(x,y) is odd -> 0; if x == y -> n; else lift deeper node to midpoint via binary lifting and subtract child subtree sizes.\n\nExample 2:\nInput: Query (x=2, y=2) on 4-node tree\nOutput: 4\nExplanation: Every node is equidistant from 2 and 2.",
     "Google, Meta, Citadel, Rubrik, Uber", "Trees, LCA, Binary Lifting", "Hard"),
]

with open("/tmp/batch_6.json", "w") as f:
    json.dump(batch_6, f)
print(f"Saved batch_6 with {len(batch_6)} problems.")
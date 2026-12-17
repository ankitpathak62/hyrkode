import json

batch_4 = [
    (231, "102. Binary Tree Level Order Traversal", "LeetCode",
     "Given the root of a binary tree, return the level order traversal of its nodes' values (i.e., from left to right, level by level).\n\nConstraints:\n• 0 <= number of nodes <= 2000\n• -1000 <= Node.val <= 1000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [3, 9, 20, null, null, 15, 7]\nOutput: [[3], [9, 20], [15, 7]]\nExplanation: BFS queue processes nodes level by level.\n\nExample 2:\nInput: root = [1]\nOutput: [[1]]\nExplanation: Single root node.",
     "Amazon, Meta, Microsoft, Google, LinkedIn, Bloomberg", "Binary Tree, BFS", "Medium"),

    (232, "104. Maximum Depth of Binary Tree", "LeetCode",
     "Given the root of a binary tree, return its maximum depth — the number of nodes along the longest path from the root node down to the farthest leaf node.\n\nConstraints:\n• 0 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [3, 9, 20, null, null, 15, 7]\nOutput: 3\nExplanation: Longest path 3 -> 20 -> 15 has 3 nodes.\n\nExample 2:\nInput: root = [1, null, 2]\nOutput: 2\nExplanation: Depth is 2.",
     "Amazon, Microsoft, Google, LinkedIn, Apple, TCS", "Binary Tree, DFS, Recursion", "Easy"),

    (233, "543. Diameter of Binary Tree", "LeetCode",
     "Given the root of a binary tree, return the length of the diameter of the tree — the length (number of edges) of the longest path between any two nodes in the tree. This path may or may not pass through the root.\n\nConstraints:\n• 1 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [1, 2, 3, 4, 5]\nOutput: 3\nExplanation: Path [4, 2, 1, 3] or [5, 2, 1, 3] has 3 edges.\n\nExample 2:\nInput: root = [1, 2]\nOutput: 1\nExplanation: Single edge between 1 and 2.",
     "Meta, Amazon, Google, Microsoft, Apple, Bloomberg, Adobe", "Binary Tree, DFS", "Easy"),

    (234, "110. Balanced Binary Tree", "LeetCode",
     "Given a binary tree, determine if it is height-balanced (for every node, the depths of its left and right subtrees differ by at most 1).\n\nConstraints:\n• 0 <= number of nodes <= 5000\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [3, 9, 20, null, null, 15, 7]\nOutput: true\nExplanation: All subtree height differences are <= 1.\n\nExample 2:\nInput: root = [1, 2, 2, 3, 3, null, null, 4, 4]\nOutput: false\nExplanation: Left subtree height 3 vs right height 1.",
     "Amazon, Google, Meta, Microsoft, Spotify", "Binary Tree, DFS", "Easy"),

    (235, "124. Binary Tree Maximum Path Sum", "LeetCode",
     "A path in a binary tree is a sequence of nodes where each pair of adjacent nodes has an edge connecting them, visiting any node at most once. The path sum is the sum of node values along the path. Return the maximum path sum of any non-empty path.\n\nConstraints:\n• 1 <= number of nodes <= 3 * 10^4\n• -1000 <= Node.val <= 1000\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [1, 2, 3]\nOutput: 6\nExplanation: Optimal path is 2 -> 1 -> 3 = 6.\n\nExample 2:\nInput: root = [-10, 9, 20, null, null, 15, 7]\nOutput: 42\nExplanation: Optimal path is 15 -> 20 -> 7 = 42.",
     "Meta, Amazon, Google, Microsoft, DoorDash, ByteDance, Uber", "Binary Tree, DFS, Tree DP", "Hard"),

    (236, "236. Lowest Common Ancestor of a Binary Tree", "LeetCode",
     "Given a binary tree, find the lowest common ancestor (LCA) of two given nodes p and q in the tree. A node can be a descendant of itself.\n\nConstraints:\n• 2 <= number of nodes <= 10^5\n• All Node.val are unique\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1\nOutput: 3\nExplanation: LCA of nodes 5 and 1 is root 3.\n\nExample 2:\nInput: root = same, p = 5, q = 4\nOutput: 5\nExplanation: 4 is a descendant of 5, so LCA is 5.",
     "Meta, Amazon, Google, Microsoft, LinkedIn, Apple, Adobe", "Binary Tree, DFS, Recursion", "Medium"),

    (237, "105. Construct Binary Tree from Preorder and Inorder Traversal", "LeetCode",
     "Given two integer arrays preorder and inorder where preorder is the preorder traversal and inorder is the inorder traversal of the same binary tree (unique values), construct and return the binary tree.\n\nConstraints:\n• 1 <= preorder.length <= 3000\nExpected Complexity: Time O(n) with Hash Map, Space O(n)",
     "Example 1:\nInput: preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]\nOutput: [3, 9, 20, null, null, 15, 7]\nExplanation: Root 3 splits inorder into left [9] and right [15, 20, 7].\n\nExample 2:\nInput: preorder = [-1], inorder = [-1]\nOutput: [-1]\nExplanation: Single node tree.",
     "Amazon, Microsoft, Google, Meta, Bloomberg, Adobe", "Binary Tree, Divide & Conquer, Hash Map", "Medium"),

    (238, "106. Construct Binary Tree from Inorder and Postorder Traversal", "LeetCode",
     "Given two integer arrays inorder and postorder of a binary tree with unique values, construct and return the binary tree.\n\nConstraints:\n• 1 <= inorder.length <= 3000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: inorder = [9, 3, 15, 20, 7], postorder = [9, 15, 7, 20, 3]\nOutput: [3, 9, 20, null, null, 15, 7]\nExplanation: Last element of postorder is root (3); build right subtree before left.\n\nExample 2:\nInput: inorder = [-1], postorder = [-1]\nOutput: [-1]\nExplanation: Single node.",
     "Microsoft, Amazon, Google, Meta", "Binary Tree, Divide & Conquer, Hash Map", "Medium"),

    (239, "297. Serialize and Deserialize Binary Tree", "LeetCode",
     "Design an algorithm to serialize a binary tree into a string and deserialize that string back into the exact original tree structure.\n\nConstraints:\n• 0 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [1, 2, 3, null, null, 4, 5]\nOutput: Reconstructed tree [1, 2, 3, null, null, 4, 5]\nExplanation: Preorder or BFS encoding with null markers '#' uniquely defines the tree.\n\nExample 2:\nInput: root = []\nOutput: []\nExplanation: Empty tree serializes and deserializes to null.",
     "Meta, Amazon, Google, Microsoft, LinkedIn, Uber, Bloomberg", "Binary Tree, BFS, DFS, Design", "Hard"),

    (240, "199. Binary Tree Right Side View", "LeetCode",
     "Given the root of a binary tree, imagine yourself standing on the right side of it; return the values of the nodes you can see ordered from top to bottom.\n\nConstraints:\n• 0 <= number of nodes <= 100\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [1, 2, 3, null, 5, null, 4]\nOutput: [1, 3, 4]\nExplanation: Rightmost node at each level is 1, 3, 4.\n\nExample 2:\nInput: root = [1, null, 3]\nOutput: [1, 3]\nExplanation: Visible nodes are 1 and 3.",
     "Meta, Amazon, Google, Microsoft, Bloomberg, Adobe", "Binary Tree, BFS, DFS", "Medium"),

    (241, "103. Binary Tree Zigzag Level Order Traversal", "LeetCode",
     "Given the root of a binary tree, return the zigzag level order traversal of its nodes' values (left to right on level 0, right to left on level 1, alternating each level).\n\nConstraints:\n• 0 <= number of nodes <= 2000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [3, 9, 20, null, null, 15, 7]\nOutput: [[3], [20, 9], [15, 7]]\nExplanation: Level 1 reversed to [20, 9].\n\nExample 2:\nInput: root = [1]\nOutput: [[1]]\nExplanation: Single level.",
     "Amazon, Microsoft, Meta, Google, Bloomberg, Flipkart", "Binary Tree, BFS, Deque", "Medium"),

    (242, "987. Vertical Order Traversal of a Binary Tree", "LeetCode",
     "Given the root of a binary tree at (0, 0), left child is at (row+1, col-1) and right child is at (row+1, col+1). Return the vertical order traversal from leftmost column to rightmost column. Nodes at the same (row, col) are sorted by value.\n\nConstraints:\n• 1 <= number of nodes <= 1000\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: root = [3, 9, 20, null, null, 15, 7]\nOutput: [[9], [3, 15], [20], [7]]\nExplanation: Columns -1, 0, 1, 2 contain [9], [3,15], [20], [7].\n\nExample 2:\nInput: root = [1, 2, 3, 4, 5, 6, 7]\nOutput: [[4], [2], [1, 5, 6], [3], [7]]\nExplanation: Nodes 5 and 6 share (2, 0), sorted ascending.",
     "Meta, Google, Amazon, Microsoft, Bloomberg, Uber", "Binary Tree, BFS, Sorting, Hash Map", "Hard"),

    (243, "863. All Nodes Distance K in Binary Tree", "LeetCode",
     "Given the root of a binary tree, a target node, and an integer k, return an array of the values of all nodes that have a distance k from the target node.\n\nConstraints:\n• 1 <= number of nodes <= 500\n• 0 <= k <= 1000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [3,5,1,6,2,0,8,null,null,7,4], target = 5, k = 2\nOutput: [7, 4, 1]\nExplanation: Build parent pointers and run BFS outward from target to depth k.\n\nExample 2:\nInput: root = [1], target = 1, k = 3\nOutput: []\nExplanation: No node at distance 3.",
     "Amazon, Meta, Google, Microsoft, Uber, Flipkart", "Binary Tree, BFS, Graph Conversion", "Medium"),

    (244, "114. Flatten Binary Tree to Linked List", "LeetCode",
     "Given the root of a binary tree, flatten the tree into a linked list in-place in preorder traversal order using the right child pointer (left child pointer always null).\n\nConstraints:\n• 0 <= number of nodes <= 2000\nExpected Complexity: Time O(n), Space O(1) via Morris traversal",
     "Example 1:\nInput: root = [1, 2, 5, 3, 4, null, 6]\nOutput: [1, null, 2, null, 3, null, 4, null, 5, null, 6]\nExplanation: Flattened in preorder 1->2->3->4->5->6.\n\nExample 2:\nInput: root = []\nOutput: []\nExplanation: Empty tree remains empty.",
     "Meta, Microsoft, Amazon, Google, Bloomberg", "Binary Tree, Morris Traversal, Linked List", "Medium"),

    (245, "662. Maximum Width of Binary Tree", "LeetCode",
     "Given the root of a binary tree, return the maximum width among all levels. The width of one level is the length between the leftmost and rightmost non-null nodes, including null nodes in between as in a complete binary tree.\n\nConstraints:\n• 1 <= number of nodes <= 3000\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: root = [1, 3, 2, 5, 3, null, 9]\nOutput: 4\nExplanation: Bottom level [5, 3, null, 9] has width 4.\n\nExample 2:\nInput: root = [1, 3, 2, 5, null, null, 9, 6, null, 7]\nOutput: 7\nExplanation: Use normalized 0-based heap indexing per level to prevent overflow.",
     "Amazon, Google, Meta, Microsoft, Flipkart", "Binary Tree, BFS", "Medium"),

    (246, "222. Count Complete Tree Nodes", "LeetCode",
     "Given the root of a complete binary tree, return the number of nodes in the tree in strictly less than O(n) time complexity.\n\nConstraints:\n• 0 <= number of nodes <= 5 * 10^4\nExpected Complexity: Time O((log n)^2), Space O(log n)",
     "Example 1:\nInput: root = [1, 2, 3, 4, 5, 6]\nOutput: 6\nExplanation: If left height == right height, subtree is perfect (2^h - 1 nodes).\n\nExample 2:\nInput: root = []\nOutput: 0\nExplanation: Empty tree has 0 nodes.",
     "Google, Amazon, Microsoft, Meta", "Binary Tree, Binary Search", "Easy"),

    (247, "101. Symmetric Tree", "LeetCode",
     "Given the root of a binary tree, check whether it is a mirror of itself (i.e., symmetric around its center).\n\nConstraints:\n• 1 <= number of nodes <= 1000\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [1, 2, 2, 3, 4, 4, 3]\nOutput: true\nExplanation: Left and right subtrees are mirror images.\n\nExample 2:\nInput: root = [1, 2, 2, null, 3, null, 3]\nOutput: false\nExplanation: Right children both have 3 instead of mirroring.",
     "Amazon, Microsoft, Google, Meta, LinkedIn, Apple", "Binary Tree, Recursion, BFS", "Easy"),

    (248, "226. Invert Binary Tree", "LeetCode",
     "Given the root of a binary tree, invert the tree (swap left and right children of every node), and return its root.\n\nConstraints:\n• 0 <= number of nodes <= 100\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [4, 2, 7, 1, 3, 6, 9]\nOutput: [4, 7, 2, 9, 6, 3, 1]\nExplanation: Every subtree is mirrored horizontally.\n\nExample 2:\nInput: root = [2, 1, 3]\nOutput: [2, 3, 1]\nExplanation: Children 1 and 3 swapped.",
     "Google, Amazon, Meta, Microsoft, Apple, Homebrew", "Binary Tree, DFS, BFS", "Easy"),

    (249, "572. Subtree of Another Tree", "LeetCode",
     "Given the roots of two binary trees root and subRoot, return true if there is a subtree of root with the same structure and node values of subRoot and false otherwise.\n\nConstraints:\n• 1 <= nodes in root <= 2000, 1 <= nodes in subRoot <= 1000\nExpected Complexity: Time O(n + m) via Merkle hash/KMP or O(n * m) DFS, Space O(n + m)",
     "Example 1:\nInput: root = [3, 4, 5, 1, 2], subRoot = [4, 1, 2]\nOutput: true\nExplanation: Subtree rooted at 4 matches subRoot exactly.\n\nExample 2:\nInput: root = [3, 4, 5, 1, 2, null, null, null, null, 0], subRoot = [4, 1, 2]\nOutput: false\nExplanation: Node 2 has extra child 0.",
     "Amazon, Meta, Google, Microsoft, eBay", "Binary Tree, DFS, Tree Hashing", "Easy"),

    (250, "968. Binary Tree Cameras", "LeetCode",
     "You are given the root of a binary tree. We install cameras on tree nodes where each camera can monitor its parent, itself, and its immediate children. Return the minimum number of cameras needed to monitor all nodes of the tree.\n\nConstraints:\n• 1 <= number of nodes <= 1000\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [0, 0, null, 0, 0]\nOutput: 1\nExplanation: One camera at the parent of the two leaves covers all 4 nodes.\n\nExample 2:\nInput: root = [0, 0, null, 0, null, 0, null, null, 0]\nOutput: 2\nExplanation: Bottom-up greedy postorder DFS places cameras at parents of uncovered nodes.",
     "Google, Meta, Amazon, Uber, PhonePe", "Binary Tree, Greedy, Tree DP", "Hard"),

    (251, "98. Validate Binary Search Tree", "LeetCode",
     "Given the root of a binary tree, determine if it is a valid binary search tree (BST): all nodes in left subtree are strictly less than node, all nodes in right subtree are strictly greater, and both subtrees are valid BSTs.\n\nConstraints:\n• 1 <= number of nodes <= 10^4\n• -2^31 <= Node.val <= 2^31 - 1\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [2, 1, 3]\nOutput: true\nExplanation: 1 < 2 < 3.\n\nExample 2:\nInput: root = [5, 1, 4, null, null, 3, 6]\nOutput: false\nExplanation: Right child 4 is smaller than root 5.",
     "Amazon, Meta, Google, Microsoft, Bloomberg, Adobe", "BST, DFS, Inorder Traversal", "Medium"),

    (252, "230. Kth Smallest Element in a BST", "LeetCode",
     "Given the root of a binary search tree and an integer k, return the kth smallest value (1-indexed) of all the values of the nodes in the tree.\n\nConstraints:\n• 1 <= k <= n <= 10^4\nExpected Complexity: Time O(h + k), Space O(h)",
     "Example 1:\nInput: root = [3, 1, 4, null, 2], k = 1\nOutput: 1\nExplanation: Inorder traversal [1, 2, 3, 4] has 1st element 1.\n\nExample 2:\nInput: root = [5, 3, 6, 2, 4, null, null, 1], k = 3\nOutput: 3\nExplanation: 3rd element in sorted order is 3.",
     "Amazon, Google, Meta, Microsoft, Uber, Oracle", "BST, Inorder Traversal", "Medium"),

    (253, "235. Lowest Common Ancestor of a Binary Search Tree", "LeetCode",
     "Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes p and q in the BST.\n\nConstraints:\n• 2 <= number of nodes <= 10^5\nExpected Complexity: Time O(h), Space O(1) iterative",
     "Example 1:\nInput: root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8\nOutput: 6\nExplanation: p < 6 < q, so split happens at root 6.\n\nExample 2:\nInput: root = same, p = 2, q = 4\nOutput: 2\nExplanation: Both <= 6, move left to 2 which equals p.",
     "Meta, Amazon, Google, Microsoft, LinkedIn", "BST, Binary Search", "Medium"),

    (254, "450. Delete Node in a BST", "LeetCode",
     "Given a root node reference of a BST and a key, delete the node with the given key in the BST and return the root node reference (possibly updated) while preserving BST properties.\n\nConstraints:\n• 0 <= number of nodes <= 10^4\nExpected Complexity: Time O(h), Space O(h)",
     "Example 1:\nInput: root = [5, 3, 6, 2, 4, null, 7], key = 3\nOutput: [5, 4, 6, 2, null, null, 7]\nExplanation: Replace node 3 with its inorder successor 4 (or predecessor 2).\n\nExample 2:\nInput: root = [5, 3, 6, 2, 4, null, 7], key = 0\nOutput: [5, 3, 6, 2, 4, null, 7]\nExplanation: Key 0 not found; tree unchanged.",
     "Amazon, Microsoft, Google, Meta, Oracle", "BST, Recursion", "Medium"),

    (255, "173. Binary Search Tree Iterator", "LeetCode",
     "Implement the BSTIterator class representing an iterator over the in-order traversal of a BST with next() and hasNext() running in average O(1) time and O(h) memory.\n\nConstraints:\n• 1 <= number of nodes <= 10^5\nExpected Complexity: Time O(1) amortized, Space O(h)",
     "Example 1:\nInput: root = [7, 3, 15, null, null, 9, 20]; next(), next(), hasNext(), next()\nOutput: 3, 7, true, 9\nExplanation: Controlled iterative stack pushes left spine on demand.\n\nExample 2:\nInput: Single node [5]; next(), hasNext()\nOutput: 5, false\nExplanation: No more nodes remain.",
     "Meta, Google, Amazon, Microsoft, LinkedIn, Uber", "BST, Stack, Design", "Medium"),

    (256, "99. Recover Binary Search Tree", "LeetCode",
     "You are given the root of a binary search tree where the values of exactly two nodes of the tree were swapped by mistake. Recover the tree without changing its structure, using O(1) extra space (Morris Inorder Traversal).\n\nConstraints:\n• 2 <= number of nodes <= 1000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: root = [1, 3, null, null, 2]\nOutput: [3, 1, null, null, 2]\nExplanation: Inorder [3, 2, 1] has inversions at (3,2) and (2,1) -> swap 3 and 1.\n\nExample 2:\nInput: root = [3, 1, 4, null, null, 2]\nOutput: [2, 1, 4, null, null, 3]\nExplanation: Swap 2 and 3 to restore valid BST.",
     "Amazon, Microsoft, Google, Meta, Adobe", "BST, Morris Traversal", "Medium"),

    (257, "1008. Construct Binary Search Tree from Preorder Traversal", "LeetCode",
     "Given an array of integers preorder, which represents the preorder traversal of a BST, construct the tree and return its root in O(n) time.\n\nConstraints:\n• 1 <= preorder.length <= 100\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: preorder = [8, 5, 1, 7, 10, 12]\nOutput: [8, 5, 10, 1, 7, null, 12]\nExplanation: Pass upper bound parameter recursively to place each value in O(1).\n\nExample 2:\nInput: preorder = [1, 3]\nOutput: [1, null, 3]\nExplanation: 3 > 1 goes to right child.",
     "Amazon, Microsoft, Google, Flipkart", "BST, Recursion, Stack", "Medium"),

    (258, "653. Two Sum IV - Input is a BST", "LeetCode",
     "Given the root of a binary search tree and an integer k, return true if there exist two elements in the BST such that their sum is equal to k, or false otherwise.\n\nConstraints:\n• 1 <= number of nodes <= 10^4\nExpected Complexity: Time O(n), Space O(h) using two BST iterators",
     "Example 1:\nInput: root = [5, 3, 6, 2, 4, null, 7], k = 9\nOutput: true\nExplanation: 2 + 7 = 9 or 3 + 6 = 9.\n\nExample 2:\nInput: root = [5, 3, 6, 2, 4, null, 7], k = 28\nOutput: false\nExplanation: Max possible pair sum is 6 + 7 = 13.",
     "Amazon, Meta, Google, Microsoft, Samsung", "BST, Two Pointers, Hash Set", "Easy"),

    (259, "1373. Maximum Sum BST in Binary Tree", "LeetCode",
     "Given a binary tree root, return the maximum sum of all keys of any sub-tree which is also a Binary Search Tree (BST).\n\nConstraints:\n• 1 <= number of nodes <= 4 * 10^4\n• -4 * 10^4 <= Node.val <= 4 * 10^4\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [1,4,3,2,4,2,5,null,null,null,null,null,null,4,6]\nOutput: 20\nExplanation: Right subtree rooted at 3 ([3,2,5,null,null,4,6]) is a valid BST with sum 20.\n\nExample 2:\nInput: root = [-4, -2, -5]\nOutput: 0\nExplanation: All values negative; empty BST has sum 0.",
     "Amazon, Google, Meta, Microsoft, Directi", "BST, Postorder DFS, Tree DP", "Hard"),

    (260, "Top View & Bottom View of Binary Tree", "GFG",
     "Given a binary tree, print its Top View (first node encountered in each vertical horizontal distance from root) and Bottom View (last/bottommost node in each horizontal distance) ordered from leftmost to rightmost.\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N log N) or O(N), Space O(N)",
     "Example 1:\nInput: root = [1, 2, 3, 4, 5, 6, 7]\nOutput: Top View: [4, 2, 1, 3, 7]; Bottom View: [4, 2, 6, 3, 7]\nExplanation: BFS tracks (node, horizontal_distance) overwriting for bottom view and keeping first for top view.\n\nExample 2:\nInput: root = [10, 20, 30, 40, 60]\nOutput: Top View: [40, 20, 10, 30]; Bottom View: [40, 20, 60, 30]\nExplanation: Node 60 has HD 0 and sits below root 10.",
     "Amazon, Microsoft, Flipkart, Paytm, Walmart, Ola", "Binary Tree, BFS, Hash Map", "Medium"),

    (261, "Boundary Traversal of Binary Tree", "GFG",
     "Given a Binary Tree, find its Boundary Traversal in anti-clockwise direction starting from the root: Root -> Left Boundary (excluding leaves) -> All Leaf Nodes (left to right) -> Right Boundary in reverse (excluding leaves).\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N), Space O(H)",
     "Example 1:\nInput: root = [1, 2, 3, 4, 5, 6, 7, null, null, 8, 9]\nOutput: [1, 2, 4, 8, 9, 6, 7, 3]\nExplanation: Root 1, left boundary [2], leaves [4, 8, 9, 6, 7], reversed right boundary [3].\n\nExample 2:\nInput: root = [1, null, 2, null, 3, null, 4]\nOutput: [1, 4, 3, 2]\nExplanation: Right-skewed tree with leaf 4.",
     "Amazon, Microsoft, Flipkart, Morgan Stanley, PayU, OYO", "Binary Tree, DFS", "Medium"),

    (262, "Burning Tree (Minimum Time to Burn Binary Tree)", "GFG",
     "Given a binary tree and a target node where fire starts at t = 0. In 1 second, fire spreads from a burning node to its parent, left child, and right child. Find the minimum time required to burn the complete binary tree.\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N), Space O(N)",
     "Example 1:\nInput: root = [1, 2, 3, 4, 5, null, 6, null, null, 7, 8, null, 9, null, null, null, null, null, 10], target = 8\nOutput: 7\nExplanation: Map parents and run BFS from target 8; farthest node 10 burns at t = 7.\n\nExample 2:\nInput: root = [1, 2, 3, 4, 5, null, 7], target = 2\nOutput: 3\nExplanation: Fire reaches 7 via 2->1->3->7 in 3 seconds.",
     "Amazon, Microsoft, Google, Flipkart, Adobe", "Binary Tree, BFS, Hash Map", "Hard"),

    (263, "Convert Binary Tree to Doubly Linked List (DLL)", "GFG",
     "Given a Binary Tree, convert it in-place to a Doubly Linked List (DLL) where left and right pointers act as prev and next pointers respectively, maintaining the exact Inorder traversal sequence.\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N), Space O(H)",
     "Example 1:\nInput: root = [10, 12, 15, 25, 30, 36]\nOutput: 25 <-> 12 <-> 30 <-> 10 <-> 36 <-> 15\nExplanation: Inorder traversal links each visited node to prev pointer.\n\nExample 2:\nInput: root = [1, 3, 2]\nOutput: 3 <-> 1 <-> 2\nExplanation: Head is 3.",
     "Amazon, Microsoft, Flipkart, Morgan Stanley, Goldman Sachs, Snapdeal", "Binary Tree, Linked List, Inorder DFS", "Hard"),

    (264, "Largest BST Subtree in a Binary Tree", "GFG",
     "Given a binary tree, find the size (number of nodes) of the largest subtree which is also a valid Binary Search Tree (BST).\n\nConstraints:\n• 1 <= N <= 10^5\nExpected Complexity: Time O(N), Space O(H)",
     "Example 1:\nInput: root = [1, 4, 4, 6, 8]\nOutput: 1\nExplanation: No multi-node subtree satisfies BST ordering; each leaf is size 1.\n\nExample 2:\nInput: root = [6, 6, 3, null, 2, 9, 3, null, 8, 8, 2]\nOutput: 2\nExplanation: Bottom-up returns (isBST, size, minVal, maxVal).",
     "Amazon, Microsoft, Samsung, Flipkart, D-E-Shaw", "BST, Binary Tree, Postorder DFS", "Medium"),

    (265, "208. Implement Trie (Prefix Tree)", "LeetCode",
     "Implement a Trie class with insert(word), search(word) returning true if exact word exists, and startsWith(prefix) returning true if any inserted word begins with prefix.\n\nConstraints:\n• 1 <= word.length, prefix.length <= 2000\n• Up to 3 * 10^4 calls\nExpected Complexity: Time O(L) per op, Space O(total chars)",
     "Example 1:\nInput: insert(\"apple\"), search(\"apple\"), search(\"app\"), startsWith(\"app\"), insert(\"app\"), search(\"app\")\nOutput: true, false, true, true\nExplanation: Each node has 26 child pointers and an isEnd flag.\n\nExample 2:\nInput: insert(\"bat\"), startsWith(\"ba\"), search(\"ba\")\nOutput: true, false\nExplanation: Prefix exists, exact word does not.",
     "Google, Amazon, Meta, Microsoft, Uber, Twitter, Apple", "Trie, Strings, Design", "Medium"),

    (266, "211. Design Add and Search Words Data Structure", "LeetCode",
     "Design a data structure supporting addWord(word) and search(word) where word may contain dots '.' that can match any single lowercase letter.\n\nConstraints:\n• 1 <= word.length <= 25\n• Up to 10^4 calls\nExpected Complexity: Time O(L) add, O(26^dots * L) search, Space O(total chars)",
     "Example 1:\nInput: addWord(\"bad\"), addWord(\"dad\"), addWord(\"mad\"), search(\"pad\"), search(\"bad\"), search(\".ad\"), search(\"b..\")\nOutput: false, true, true, true\nExplanation: DFS branches across all active children whenever '.' is encountered.\n\nExample 2:\nInput: addWord(\"a\"), search(\".\"), search(\"aa\")\nOutput: true, false\nExplanation: Dot matches length 1 only.",
     "Meta, Amazon, Google, Microsoft, DoorDash", "Trie, DFS, Backtracking", "Medium"),

    (267, "212. Word Search II", "LeetCode",
     "Given an m x n board of characters and a list of strings words, return all words from the list that can be formed on the board by sequentially adjacent cells without reusing a cell within the same word.\n\nConstraints:\n• 1 <= m, n <= 12\n• 1 <= words.length <= 3 * 10^4\nExpected Complexity: Time O(m * n * 3^L), Space O(total chars in Trie)",
     "Example 1:\nInput: board = [[\"o\",\"a\",\"a\",\"n\"],[\"e\",\"t\",\"a\",\"e\"],[\"i\",\"h\",\"k\",\"r\"],[\"i\",\"f\",\"l\",\"v\"]], words = [\"oath\",\"pea\",\"eat\",\"rain\"]\nOutput: [\"eat\", \"oath\"]\nExplanation: Insert words into a Trie and prune dead branches during board DFS.\n\nExample 2:\nInput: board = [[\"a\",\"b\"],[\"c\",\"d\"]], words = [\"abcb\"]\nOutput: []\nExplanation: Cannot reuse cell 'b'.",
     "Amazon, Google, Meta, Microsoft, Uber, Airbnb, Cisco", "Trie, Backtracking, DFS, Matrix", "Hard"),

    (268, "421. Maximum XOR of Two Numbers in an Array", "LeetCode",
     "Given an integer array nums, return the maximum result of nums[i] XOR nums[j], where 0 <= i <= j < n, in O(n * 32) time.\n\nConstraints:\n• 1 <= nums.length <= 2 * 10^5\n• 0 <= nums[i] <= 2^31 - 1\nExpected Complexity: Time O(32 * n), Space O(32 * n)",
     "Example 1:\nInput: nums = [3, 10, 5, 25, 2, 8]\nOutput: 28\nExplanation: 5 XOR 25 = 28; Binary Trie greedily chooses opposite bit from MSB to LSB.\n\nExample 2:\nInput: nums = [14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]\nOutput: 127\nExplanation: Optimal pair yields 127.",
     "Google, Amazon, Microsoft, Meta, Directi", "Trie, Bit Manipulation", "Medium"),

    (269, "1707. Maximum XOR With an Element From Array (Offline Queries)", "LeetCode",
     "Given non-negative array nums and queries[i] = [xi, mi], find the maximum value of xi XOR nums[j] for any nums[j] <= mi, or -1 if all elements exceed mi.\n\nConstraints:\n• 1 <= nums.length, queries.length <= 10^5\nExpected Complexity: Time O((n + q) log n + 32*(n + q)), Space O(32 * n)",
     "Example 1:\nInput: nums = [0, 1, 2, 3, 4], queries = [[3, 1], [1, 3], [5, 6]]\nOutput: [3, 3, 7]\nExplanation: Sort nums and queries by mi; insert nums <= mi incrementally into Binary Trie.\n\nExample 2:\nInput: nums = [5, 2, 4, 6, 6, 3], queries = [[12, 4], [8, 1], [6, 3]]\nOutput: [15, -1, 5]\nExplanation: Query [8, 1] has no element <= 1, returning -1.",
     "Google, Amazon, Rubrik, Sprinklr", "Trie, Bit Manipulation, Offline Sorting", "Hard"),

    (270, "200. Number of Islands", "LeetCode",
     "Given an m x n 2D binary grid representing a map of '1's (land) and '0's (water), return the number of islands (connected horizontally or vertically).\n\nConstraints:\n• 1 <= m, n <= 300\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: grid = [[\"1\",\"1\",\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"0\",\"0\"]]\nOutput: 1\nExplanation: All '1' cells belong to a single connected island.\n\nExample 2:\nInput: grid = [[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"1\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"1\",\"1\"]]\nOutput: 3\nExplanation: Three disconnected land regions.",
     "Amazon, Meta, Google, Microsoft, Bloomberg, Uber, Apple", "Graphs, DFS, BFS, Union-Find", "Medium"),

    (271, "994. Rotting Oranges", "LeetCode",
     "In an m x n grid, 0 is empty, 1 is a fresh orange, and 2 is a rotten orange. Every minute, any fresh orange 4-directionally adjacent to a rotten orange becomes rotten. Return the minimum minutes until no fresh orange remains, or -1 if impossible.\n\nConstraints:\n• 1 <= m, n <= 10\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: grid = [[2,1,1],[1,1,0],[0,1,1]]\nOutput: 4\nExplanation: Multi-source BFS spreads from all initial rotten cells simultaneously.\n\nExample 2:\nInput: grid = [[2,1,1],[0,1,1],[1,0,1]]\nOutput: -1\nExplanation: Bottom-left orange at (2,0) is isolated and never rots.",
     "Amazon, Microsoft, Google, Meta, Flipkart, Uber", "Graphs, Multi-Source BFS", "Medium"),

    (272, "207. Course Schedule (Cycle Detection in Directed Graph)", "LeetCode",
     "There are numCourses courses labeled 0 to numCourses-1 and prerequisites[i] = [ai, bi] indicating you must take bi before ai. Return true if you can finish all courses (i.e., the prerequisite graph is a DAG with no cycles).\n\nConstraints:\n• 1 <= numCourses <= 2000\n• 0 <= prerequisites.length <= 5000\nExpected Complexity: Time O(V + E), Space O(V + E)",
     "Example 1:\nInput: numCourses = 2, prerequisites = [[1, 0]]\nOutput: true\nExplanation: Take 0 then 1.\n\nExample 2:\nInput: numCourses = 2, prerequisites = [[1, 0], [0, 1]]\nOutput: false\nExplanation: Cycle 0 -> 1 -> 0 makes completion impossible.",
     "Amazon, Meta, Google, Microsoft, Uber, Apple, LinkedIn", "Graphs, Topological Sort, Kahn's BFS, DFS", "Medium"),

    (273, "210. Course Schedule II (Topological Order)", "LeetCode",
     "Given numCourses and prerequisites[i] = [ai, bi], return a valid ordering of courses you should take to finish all courses. If impossible due to a cycle, return an empty array.\n\nConstraints:\n• 1 <= numCourses <= 2000\nExpected Complexity: Time O(V + E), Space O(V + E)",
     "Example 1:\nInput: numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]\nOutput: [0, 1, 2, 3] (or [0, 2, 1, 3])\nExplanation: Kahn's algorithm processes zero-indegree courses first.\n\nExample 2:\nInput: numCourses = 2, prerequisites = [[1,0],[0,1]]\nOutput: []\nExplanation: Cycle detected.",
     "Amazon, Google, Meta, Microsoft, Uber, DoorDash", "Graphs, Topological Sort", "Medium"),

    (274, "127. Word Ladder", "LeetCode",
     "Given beginWord, endWord, and a dictionary wordList, return the number of words in the shortest transformation sequence from beginWord to endWord where only one letter changes at a time and every intermediate word exists in wordList. Return 0 if impossible.\n\nConstraints:\n• 1 <= beginWord.length <= 10\n• 1 <= wordList.length <= 5000\nExpected Complexity: Time O(N * L^2), Space O(N * L)",
     "Example 1:\nInput: beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]\nOutput: 5\nExplanation: \"hit\" -> \"hot\" -> \"dot\" -> \"dog\" -> \"cog\" (5 words).\n\nExample 2:\nInput: beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\"]\nOutput: 0\nExplanation: \"cog\" is not in wordList.",
     "Amazon, Meta, Google, Microsoft, LinkedIn, Uber, Snap", "Graphs, BFS, Bidirectional BFS", "Hard"),

    (275, "126. Word Ladder II (All Shortest Paths)", "LeetCode",
     "Given beginWord, endWord, and wordList, return ALL the shortest transformation sequences from beginWord to endWord (changing one letter per step using words in wordList).\n\nConstraints:\n• 1 <= wordList.length <= 500\nExpected Complexity: Time O(N * L^2 + paths), Space O(N * L)",
     "Example 1:\nInput: beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]\nOutput: [[\"hit\",\"hot\",\"dot\",\"dog\",\"cog\"], [\"hit\",\"hot\",\"lot\",\"log\",\"cog\"]]\nExplanation: BFS records shortest distance/parents; backtrack from endWord to beginWord.\n\nExample 2:\nInput: beginWord = \"hit\", endWord = \"cog\", wordList = [\"hot\"]\nOutput: []\nExplanation: No path exists.",
     "Amazon, Meta, Google, Uber, Microsoft", "Graphs, BFS, Backtracking", "Hard"),

    (276, "133. Clone Graph", "LeetCode",
     "Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph where each node contains val and list of neighbors.\n\nConstraints:\n• 0 <= number of nodes <= 100\nExpected Complexity: Time O(V + E), Space O(V)",
     "Example 1:\nInput: adjList = [[2,4],[1,3],[2,4],[1,3]]\nOutput: Deep copy with identical adjacency structure\nExplanation: Hash map maps original node pointer -> cloned node during DFS/BFS.\n\nExample 2:\nInput: adjList = [[]]\nOutput: [[]]\nExplanation: Single node with no neighbors.",
     "Meta, Amazon, Google, Microsoft, Bloomberg, Uber", "Graphs, DFS, BFS, Hash Map", "Medium"),

    (277, "785. Is Graph Bipartite?", "LeetCode",
     "Given an undirected graph as an adjacency list, return true if and only if it is bipartite — its vertices can be partitioned into two independent sets A and B such that every edge connects a node in A to a node in B.\n\nConstraints:\n• 1 <= n <= 100\nExpected Complexity: Time O(V + E), Space O(V)",
     "Example 1:\nInput: graph = [[1,2,3],[0,2],[0,1,3],[0,2]]\nOutput: false\nExplanation: Odd cycle (0-1-2) prevents 2-coloring.\n\nExample 2:\nInput: graph = [[1,3],[0,2],[1,3],[0,2]]\nOutput: true\nExplanation: Sets {0, 2} and {1, 3} have no internal edges.",
     "Meta, Google, Amazon, Microsoft, Samsung", "Graphs, BFS, DFS, 2-Coloring", "Medium"),

    (278, "743. Network Delay Time (Dijkstra's Algorithm)", "LeetCode",
     "You are given a network of n nodes (1 to n) and directed weighted edges times[i] = (ui, vi, wi). Send a signal from node k. Return the minimum time it takes for all n nodes to receive the signal, or -1 if impossible.\n\nConstraints:\n• 1 <= k <= n <= 100\n• 1 <= times.length <= 6000\nExpected Complexity: Time O(E log V), Space O(V + E)",
     "Example 1:\nInput: times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2\nOutput: 2\nExplanation: Distances from 2: node 1->1, node 3->1, node 4->2; max = 2.\n\nExample 2:\nInput: times = [[1,2,1]], n = 2, k = 2\nOutput: -1\nExplanation: Node 1 is unreachable from 2.",
     "Google, Amazon, Meta, Microsoft, Uber, Cisco", "Graphs, Dijkstra, Shortest Path, Heap", "Medium"),

    (279, "787. Cheapest Flights Within K Stops", "LeetCode",
     "There are n cities connected by flights[i] = [from, to, price]. Return the cheapest price from src to dst with at most k stops, or -1 if no such route exists.\n\nConstraints:\n• 1 <= n <= 100\n• 0 <= k < n\nExpected Complexity: Time O(k * E) Bellman-Ford / Modified BFS, Space O(V + E)",
     "Example 1:\nInput: n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1\nOutput: 700\nExplanation: Path 0 -> 1 -> 3 uses 1 stop (cost 700); 0->1->2->3 uses 2 stops.\n\nExample 2:\nInput: n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 0\nOutput: 500\nExplanation: Direct flight only.",
     "Airbnb, Amazon, Google, Uber, Meta, Expedia", "Graphs, Bellman-Ford, BFS, Shortest Path", "Medium"),

    (280, "1631. Path With Minimum Effort", "LeetCode",
     "You are given a 2D matrix heights of size rows x cols. Travel from top-left (0,0) to bottom-right (rows-1, cols-1) moving 4-directionally. A route's effort is the maximum absolute difference in heights between two consecutive cells. Return the minimum effort required.\n\nConstraints:\n• 1 <= rows, cols <= 100\nExpected Complexity: Time O(R*C log(R*C)), Space O(R*C)",
     "Example 1:\nInput: heights = [[1,2,2],[3,8,2],[5,3,5]]\nOutput: 2\nExplanation: Path [1,3,5,3,5] has maximum adjacent step diff = 2.\n\nExample 2:\nInput: heights = [[1,2,3],[3,8,4],[5,3,5]]\nOutput: 1\nExplanation: Path [1,2,3,4,5] has max diff 1.",
     "Google, Amazon, Uber, Meta, PhonePe", "Graphs, Dijkstra, Binary Search, Union-Find", "Medium"),

    (281, "1976. Number of Ways to Arrive at Destination", "LeetCode",
     "You are in a city with n intersections (0 to n-1) connected by bi-directional weighted roads. Return the number of ways you can arrive at intersection n-1 from intersection 0 in the shortest amount of time, modulo 10^9 + 7.\n\nConstraints:\n• 1 <= n <= 200\n• 1 <= time <= 10^9\nExpected Complexity: Time O(E log V), Space O(V + E)",
     "Example 1:\nInput: n = 7, roads = [[0,6,7],[0,1,2],[1,2,3],[1,3,3],[6,3,3],[3,5,1],[6,5,1],[2,5,1],[0,4,5],[4,6,2]]\nOutput: 4\nExplanation: 4 distinct routes achieve minimum travel time 7.\n\nExample 2:\nInput: n = 2, roads = [[1,0,10]]\nOutput: 1\nExplanation: Single shortest path of length 10.",
     "Google, Amazon, Uber, Flipkart, Media.net", "Graphs, Dijkstra, Dynamic Programming", "Medium"),

    (282, "1584. Min Cost to Connect All Points (MST - Prim / Kruskal)", "LeetCode",
     "You are given an array points representing integer coordinates on a 2D plane. The cost of connecting two points is their Manhattan distance |xi - xj| + |yi - yj|. Return the minimum cost to make all points connected.\n\nConstraints:\n• 1 <= points.length <= 1000\nExpected Complexity: Time O(n^2) Prim's, Space O(n)",
     "Example 1:\nInput: points = [[0,0],[2,2],[3,10],[5,2],[7,0]]\nOutput: 20\nExplanation: Minimum Spanning Tree edges sum to 20.\n\nExample 2:\nInput: points = [[3,12],[-2,5],[-4,1]]\nOutput: 18\nExplanation: Connect (-4,1)-(-2,5) [6] + (-2,5)-(3,12) [12] = 18.",
     "Amazon, Google, Microsoft, Meta, Uber", "Graphs, MST, Prim's, Kruskal's", "Medium"),

    (283, "684. Redundant Connection (Union-Find / DSU)", "LeetCode",
     "In a graph that started as a tree with n nodes (1 to n), one additional edge was added. Given edges, return an edge that can be removed so that the resulting graph is a tree of n nodes. If multiple answers exist, return the one occurring last in input.\n\nConstraints:\n• 3 <= n <= 1000\nExpected Complexity: Time O(n * alpha(n)), Space O(n)",
     "Example 1:\nInput: edges = [[1,2],[1,3],[2,3]]\nOutput: [2, 3]\nExplanation: Nodes 2 and 3 are already connected when [2, 3] is processed.\n\nExample 2:\nInput: edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]\nOutput: [1, 4]\nExplanation: [1, 4] closes the cycle 1-2-3-4-1.",
     "Google, Amazon, Meta, Microsoft, Apple", "Graphs, Disjoint Set Union (DSU)", "Medium"),

    (284, "721. Accounts Merge", "LeetCode",
     "Given a list of accounts where accounts[i][0] is a name and the rest are email addresses, merge any two accounts sharing a common email. Return merged accounts with name followed by sorted unique emails.\n\nConstraints:\n• 1 <= accounts.length <= 1000\nExpected Complexity: Time O(N log N), Space O(N)",
     "Example 1:\nInput: [[\"John\",\"j@m.com\",\"j_new@m.com\"], [\"John\",\"j@m.com\",\"j00@m.com\"], [\"Mary\",\"m@m.com\"]]\nOutput: [[\"John\",\"j00@m.com\",\"j@m.com\",\"j_new@m.com\"], [\"Mary\",\"m@m.com\"]]\nExplanation: Union-Find connects emails sharing an account index.\n\nExample 2:\nInput: Two disjoint accounts with same name \"John\"\nOutput: Kept as two separate accounts\nExplanation: Same name alone does not merge accounts.",
     "Meta, Google, Amazon, Microsoft, LinkedIn, Uber", "Graphs, Disjoint Set Union, DFS", "Medium"),

    (285, "827. Making A Large Island", "LeetCode",
     "You are given an n x n binary matrix grid. You are allowed to change at most one 0 to be 1. Return the size of the largest island in grid after applying this operation.\n\nConstraints:\n• 1 <= n <= 500\nExpected Complexity: Time O(n^2), Space O(n^2)",
     "Example 1:\nInput: grid = [[1, 0], [0, 1]]\nOutput: 3\nExplanation: Flipping one 0 connects both islands into size 3.\n\nExample 2:\nInput: grid = [[1, 1], [1, 1]]\nOutput: 4\nExplanation: Already one island of size 4.",
     "Meta, Google, Amazon, DoorDash, Uber", "Graphs, Disjoint Set Union, DFS", "Hard"),

    (286, "1192. Critical Connections in a Network (Tarjan's Bridges)", "LeetCode",
     "There are n servers numbered 0 to n-1 connected by undirected server-to-server connections. A critical connection (bridge) is a connection that, if removed, makes some servers unable to reach another server. Return all critical connections.\n\nConstraints:\n• 2 <= n <= 10^5\n• n - 1 <= connections.length <= 10^5\nExpected Complexity: Time O(V + E), Space O(V + E)",
     "Example 1:\nInput: n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]\nOutput: [[1, 3]]\nExplanation: [1, 3] is the only edge not inside cycle 0-1-2.\n\nExample 2:\nInput: n = 2, connections = [[0, 1]]\nOutput: [[0, 1]]\nExplanation: Removing [0, 1] disconnects the graph.",
     "Amazon, Google, Meta, Microsoft, Cisco, Rubrik", "Graphs, Tarjan's Algorithm, Bridges", "Hard"),

    (287, "332. Reconstruct Itinerary (Hierholzer's Eulerian Path)", "LeetCode",
     "You are given a list of airline tickets [from, to]. Reconstruct the itinerary starting from \"JFK\" using every ticket exactly once. If multiple valid itineraries exist, return the one with the smallest lexical order.\n\nConstraints:\n• 1 <= tickets.length <= 300\nExpected Complexity: Time O(E log E), Space O(V + E)",
     "Example 1:\nInput: tickets = [[\"MUC\",\"LHR\"],[\"JFK\",\"MUC\"],[\"SFO\",\"SJC\"],[\"LHR\",\"SFO\"]]\nOutput: [\"JFK\", \"MUC\", \"LHR\", \"SFO\", \"SJC\"]\nExplanation: Unique Eulerian path starting at JFK.\n\nExample 2:\nInput: tickets = [[\"JFK\",\"SFO\"],[\"JFK\",\"ATL\"],[\"SFO\",\"ATL\"],[\"ATL\",\"JFK\"],[\"ATL\",\"SFO\"]]\nOutput: [\"JFK\",\"ATL\",\"JFK\",\"SFO\",\"ATL\",\"SFO\"]\nExplanation: Hierholzer's postorder DFS using min-heaps per node.",
     "Google, Meta, Amazon, Uber, Netflix, Snapchat", "Graphs, Eulerian Path, DFS, Heap", "Hard"),

    (288, "269. Alien Dictionary", "LeetCode",
     "There is a new alien language using the English alphabet whose letter order is unknown. Given a list of strings words sorted lexicographically by the alien language rules, derive and return a valid letter ordering, or \"\" if invalid.\n\nConstraints:\n• 1 <= words.length <= 100\nExpected Complexity: Time O(total chars), Space O(1)",
     "Example 1:\nInput: words = [\"wrt\", \"wrf\", \"er\", \"ett\", \"rftt\"]\nOutput: \"wertf\"\nExplanation: Adjacent word diffs yield edges t->f, w->e, r->t, e->r; topo sort gives \"wertf\".\n\nExample 2:\nInput: words = [\"z\", \"x\", \"z\"]\nOutput: \"\"\nExplanation: Cycle z->x->z makes ordering invalid.",
     "Meta, Google, Amazon, Airbnb, Uber, Microsoft, Pinterest", "Graphs, Topological Sort, Strings", "Hard"),

    (289, "417. Pacific Atlantic Water Flow", "LeetCode",
     "Given an m x n matrix heights where the Pacific Ocean touches top & left edges and the Atlantic Ocean touches bottom & right edges, water flows to adjacent cells of equal or lower height. Return all cell coordinates from which water can flow to BOTH oceans.\n\nConstraints:\n• 1 <= m, n <= 200\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]\nOutput: [[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]\nExplanation: Run reverse DFS/BFS uphill from both ocean borders and take intersection.\n\nExample 2:\nInput: heights = [[1]]\nOutput: [[0, 0]]\nExplanation: Single cell touches both oceans.",
     "Google, Amazon, Meta, Microsoft, Uber", "Graphs, DFS, BFS, Matrix", "Medium"),

    (290, "329. Longest Increasing Path in a Matrix", "LeetCode",
     "Given an m x n integers matrix, return the length of the longest strictly increasing path moving in four directions (left, right, up, down).\n\nConstraints:\n• 1 <= m, n <= 200\nExpected Complexity: Time O(m * n), Space O(m * n)",
     "Example 1:\nInput: matrix = [[9,9,4],[6,6,8],[2,1,1]]\nOutput: 4\nExplanation: Longest strictly increasing path is [1, 2, 6, 9].\n\nExample 2:\nInput: matrix = [[3,4,5],[3,2,6],[2,2,1]]\nOutput: 4\nExplanation: Path [3, 4, 5, 6] has length 4.",
     "Google, Meta, Amazon, Microsoft, DoorDash, ByteDance", "Graphs, DAG, DFS + Memoization, Topological Sort", "Hard"),

    (291, "802. Find Eventual Safe States", "LeetCode",
     "In a directed graph of n nodes (0 to n-1), a node is terminal if it has no outgoing edges, and safe if every possible path starting from it leads to a terminal node (no cycle reachable). Return all safe nodes in ascending order.\n\nConstraints:\n• 1 <= n <= 10^4\nExpected Complexity: Time O(V + E), Space O(V + E)",
     "Example 1:\nInput: graph = [[1,2],[2,3],[5],[0],[5],[],[]]\nOutput: [2, 4, 5, 6]\nExplanation: Nodes 5 and 6 are terminal; 2 and 4 lead exclusively to 5.\n\nExample 2:\nInput: graph = [[1,2,3,4],[1,2],[3,4],[0,4],[]]\nOutput: [4]\nExplanation: Only node 4 cannot enter a cycle.",
     "Google, Amazon, Microsoft, Uber", "Graphs, Topological Sort, Reverse Graph, DFS", "Medium"),

    (292, "1334. Find the City With the Smallest Number of Neighbors at a Threshold Distance (Floyd-Warshall)", "LeetCode",
     "Given n cities numbered 0 to n-1, bidirectional weighted edges, and distanceThreshold, return the city with the smallest number of cities reachable with distance <= distanceThreshold. Break ties by choosing the city with the greatest number.\n\nConstraints:\n• 2 <= n <= 100\nExpected Complexity: Time O(n^3) Floyd-Warshall, Space O(n^2)",
     "Example 1:\nInput: n = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], distanceThreshold = 4\nOutput: 3\nExplanation: Cities 0 and 3 both reach 2 cities within distance 4; return max index 3.\n\nExample 2:\nInput: n = 5, edges = [[0,1,2],[0,4,8],[1,2,3],[1,4,2],[2,3,1],[3,4,1]], distanceThreshold = 2\nOutput: 0\nExplanation: City 0 reaches only city 1 within distance 2.",
     "Amazon, Google, Microsoft, Uber, Flipkart", "Graphs, Floyd-Warshall, All-Pairs Shortest Path", "Medium"),

    (293, "Strongly Connected Components (Kosaraju's Algorithm)", "GFG",
     "Given a Directed Graph with V vertices (0 to V-1) and E edges, find the total number of Strongly Connected Components (SCCs) in the graph using Kosaraju's two-pass DFS algorithm.\n\nConstraints:\n• 1 <= V <= 5000\n• 0 <= E <= 50000\nExpected Complexity: Time O(V + E), Space O(V + E)",
     "Example 1:\nInput: V = 5, edges = [(0,2),(2,1),(1,0),(0,3),(3,4)]\nOutput: 3\nExplanation: SCCs are {0, 1, 2}, {3}, and {4}.\n\nExample 2:\nInput: V = 3, edges = [(0,1),(1,2),(2,0)]\nOutput: 1\nExplanation: All vertices mutually reachable.",
     "Amazon, Microsoft, Google, Visa, Directi, Samsung", "Graphs, Kosaraju's Algorithm, SCC", "Medium"),

    (294, "Bellman-Ford Algorithm (Detect Negative Weight Cycle)", "GFG",
     "Given a weighted directed graph of V vertices and E edges (weights may be negative) and a source vertex S, find the shortest distance from S to all vertices. If a negative weight cycle is reachable from S, return [-1].\n\nConstraints:\n• 1 <= V <= 500\n• 1 <= E <= V*(V-1)\nExpected Complexity: Time O(V * E), Space O(V)",
     "Example 1:\nInput: V = 3, edges = [[0,1,5],[1,0,3],[1,2,-1],[2,0,1]], S = 2\nOutput: [1, 6, 0]\nExplanation: Relax all edges V-1 times; no negative cycle detected on Vth pass.\n\nExample 2:\nInput: V = 2, edges = [[0,1,-1],[1,0,-1]], S = 0\nOutput: [-1]\nExplanation: Cycle 0->1->0 has total weight -2 < 0.",
     "Amazon, Microsoft, Google, Goldman Sachs, Cisco", "Graphs, Bellman-Ford, Shortest Path", "Medium"),

    (295, "Articulation Points in a Graph (Cut Vertices)", "GFG",
     "Given an undirected connected graph with V vertices and adjacency list adj, find all Articulation Points (vertices whose removal increases the number of connected components) in sorted order, or [-1] if none exist.\n\nConstraints:\n• 1 <= V <= 10^4\nExpected Complexity: Time O(V + E), Space O(V)",
     "Example 1:\nInput: V = 5, edges = [(0,1),(1,4),(4,2),(4,3),(2,3)]\nOutput: [1, 4]\nExplanation: Removing vertex 1 or 4 disconnects the graph.\n\nExample 2:\nInput: V = 3, edges = [(0,1),(1,2),(2,0)]\nOutput: [-1]\nExplanation: Biconnected cycle has no cut vertex.",
     "Google, Amazon, Microsoft, Cisco, CodeNation", "Graphs, Tarjan's DFS, Articulation Points", "Hard"),

    (296, "Minimum Spanning Tree (Kruskal's & Prim's)", "GFG",
     "Given a weighted, undirected, and connected graph with V vertices and E edges, find the sum of weights of the edges of its Minimum Spanning Tree (MST).\n\nConstraints:\n• 2 <= V <= 1000\n• V - 1 <= E <= V*(V-1)/2\nExpected Complexity: Time O(E log E), Space O(V + E)",
     "Example 1:\nInput: V = 3, edges = [[0,1,5],[1,2,3],[0,2,1]]\nOutput: 4\nExplanation: Pick edges (0,2) wt 1 and (1,2) wt 3 -> total 4.\n\nExample 2:\nInput: V = 2, edges = [[0,1,5]]\nOutput: 5\nExplanation: Single edge forms MST.",
     "Amazon, Microsoft, Flipkart, Samsung, Cisco, Infosys", "Graphs, MST, DSU, Heap", "Medium"),

    (297, "Shortest Path in Directed Acyclic Graph (DAG)", "GFG",
     "Given a DAG of N vertices (0 to N-1) and M weighted edges, find the shortest path from source vertex 0 to all vertices. Unreachable vertices should have distance -1.\n\nConstraints:\n• 1 <= N, M <= 10^4\nExpected Complexity: Time O(N + M), Space O(N + M)",
     "Example 1:\nInput: N = 4, edges = [[0,1,2],[0,2,1],[1,3,1],[2,3,3]]\nOutput: [0, 2, 1, 3]\nExplanation: Relax edges in Topological Sort order in linear O(V+E) time.\n\nExample 2:\nInput: N = 6, edges = [[0,1,2],[0,4,1],[4,5,4],[4,2,2],[1,2,3],[2,3,6],[5,3,1]]\nOutput: [0, 2, 3, 6, 1, 5]\nExplanation: Shortest distances computed in single topological pass.",
     "Amazon, Google, Microsoft, Adobe, Paytm", "Graphs, Topological Sort, Shortest Path", "Medium"),

    (298, "Snakes and Ladders (909 / GFG)", "LeetCode",
     "You are given an n x n Boustrophedon-numbered board (1 to n^2) containing snakes and ladders. Starting at square 1, each move rolls a 6-sided die (advance 1..6) and follows any snake/ladder at the landing cell. Return the least number of moves to reach n^2, or -1 if impossible.\n\nConstraints:\n• 2 <= n <= 20\nExpected Complexity: Time O(n^2), Space O(n^2)",
     "Example 1:\nInput: Standard 6x6 board with ladder 2->15, 14->35, snake 17->13\nOutput: 4\nExplanation: Shortest unweighted path via BFS: 1->2(15)->17(13)->14(35)->36.\n\nExample 2:\nInput: 2x2 board with no snakes/ladders\nOutput: 1\nExplanation: Roll 3 directly from 1 to 4.",
     "Amazon, Meta, Google, Microsoft, Uber, Goldman Sachs", "Graphs, BFS, Matrix", "Medium"),

    (299, "Chef and Reversing (REVERSE - 0-1 BFS)", "CodeChef",
     "Given a directed graph with N vertices (1 to N) and M directed edges, find the minimum number of edges you need to reverse so that there is at least one directed path from vertex 1 to vertex N. Print -1 if impossible.\n\nConstraints:\n• 1 <= N, M <= 10^5\nExpected Complexity: Time O(N + M) via 0-1 BFS Deque, Space O(N + M)",
     "Example 1:\nInput: N = 7, edges = [(1,2),(3,2),(3,4),(7,4),(6,2),(5,6),(7,5)]\nOutput: 2\nExplanation: Original edges get weight 0, reversed edges weight 1; 0-1 BFS finds min cost 2.\n\nExample 2:\nInput: N = 3, edges = [(1,2),(2,3)]\nOutput: 0\nExplanation: Already reachable without reversing any edge.",
     "Google, Directi, CodeNation, Media.net, Sprinklr", "Graphs, 0-1 BFS, Shortest Path", "Medium"),

    (300, "Fire Escape Routes (FIRESC)", "CodeChef",
     "There are N employees and M bidirectional friendship pairs. Employees connected directly or indirectly must share the same fire escape route, and each connected group elects one captain. Find (1) maximum number of fire escape routes (connected components) and (2) number of ways to select captains modulo 10^9 + 7.\n\nConstraints:\n• 1 <= N, M <= 10^5\nExpected Complexity: Time O(N + M), Space O(N + M)",
     "Example 1:\nInput: N = 4, friendships = [(1,2), (2,3)]\nOutput: 2 routes, 3 ways\nExplanation: Components {1,2,3} (size 3) and {4} (size 1); ways = 3 * 1 = 3.\n\nExample 2:\nInput: N = 5, friendships = [(1,2), (2,3), (1,3), (4,5)]\nOutput: 2 routes, 6 ways\nExplanation: Component sizes 3 and 2 -> 3 * 2 = 6 ways.",
     "Amazon, Flipkart, Directi, Infosys, TCS", "Graphs, Connected Components, DSU, Combinatorics", "Easy"),

    (301, "20C. Dijkstra? (Shortest Path Reconstruction)", "Codeforces",
     "Given a weighted undirected graph with n vertices (1 to n) and m edges, find the shortest path from vertex 1 to vertex n and print the sequence of vertices along the path. Print -1 if no path exists.\n\nConstraints:\n• 2 <= n <= 10^5\n• 0 <= m <= 10^5\n• 1 <= w <= 10^6\nExpected Complexity: Time O(m log n), Space O(n + m)",
     "Example 1:\nInput: n = 5, edges = [(1,2,2),(2,5,5),(2,3,4),(1,4,1),(4,3,3),(3,5,1)]\nOutput: [1, 4, 3, 5]\nExplanation: Distance 1 + 3 + 1 = 5 is optimal; backtrack parent array.\n\nExample 2:\nInput: n = 3, edges = [(1,2,5)]\nOutput: -1\nExplanation: Node 3 is disconnected.",
     "Google, Meta, Amazon, Uber, Rubrik", "Graphs, Dijkstra, Path Reconstruction", "Medium"),

    (302, "580C. Kefa and Park", "Codeforces",
     "Kefa lives at root vertex 1 of a tree of n vertices. Some vertices have cats (a[i] = 1). Leaves (other than root) are restaurants. Kefa cannot pass through more than m consecutive vertices with cats. Count how many restaurants Kefa can reach.\n\nConstraints:\n• 2 <= n <= 10^5\n• 1 <= m <= n\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 4, m = 1, cats = [1,1,0,0], edges = [(1,2),(1,3),(1,4)]\nOutput: 2\nExplanation: Cannot go 1->2 (2 consecutive cats > 1); can reach leaves 3 and 4.\n\nExample 2:\nInput: n = 7, m = 1, cats = [1,0,1,1,0,0,0], edges = [(1,2),(1,3),(2,4),(2,5),(3,6),(3,7)]\nOutput: 2\nExplanation: Leaves 4 and 5 are reachable (cat streak resets at 2).",
     "Amazon, Google, Directi, CodeNation, Swiggy", "Trees, DFS", "Medium"),

    (303, "510C. Fox And Names (Alien Dictionary Classic)", "Codeforces",
     "Given n author names ordered lexicographically under an unknown permutation of the 26 English lowercase letters, output any valid permutation of 'a'-'z' consistent with the order, or \"Impossible\" if none exists.\n\nConstraints:\n• 1 <= n <= 100\n• Name length <= 100\nExpected Complexity: Time O(total chars), Space O(1)",
     "Example 1:\nInput: [\"rivest\", \"shamir\", \"adleman\"]\nOutput: \"bcdefghijklmnopqrsatuvwxyz\" (r < s < a)\nExplanation: Build directed constraints from first differing char of consecutive strings and run topo sort.\n\nExample 2:\nInput: [\"ab\", \"a\"]\nOutput: \"Impossible\"\nExplanation: Longer prefix cannot precede shorter prefix.",
     "Google, Meta, Amazon, Uber, Sprinklr", "Graphs, Topological Sort, Strings", "Medium"),

    (304, "161D. Distance in Tree", "Codeforces",
     "Given a tree with n vertices and an integer k, count the number of distinct unordered pairs of vertices (u, v) whose shortest distance in the tree is exactly equal to k.\n\nConstraints:\n• 1 <= n <= 50000\n• 1 <= k <= 500\nExpected Complexity: Time O(n * k) Tree DP or O(n log n) Centroid Decomposition, Space O(n * k)",
     "Example 1:\nInput: n = 5, k = 2, edges = [(1,2),(2,3),(3,4),(2,5)]\nOutput: 4\nExplanation: Pairs at distance 2: (1,3), (1,5), (3,5), (2,4).\n\nExample 2:\nInput: n = 5, k = 3, edges = [(1,2),(2,3),(3,4),(2,5)]\nOutput: 2\nExplanation: Pairs (1,4) and (5,4).",
     "Google, Meta, Citadel, Rubrik, CodeNation", "Trees, Tree DP, Centroid Decomposition", "Hard"),

    (305, "25D. Roads not only in Berland (DSU Cycle Rewiring)", "Codeforces",
     "Berland has n cities and n-1 roads (some forming cycles, leaving components disconnected). In one day you can close one redundant road and build one new road. Find the minimum days needed to connect all n cities and list exact close/build operations.\n\nConstraints:\n• 2 <= n <= 1000\nExpected Complexity: Time O(n * alpha(n)), Space O(n)",
     "Example 1:\nInput: n = 7, edges = [(1,2),(2,3),(3,1),(4,5),(5,6),(6,7)]\nOutput: 1 day: close (3,1), build (1,4)\nExplanation: Collect redundant edges via DSU, then connect separate component roots.\n\nExample 2:\nInput: n = 2, edges = [(1,2)]\nOutput: 0 days\nExplanation: Already connected.",
     "Google, Amazon, Uber, Sprinklr, Media.net", "Graphs, Disjoint Set Union", "Medium"),

    (306, "1143F / 520B. Two Buttons (Shortest Path on Numbers)", "Codeforces",
     "Codeforces 520B: A device displays integer n and has two buttons: Red multiplies by 2, Blue subtracts 1 (display must stay positive). Find the minimum number of button clicks to turn n into m.\n\nConstraints:\n• 1 <= n, m <= 10^4\nExpected Complexity: Time O(log m) greedy reverse / O(max(n, m)) BFS, Space O(1)",
     "Example 1:\nInput: n = 4, m = 6\nOutput: 2\nExplanation: 4 - 1 = 3, then 3 * 2 = 6 (2 clicks).\n\nExample 2:\nInput: n = 10, m = 1\nOutput: 9\nExplanation: Subtract 1 nine times.",
     "Amazon, Microsoft, Flipkart, Paytm, Infosys", "Graphs, BFS, Greedy", "Easy"),

    (307, "1203. Sort Items by Groups Respecting Dependencies", "LeetCode",
     "There are n items belonging to m groups (-1 if ungrouped) and beforeItems dependencies. Return a sorted list of items such that items belonging to the same group are adjacent AND all dependencies are respected, or [] if impossible.\n\nConstraints:\n• 1 <= m <= n <= 3 * 10^4\nExpected Complexity: Time O(V + E), Space O(V + E)",
     "Example 1:\nInput: n=8, m=2, group=[-1,-1,1,0,0,1,0,-1], beforeItems=[[],[6],[5],[6],[3,6],[],[],[]]\nOutput: [6, 3, 4, 1, 5, 2, 0, 7]\nExplanation: Perform two-level Topological Sort: first on groups, then on items inside each group.\n\nExample 2:\nInput: Cycle between two groups\nOutput: []\nExplanation: Impossible to satisfy both group adjacency and dependency.",
     "Google, Meta, Amazon, Uber", "Graphs, Double Topological Sort", "Hard"),

    (308, "778. Swim in Rising Water", "LeetCode",
     "Given an n x n integer matrix grid where grid[i][j] represents elevation at (i, j), at time t water depth is t everywhere and you can swim between 4-adjacent squares both having elevation <= t. Return the least time t to reach (n-1, n-1) from (0, 0).\n\nConstraints:\n• 1 <= n <= 50\n• grid is a permutation of [0, n^2 - 1]\nExpected Complexity: Time O(n^2 log n), Space O(n^2)",
     "Example 1:\nInput: grid = [[0, 2], [1, 3]]\nOutput: 3\nExplanation: Must wait until t = 3 to enter (1, 1).\n\nExample 2:\nInput: grid = [[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]]\nOutput: 16\nExplanation: Minimax path Dijkstra reaches (4,4) with max cell value 16.",
     "Google, Meta, Amazon, DoorDash, Uber", "Graphs, Dijkstra, Binary Search, DSU", "Hard"),

    (309, "1091. Shortest Path in Binary Matrix", "LeetCode",
     "Given an n x n binary matrix grid, return the length of the shortest clear path from top-left (0,0) to bottom-right (n-1,n-1) moving 8-directionally through only 0 cells. Return -1 if no clear path exists.\n\nConstraints:\n• 1 <= n <= 100\nExpected Complexity: Time O(n^2), Space O(n^2)",
     "Example 1:\nInput: grid = [[0, 1], [1, 0]]\nOutput: 2\nExplanation: Diagonal move from (0,0) to (1,1) covers 2 cells.\n\nExample 2:\nInput: grid = [[0,0,0],[1,1,0],[1,1,0]]\nOutput: 4\nExplanation: Path (0,0)->(0,1)->(1,2)->(2,2) has length 4.",
     "Meta, Amazon, Google, Microsoft, Uber", "Graphs, 8-Directional BFS, Matrix", "Medium"),

    (310, "399. Evaluate Division", "LeetCode",
     "You are given variable equations A / B = k (e.g., [\"a\",\"b\"] = 2.0) and queries [C, D]. Return the value of C / D for each query, or -1.0 if it cannot be determined.\n\nConstraints:\n• 1 <= equations.length <= 20\nExpected Complexity: Time O(Q * (V + E)), Space O(V + E)",
     "Example 1:\nInput: equations = [[\"a\",\"b\"],[\"b\",\"c\"]], values = [2.0, 3.0], queries = [[\"a\",\"c\"],[\"b\",\"a\"],[\"a\",\"e\"]]\nOutput: [6.0, 0.5, -1.0]\nExplanation: Weighted directed graph with edges a->b (2.0), b->a (0.5); multiply weights along path.\n\nExample 2:\nInput: equations = [[\"a\",\"b\"]], values = [0.5], queries = [[\"a\",\"a\"]]\nOutput: [1.0]\nExplanation: Known variable divided by itself equals 1.0.",
     "Google, Meta, Amazon, Uber, Bloomberg, Snap", "Graphs, DFS, BFS, Weighted Union-Find", "Medium"),

    (311, "1319. Number of Operations to Make Network Connected", "LeetCode",
     "There are n computers numbered 0 to n-1 connected by ethernet cables connections[i] = [ai, bi]. You can extract any redundant cable and reconnect two disconnected computers. Return the minimum number of operations to connect all computers, or -1 if impossible.\n\nConstraints:\n• 1 <= n <= 10^5\nExpected Complexity: Time O(E * alpha(n)), Space O(n)",
     "Example 1:\nInput: n = 4, connections = [[0,1],[0,2],[1,2]]\nOutput: 1\nExplanation: Move cable [1,2] to connect node 3.\n\nExample 2:\nInput: n = 6, connections = [[0,1],[0,2],[0,3],[1,2]]\nOutput: -1\nExplanation: Need at least n-1 = 5 cables, only 4 given.",
     "Amazon, Google, Meta, Microsoft, Cisco", "Graphs, Disjoint Set Union, Connected Components", "Medium"),

    (312, "947. Most Stones Removed with Same Row or Column", "LeetCode",
     "On a 2D plane, n stones sit at integer coordinates. A stone can be removed if it shares either the same row or the same column as another stone that has not been removed. Return the largest possible number of stones that can be removed.\n\nConstraints:\n• 1 <= stones.length <= 1000\nExpected Complexity: Time O(n * alpha(n)), Space O(n)",
     "Example 1:\nInput: stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]\nOutput: 5\nExplanation: All 6 stones belong to 1 connected component -> remove n - components = 6 - 1 = 5.\n\nExample 2:\nInput: stones = [[0,0],[0,2],[1,1],[2,0],[2,2]]\nOutput: 3\nExplanation: 2 components -> 5 - 2 = 3 stones removed.",
     "Google, Amazon, Meta, Uber", "Graphs, Disjoint Set Union, DFS", "Medium"),

    (313, "815. Bus Routes", "LeetCode",
     "You are given an array routes where routes[i] is a bus route that the ith bus repeats forever. Starting at bus stop source, return the least number of buses you must take to reach stop target, or -1 if impossible.\n\nConstraints:\n• 1 <= routes.length <= 500\n• Total stops <= 10^5\nExpected Complexity: Time O(sum of route lengths), Space O(sum of route lengths)",
     "Example 1:\nInput: routes = [[1, 2, 7], [3, 6, 7]], source = 1, target = 6\nOutput: 2\nExplanation: Take bus 0 to stop 7, transfer to bus 1 to reach stop 6.\n\nExample 2:\nInput: routes = [[7,12],[4,5,15],[6],[15,19],[9,12,13]], source = 15, target = 12\nOutput: -1\nExplanation: No sequence of transfers connects 15 to 12.",
     "Google, Uber, Amazon, Meta, DoorDash, Lyft", "Graphs, BFS, Hash Map", "Hard"),

    (314, "847. Shortest Path Visiting All Nodes (BFS + Bitmask)", "LeetCode",
     "You have an undirected connected graph of n nodes (0 to n-1). Return the length of the shortest path that visits every node at least once. You may start and stop at any node and revisit nodes/edges multiple times.\n\nConstraints:\n• 1 <= n <= 12\nExpected Complexity: Time O(n^2 * 2^n), Space O(n * 2^n)",
     "Example 1:\nInput: graph = [[1,2,3],[0],[0],[0]]\nOutput: 4\nExplanation: Path 1 -> 0 -> 2 -> 0 -> 3 visits all 4 nodes in 4 edges.\n\nExample 2:\nInput: graph = [[1],[0,2,4],[1,3,4],[2],[1,2]]\nOutput: 4\nExplanation: Multi-source BFS on state (current_node, visited_bitmask).",
     "Google, Meta, Amazon, Uber, Rubrik", "Graphs, BFS, Bitmask DP", "Hard"),

    (315, "1293. Shortest Path in a Grid with Obstacles Elimination", "LeetCode",
     "You are given an m x n integer matrix grid (0 empty, 1 obstacle) and an integer k. Return the minimum number of steps to walk from top-left (0, 0) to bottom-right (m-1, n-1) given that you can eliminate at most k obstacles, or -1 if impossible.\n\nConstraints:\n• 1 <= m, n <= 40\n• 1 <= k <= m * n\nExpected Complexity: Time O(m * n * k), Space O(m * n * k)",
     "Example 1:\nInput: grid = [[0,0,0],[1,1,0],[0,0,0],[0,1,1],[0,0,0]], k = 1\nOutput: 6\nExplanation: Eliminate obstacle at (3,2) for shortest Manhattan path of length 6.\n\nExample 2:\nInput: grid = [[0,1,1],[1,1,1],[1,0,0]], k = 1\nOutput: -1\nExplanation: Need to eliminate at least 2 obstacles.",
     "Google, Meta, Amazon, Uber, DoorDash", "Graphs, State-Space BFS", "Hard"),

    (316, "2959 / 1489. Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree", "LeetCode",
     "LeetCode 1489: Given a weighted undirected connected graph with n vertices, find all critical edges (removing them strictly increases MST weight) and pseudo-critical edges (appear in some MST but not all).\n\nConstraints:\n• 2 <= n <= 100\n• 1 <= edges.length <= 200\nExpected Complexity: Time O(E^2 * alpha(V)), Space O(V + E)",
     "Example 1:\nInput: n = 5, edges = [[0,1,1],[1,2,1],[2,3,2],[0,3,2],[0,4,3],[3,4,3],[1,4,6]]\nOutput: critical = [0, 1], pseudo-critical = [2, 3, 4, 5]\nExplanation: Compare Kruskal MST weight with edge excluded vs forced included.\n\nExample 2:\nInput: n = 4, edges = [[0,1,1],[1,2,1],[2,3,1],[0,3,1]]\nOutput: critical = [], pseudo-critical = [0, 1, 2, 3]\nExplanation: Any 3 of the 4 equal edges form an MST.",
     "Google, Meta, Amazon, Rubrik", "Graphs, MST, Kruskal's, DSU", "Hard"),

    (317, "116. Populating Next Right Pointers in Each Node", "LeetCode",
     "You are given a perfect binary tree where all leaves are on the same level. Populate each next pointer to point to its next right node on the same level (or NULL if rightmost) using O(1) extra space.\n\nConstraints:\n• 0 <= number of nodes <= 4095\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: root = [1, 2, 3, 4, 5, 6, 7]\nOutput: [1,#,2,3,#,4,5,6,7,#]\nExplanation: Level-by-level linkage using already established parent next pointers.\n\nExample 2:\nInput: root = []\nOutput: []\nExplanation: Empty tree.",
     "Microsoft, Amazon, Meta, Google, Bloomberg", "Binary Tree, BFS, Linked List", "Medium"),

    (318, "129. Sum Root to Leaf Numbers", "LeetCode",
     "You are given the root of a binary tree containing digits 0 to 9 only. Each root-to-leaf path represents a number (e.g., 1->2->3 represents 123). Return the total sum of all root-to-leaf numbers.\n\nConstraints:\n• 1 <= number of nodes <= 1000\nExpected Complexity: Time O(n), Space O(h)",
     "Example 1:\nInput: root = [1, 2, 3]\nOutput: 25\nExplanation: Paths 12 and 13 sum to 25.\n\nExample 2:\nInput: root = [4, 9, 0, 5, 1]\nOutput: 1026\nExplanation: 495 + 491 + 40 = 1026.",
     "Meta, Amazon, Microsoft, Google, Adobe", "Binary Tree, DFS", "Medium"),

    (319, "437. Path Sum III", "LeetCode",
     "Given the root of a binary tree and an integer targetSum, return the number of paths where the sum of the values along the path equals targetSum. The path does not need to start at the root or end at a leaf, but must go strictly downwards.\n\nConstraints:\n• 0 <= number of nodes <= 1000\nExpected Complexity: Time O(n) via Prefix Sum Hash Map, Space O(n)",
     "Example 1:\nInput: root = [10,5,-3,3,2,null,11,3,-2,null,1], targetSum = 8\nOutput: 3\nExplanation: Paths [5,3], [5,2,1], and [-3,11] sum to 8.\n\nExample 2:\nInput: root = [5,4,8,11,null,13,4,7,2,null,null,5,1], targetSum = 22\nOutput: 3\nExplanation: Prefix sum frequency map tracks ancestor cumulative sums during DFS.",
     "Amazon, Google, Meta, Microsoft, DoorDash", "Binary Tree, Prefix Sum, DFS", "Medium"),

    (320, "1483. Kth Ancestor of a Tree Node (Binary Lifting)", "LeetCode",
     "You are given a tree with n nodes numbered 0 to n-1 via parent array. Implement TreeAncestor(n, parent) and getKthAncestor(node, k) returning the kth ancestor of node, or -1 if none exists.\n\nConstraints:\n• 1 <= k <= n <= 5 * 10^4\n• Up to 5 * 10^4 queries\nExpected Complexity: Time O(n log n) precompute, O(log k) query, Space O(n log n)",
     "Example 1:\nInput: n = 7, parent = [-1, 0, 0, 1, 1, 2, 2]; getKthAncestor(3, 1), getKthAncestor(5, 2), getKthAncestor(6, 3)\nOutput: 1, 0, -1\nExplanation: Precompute 2^j-th ancestor table up[node][j] for binary lifting.\n\nExample 2:\nInput: getKthAncestor(6, 1)\nOutput: 2\nExplanation: Direct parent of 6 is 2.",
     "Google, Meta, Citadel, Rubrik, Sprinklr", "Trees, Binary Lifting, Dynamic Programming", "Hard"),
]

with open("/tmp/batch_4.json", "w") as f:
    json.dump(batch_4, f)
print(f"Saved batch_4 with {len(batch_4)} problems.")
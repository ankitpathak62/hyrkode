import type { PrismaClient } from '@prisma/client';

export const SEEDED_CODE_LANGUAGES = [
  {
    key: 'c',
    displayName: 'C',
    displayOrder: 1,
    judge0LanguageId: 103,
    compilerVersion: 'GCC 14.1.0',
    monacoLanguage: 'c',
    fileExtension: 'c',
    cpuTimeLimitSec: 2.0,
    wallTimeLimitSec: 5.0,
    memoryLimitKb: 262144,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `#include <stdio.h>

int main() {
    printf("Hello, PrepForge!");
    return 0;
}`,
  },
  {
    key: 'cpp',
    displayName: 'C++',
    displayOrder: 2,
    judge0LanguageId: 105,
    compilerVersion: 'GCC 14.1.0',
    monacoLanguage: 'cpp',
    fileExtension: 'cpp',
    cpuTimeLimitSec: 2.0,
    wallTimeLimitSec: 5.0,
    memoryLimitKb: 262144,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, PrepForge!";
    return 0;
}`,
  },
  {
    key: 'java',
    displayName: 'Java',
    displayOrder: 3,
    judge0LanguageId: 91,
    compilerVersion: 'OpenJDK 17.0.6 LTS',
    monacoLanguage: 'java',
    fileExtension: 'java',
    cpuTimeLimitSec: 3.0,
    wallTimeLimitSec: 8.0,
    memoryLimitKb: 384000,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, PrepForge!");
    }
}`,
  },
  {
    key: 'python',
    displayName: 'Python',
    displayOrder: 4,
    judge0LanguageId: 113,
    compilerVersion: 'Python 3.14.0',
    monacoLanguage: 'python',
    fileExtension: 'py',
    cpuTimeLimitSec: 3.0,
    wallTimeLimitSec: 8.0,
    memoryLimitKb: 262144,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `def main():
    print("Hello, PrepForge!")

if __name__ == "__main__":
    main()`,
  },
  {
    key: 'javascript',
    displayName: 'JavaScript',
    displayOrder: 5,
    judge0LanguageId: 102,
    compilerVersion: 'Node.js 22.08.0 LTS',
    monacoLanguage: 'javascript',
    fileExtension: 'js',
    cpuTimeLimitSec: 3.0,
    wallTimeLimitSec: 8.0,
    memoryLimitKb: 262144,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `function main() {
    console.log("Hello, PrepForge!");
}

main();`,
  },
  {
    key: 'typescript',
    displayName: 'TypeScript',
    displayOrder: 6,
    judge0LanguageId: 101,
    compilerVersion: 'TypeScript 5.6.2 (Node.js)',
    monacoLanguage: 'typescript',
    fileExtension: 'ts',
    cpuTimeLimitSec: 4.0,
    wallTimeLimitSec: 10.0,
    memoryLimitKb: 384000,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `function main(): void {
    console.log("Hello, PrepForge!");
}

main();`,
  },
  {
    key: 'csharp',
    displayName: 'C#',
    displayOrder: 7,
    judge0LanguageId: 51,
    compilerVersion: 'Mono 6.6.0.161',
    monacoLanguage: 'csharp',
    fileExtension: 'cs',
    cpuTimeLimitSec: 3.0,
    wallTimeLimitSec: 8.0,
    memoryLimitKb: 384000,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, PrepForge!");
    }
}`,
  },
  {
    key: 'go',
    displayName: 'Go',
    displayOrder: 8,
    judge0LanguageId: 107,
    compilerVersion: 'Go 1.23.5',
    monacoLanguage: 'go',
    fileExtension: 'go',
    cpuTimeLimitSec: 2.5,
    wallTimeLimitSec: 7.0,
    memoryLimitKb: 384000,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `package main

import "fmt"

func main() {
    fmt.Println("Hello, PrepForge!")
}`,
  },
  {
    key: 'php',
    displayName: 'PHP',
    displayOrder: 9,
    judge0LanguageId: 98,
    compilerVersion: 'PHP 8.3.11',
    monacoLanguage: 'php',
    fileExtension: 'php',
    cpuTimeLimitSec: 2.5,
    wallTimeLimitSec: 6.0,
    memoryLimitKb: 262144,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `<?php
echo "Hello, PrepForge!";
?>`,
  },
  {
    key: 'rust',
    displayName: 'Rust',
    displayOrder: 10,
    judge0LanguageId: 108,
    compilerVersion: 'Rust 1.85.0',
    monacoLanguage: 'rust',
    fileExtension: 'rs',
    cpuTimeLimitSec: 2.0,
    wallTimeLimitSec: 6.0,
    memoryLimitKb: 262144,
    maxSourceBytes: 65536,
    maxStdinBytes: 32768,
    isEnabled: true,
    defaultStarterCode: `fn main() {
    println!("Hello, PrepForge!");
}`,
  },
] as const;

export interface ProblemCodeSeed {
  slug: string;
  problemKey: string;
  starterCode: Record<string, string>;
  testCases: Array<{
    orderIndex: number;
    input: string;
    expectedOutput: string;
    isSample: boolean;
    isHidden: boolean;
  }>;
}

export const PROBLEM_CODE_SEEDS: ProblemCodeSeed[] = [
  {
    slug: 'two-sum-indices',
    problemKey: 'two_sum',
    starterCode: {
      c: `/**\n * Note: The returned array must be malloced, assume caller calls free().\n */\nint* twoSum(int* nums, int numsSize, int target, int* returnSize) {\n    // Write your code here\n    *returnSize = 2;\n    return NULL;\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # Write your code here\n        pass`,
      javascript: `function twoSum(nums, target) {\n  // Write your code here\n  \n}`,
      typescript: `function twoSum(nums: number[], target: number): number[] {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public int[] TwoSum(int[] nums, int target) {\n        // Write your code here\n        \n    }\n}`,
      go: `func twoSum(nums []int, target int) []int {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function twoSum($nums, $target) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '4\n2 7 11 15\n9', expectedOutput: '[0,1]', isSample: true, isHidden: false },
      { orderIndex: 2, input: '3\n3 2 4\n6', expectedOutput: '[1,2]', isSample: true, isHidden: false },
      { orderIndex: 3, input: '2\n3 3\n6', expectedOutput: '[0,1]', isSample: false, isHidden: true },
      { orderIndex: 4, input: '5\n-1 -2 -3 -4 -5\n-8', expectedOutput: '[2,4]', isSample: false, isHidden: true },
      { orderIndex: 5, input: '4\n0 4 3 0\n0', expectedOutput: '[0,3]', isSample: false, isHidden: true },
      { orderIndex: 6, input: '4\n10 15 3 7\n17', expectedOutput: '[0,3]', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'reverse-a-string',
    problemKey: 'reverse_string',
    starterCode: {
      c: `void reverseString(char* s, int sSize) {\n    // Write your code here\n    \n}`,
      cpp: `class Solution {\npublic:\n    void reverseString(vector<char>& s) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public void reverseString(char[] s) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def reverseString(self, s: list[str]) -> None:\n        # Write your code here\n        pass`,
      javascript: `function reverseString(s) {\n  // Write your code here\n  \n}`,
      typescript: `function reverseString(s: string[]): void {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public void ReverseString(char[] s) {\n        // Write your code here\n        \n    }\n}`,
      go: `func reverseString(s []byte) {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function reverseString(&$s) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn reverse_string(s: &mut Vec<char>) {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: 'hello', expectedOutput: 'olleh', isSample: true, isHidden: false },
      { orderIndex: 2, input: 'Hannah', expectedOutput: 'hannaH', isSample: true, isHidden: false },
      { orderIndex: 3, input: 'PrepForge', expectedOutput: 'egroFperP', isSample: false, isHidden: true },
      { orderIndex: 4, input: 'a', expectedOutput: 'a', isSample: false, isHidden: true },
      { orderIndex: 5, input: 'ab', expectedOutput: 'ba', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'find-the-missing-number',
    problemKey: 'missing_number',
    starterCode: {
      c: `int missingNumber(int* nums, int numsSize) {\n    // Write your code here\n    return 0;\n}`,
      cpp: `class Solution {\npublic:\n    int missingNumber(vector<int>& nums) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public int missingNumber(int[] nums) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def missingNumber(self, nums: list[int]) -> int:\n        # Write your code here\n        pass`,
      javascript: `function missingNumber(nums) {\n  // Write your code here\n  \n}`,
      typescript: `function missingNumber(nums: number[]): number {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public int MissingNumber(int[] nums) {\n        // Write your code here\n        \n    }\n}`,
      go: `func missingNumber(nums []int) int {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function missingNumber($nums) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn missing_number(nums: Vec<i32>) -> i32 {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '3\n3 0 1', expectedOutput: '2', isSample: true, isHidden: false },
      { orderIndex: 2, input: '2\n0 1', expectedOutput: '2', isSample: true, isHidden: false },
      { orderIndex: 3, input: '9\n9 6 4 2 3 5 7 0 1', expectedOutput: '8', isSample: false, isHidden: true },
      { orderIndex: 4, input: '1\n0', expectedOutput: '1', isSample: false, isHidden: true },
      { orderIndex: 5, input: '1\n1', expectedOutput: '0', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'maximum-subarray-sum',
    problemKey: 'max_sub_array',
    starterCode: {
      c: `int maxSubArray(int* nums, int numsSize) {\n    // Write your code here\n    return 0;\n}`,
      cpp: `class Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def maxSubArray(self, nums: list[int]) -> int:\n        # Write your code here\n        pass`,
      javascript: `function maxSubArray(nums) {\n  // Write your code here\n  \n}`,
      typescript: `function maxSubArray(nums: number[]): number {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public int MaxSubArray(int[] nums) {\n        // Write your code here\n        \n    }\n}`,
      go: `func maxSubArray(nums []int) int {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function maxSubArray($nums) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn max_sub_array(nums: Vec<i32>) -> i32 {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '9\n-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6', isSample: true, isHidden: false },
      { orderIndex: 2, input: '1\n1', expectedOutput: '1', isSample: false, isHidden: true },
      { orderIndex: 3, input: '5\n5 4 -1 7 8', expectedOutput: '23', isSample: false, isHidden: true },
      { orderIndex: 4, input: '4\n-5 -2 -9 -1', expectedOutput: '-1', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'valid-parentheses-stack',
    problemKey: 'is_valid',
    starterCode: {
      c: `bool isValid(char* s) {\n    // Write your code here\n    return false;\n}`,
      cpp: `class Solution {\npublic:\n    bool isValid(string s) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public boolean isValid(String s) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def isValid(self, s: str) -> bool:\n        # Write your code here\n        pass`,
      javascript: `function isValid(s) {\n  // Write your code here\n  \n}`,
      typescript: `function isValid(s: string): boolean {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public bool IsValid(string s) {\n        // Write your code here\n        \n    }\n}`,
      go: `func isValid(s string) bool {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function isValid($s) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn is_valid(s: String) -> bool {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '()', expectedOutput: 'true', isSample: true, isHidden: false },
      { orderIndex: 2, input: '()[]{}', expectedOutput: 'true', isSample: true, isHidden: false },
      { orderIndex: 3, input: '(]', expectedOutput: 'false', isSample: false, isHidden: true },
      { orderIndex: 4, input: '([)]', expectedOutput: 'false', isSample: false, isHidden: true },
      { orderIndex: 5, input: '{[]}', expectedOutput: 'true', isSample: false, isHidden: true },
      { orderIndex: 6, input: '(', expectedOutput: 'false', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'binary-search-rotated-array',
    problemKey: 'search_rotated',
    starterCode: {
      c: `int search(int* nums, int numsSize, int target) {\n    // Write your code here\n    return -1;\n}`,
      cpp: `class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public int search(int[] nums, int target) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def search(self, nums: list[int], target: int) -> int:\n        # Write your code here\n        pass`,
      javascript: `function search(nums, target) {\n  // Write your code here\n  \n}`,
      typescript: `function search(nums: number[], target: number): number {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public int Search(int[] nums, int target) {\n        // Write your code here\n        \n    }\n}`,
      go: `func search(nums []int, target int) int {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function search($nums, $target) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn search(nums: Vec<i32>, target: i32) -> i32 {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '7\n4 5 6 7 0 1 2\n0', expectedOutput: '4', isSample: true, isHidden: false },
      { orderIndex: 2, input: '7\n4 5 6 7 0 1 2\n3', expectedOutput: '-1', isSample: true, isHidden: false },
      { orderIndex: 3, input: '1\n1\n0', expectedOutput: '-1', isSample: false, isHidden: true },
      { orderIndex: 4, input: '2\n3 1\n1', expectedOutput: '1', isSample: false, isHidden: true },
      { orderIndex: 5, input: '5\n5 1 2 3 4\n5', expectedOutput: '0', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'detect-cycle-linked-list',
    problemKey: 'has_cycle',
    starterCode: {
      c: `bool hasCycle(struct ListNode* head) {\n    // Write your code here\n    return false;\n}`,
      cpp: `class Solution {\npublic:\n    bool hasCycle(ListNode* head) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public boolean hasCycle(ListNode head) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def hasCycle(self, head) -> bool:\n        # Write your code here\n        pass`,
      javascript: `function hasCycle(head) {\n  // Write your code here\n  \n}`,
      typescript: `function hasCycle(head: ListNode | null): boolean {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public bool HasCycle(ListNode head) {\n        // Write your code here\n        \n    }\n}`,
      go: `func hasCycle(head *ListNode) bool {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function hasCycle($head) {\n        // Write your code here\n        \n    }\n}`,
      rust: `use std::rc::Rc;\nuse std::cell::RefCell;\n\nimpl Solution {\n    pub fn has_cycle(head: Option<Rc<RefCell<ListNode>>>) -> bool {\n        // Write your code here\n        false\n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '4\n3 2 0 -4\n1', expectedOutput: 'true', isSample: true, isHidden: false },
      { orderIndex: 2, input: '2\n1 2\n0', expectedOutput: 'true', isSample: true, isHidden: false },
      { orderIndex: 3, input: '1\n1\n-1', expectedOutput: 'false', isSample: false, isHidden: true },
      { orderIndex: 4, input: '0\n-1', expectedOutput: 'false', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'lowest-common-ancestor-bst',
    problemKey: 'lca_bst',
    starterCode: {
      c: `struct TreeNode* lowestCommonAncestor(struct TreeNode* root, struct TreeNode* p, struct TreeNode* q) {\n    // Write your code here\n    return NULL;\n}`,
      cpp: `class Solution {\npublic:\n    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def lowestCommonAncestor(self, root, p, q):\n        # Write your code here\n        pass`,
      javascript: `function lowestCommonAncestor(root, p, q) {\n  // Write your code here\n  \n}`,
      typescript: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode | null, q: TreeNode | null): TreeNode | null {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public TreeNode LowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        // Write your code here\n        \n    }\n}`,
      go: `func lowestCommonAncestor(root, p, q *TreeNode) *TreeNode {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function lowestCommonAncestor($root, $p, $q) {\n        // Write your code here\n        \n    }\n}`,
      rust: `use std::rc::Rc;\nuse std::cell::RefCell;\n\nimpl Solution {\n    pub fn lowest_common_ancestor(\n        root: Option<Rc<RefCell<TreeNode>>>,\n        p: Option<Rc<RefCell<TreeNode>>>,\n        q: Option<Rc<RefCell<TreeNode>>>,\n    ) -> Option<Rc<RefCell<TreeNode>>> {\n        // Write your code here\n        None\n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '9\n6 2 8 0 4 7 9 3 5\n2 8', expectedOutput: '6', isSample: true, isHidden: false },
      { orderIndex: 2, input: '9\n6 2 8 0 4 7 9 3 5\n2 4', expectedOutput: '2', isSample: true, isHidden: false },
      { orderIndex: 3, input: '2\n2 1\n2 1', expectedOutput: '2', isSample: false, isHidden: true },
    ],
  },
  {
    slug: 'dijkstra-shortest-path',
    problemKey: 'dijkstra',
    starterCode: {
      c: `int* dijkstra(int n, int m, int edges[][3], int src, int* returnSize) {\n    // Write your code here\n    *returnSize = n;\n    return NULL;\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> dijkstra(int n, vector<vector<pair<int,int>>>& adj, int src) {\n        // Write your code here\n        \n    }\n};`,
      java: `class Solution {\n    public int[] dijkstra(int n, List<List<int[]>> adj, int src) {\n        // Write your code here\n        \n    }\n}`,
      python: `class Solution:\n    def dijkstra(self, n: int, adj: list, src: int) -> list[int]:\n        # Write your code here\n        pass`,
      javascript: `function dijkstra(n, adj, src) {\n  // Write your code here\n  \n}`,
      typescript: `function dijkstra(n: number, adj: Array<Array<[number, number]>>, src: number): number[] {\n  // Write your code here\n  \n}`,
      csharp: `public class Solution {\n    public int[] Dijkstra(int n, List<List<int[]>> adj, int src) {\n        // Write your code here\n        \n    }\n}`,
      go: `func dijkstra(n int, adj [][][2]int, src int) []int {\n    // Write your code here\n    \n}`,
      php: `class Solution {\n    function dijkstra($n, $adj, $src) {\n        // Write your code here\n        \n    }\n}`,
      rust: `impl Solution {\n    pub fn dijkstra(n: usize, adj: Vec<Vec<(usize, i32)>>, src: usize) -> Vec<i32> {\n        // Write your code here\n        \n    }\n}`,
    },
    testCases: [
      { orderIndex: 1, input: '4 4\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n0', expectedOutput: '[0,3,1,4]', isSample: true, isHidden: false },
      { orderIndex: 2, input: '3 2\n0 1 5\n1 2 2\n0', expectedOutput: '[0,5,7]', isSample: false, isHidden: true },
      { orderIndex: 3, input: '3 1\n0 1 3\n0', expectedOutput: '[0,3,-1]', isSample: false, isHidden: true },
    ],
  },
];

export async function seedCodeExecution(prisma: PrismaClient) {
  for (const lang of SEEDED_CODE_LANGUAGES) {
    await prisma.codeLanguageConfig.upsert({
      where: { key: lang.key },
      update: {
        displayName: lang.displayName,
        displayOrder: lang.displayOrder,
        judge0LanguageId: lang.judge0LanguageId,
        compilerVersion: lang.compilerVersion,
        monacoLanguage: lang.monacoLanguage,
        fileExtension: lang.fileExtension,
        defaultStarterCode: lang.defaultStarterCode,
        cpuTimeLimitSec: lang.cpuTimeLimitSec,
        wallTimeLimitSec: lang.wallTimeLimitSec,
        memoryLimitKb: lang.memoryLimitKb,
        maxSourceBytes: lang.maxSourceBytes,
        maxStdinBytes: lang.maxStdinBytes,
        isEnabled: lang.isEnabled,
      },
      create: lang,
    });
  }

  for (const problem of PROBLEM_CODE_SEEDS) {
    const question = await prisma.question.findUnique({
      where: { slug: problem.slug },
      select: { id: true },
    });
    if (!question) continue;

    await prisma.question.update({
      where: { id: question.id },
      data: {
        executionMode: 'FUNCTION_HARNESS',
        harnessConfig: { problemKey: problem.problemKey },
        starterCode: problem.starterCode,
      },
    });

    for (const tc of problem.testCases) {
      await prisma.codeTestCase.upsert({
        where: {
          questionId_orderIndex: {
            questionId: question.id,
            orderIndex: tc.orderIndex,
          },
        },
        update: {
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isSample: tc.isSample,
          isHidden: tc.isHidden,
          comparisonMode: 'TRIM',
        },
        create: {
          questionId: question.id,
          orderIndex: tc.orderIndex,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isSample: tc.isSample,
          isHidden: tc.isHidden,
          comparisonMode: 'TRIM',
        },
      });
    }
  }
}

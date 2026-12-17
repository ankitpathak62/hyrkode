import json, os, shutil

if os.path.exists("batch_1.json"):
    shutil.move("batch_1.json", "/tmp/batch_1.json")

batch_2 = [
    (76, "3. Longest Substring Without Repeating Characters", "LeetCode",
     "Given a string s, find the length of the longest substring without repeating characters.\n\nConstraints:\n• 0 <= s.length <= 5 * 10^4\n• s consists of English letters, digits, symbols and spaces\nExpected Complexity: Time O(n), Space O(min(n, alphabet))",
     "Example 1:\nInput: s = \"abcabcbb\"\nOutput: 3\nExplanation: The longest substring without repeating characters is \"abc\", length 3.\n\nExample 2:\nInput: s = \"bbbbb\"\nOutput: 1\nExplanation: The answer is \"b\", length 1.",
     "Amazon, Google, Meta, Microsoft, Apple, Bloomberg, Adobe", "Strings, Sliding Window, Hash Map", "Medium"),

    (77, "76. Minimum Window Substring", "LeetCode",
     "Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string \"\".\n\nConstraints:\n• 1 <= m, n <= 10^5\n• s and t consist of uppercase and lowercase English letters\nExpected Complexity: Time O(m + n), Space O(1) (fixed ASCII)",
     "Example 1:\nInput: s = \"ADOBECODEBANC\", t = \"ABC\"\nOutput: \"BANC\"\nExplanation: \"BANC\" is the shortest substring containing 'A', 'B', and 'C'.\n\nExample 2:\nInput: s = \"a\", t = \"aa\"\nOutput: \"\"\nExplanation: Both 'a's must be included, which is impossible.",
     "Meta, Google, Amazon, Uber, LinkedIn, Airbnb, Microsoft", "Strings, Sliding Window, Hash Map", "Hard"),

    (78, "5. Longest Palindromic Substring", "LeetCode",
     "Given a string s, return the longest palindromic substring in s.\n\nConstraints:\n• 1 <= s.length <= 1000\n• s consists of only digits and English letters\nExpected Complexity: Time O(n^2) expand-around-center / O(n) Manacher, Space O(1)",
     "Example 1:\nInput: s = \"babad\"\nOutput: \"bab\"\nExplanation: \"aba\" is also a valid answer.\n\nExample 2:\nInput: s = \"cbbd\"\nOutput: \"bb\"\nExplanation: Longest palindrome is \"bb\".",
     "Amazon, Microsoft, Google, Meta, Adobe, Cisco, Cisco", "Strings, Two Pointers, Dynamic Programming", "Medium"),

    (79, "49. Group Anagrams", "LeetCode",
     "Given an array of strings strs, group the anagrams together. You can return the answer in any order. An anagram is a word formed by rearranging the letters of another using all original letters exactly once.\n\nConstraints:\n• 1 <= strs.length <= 10^4\n• 0 <= strs[i].length <= 100\nExpected Complexity: Time O(n * k), Space O(n * k)",
     "Example 1:\nInput: strs = [\"eat\", \"tea\", \"tan\", \"ate\", \"nat\", \"bat\"]\nOutput: [[\"bat\"], [\"nat\", \"tan\"], [\"ate\", \"eat\", \"tea\"]]\nExplanation: Words sharing the same character frequencies are grouped.\n\nExample 2:\nInput: strs = [\"\"]\nOutput: [[\"\"]]\nExplanation: Single empty string forms one group.",
     "Amazon, Meta, Google, Microsoft, Apple, Goldman Sachs, Uber", "Strings, Hash Map, Sorting", "Medium"),

    (80, "242. Valid Anagram", "LeetCode",
     "Given two strings s and t, return true if t is an anagram of s, and false otherwise.\n\nConstraints:\n• 1 <= s.length, t.length <= 5 * 10^4\n• s and t consist of lowercase English letters\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"anagram\", t = \"nagaram\"\nOutput: true\nExplanation: Both contain exact same letter frequencies.\n\nExample 2:\nInput: s = \"rat\", t = \"car\"\nOutput: false\nExplanation: 't' != 'c'.",
     "Amazon, Google, Bloomberg, Spotify, TCS, Infosys", "Strings, Hashing", "Easy"),

    (81, "125. Valid Palindrome", "LeetCode",
     "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Given a string s, return true if it is a palindrome, or false otherwise.\n\nConstraints:\n• 1 <= s.length <= 2 * 10^5\n• s consists of printable ASCII characters\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"A man, a plan, a canal: Panama\"\nOutput: true\nExplanation: \"amanaplanacanalpanama\" is a palindrome.\n\nExample 2:\nInput: s = \"race a car\"\nOutput: false\nExplanation: \"raceacar\" is not a palindrome.",
     "Meta, Microsoft, Amazon, Apple, Adobe, Accenture", "Strings, Two Pointers", "Easy"),

    (82, "424. Longest Repeating Character Replacement", "LeetCode",
     "You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character at most k times. Return the length of the longest substring containing the same letter you can get after performing the operations.\n\nConstraints:\n• 1 <= s.length <= 10^5\n• 0 <= k <= s.length\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"ABAB\", k = 2\nOutput: 4\nExplanation: Replace the two 'A's with 'B's (or vice versa) to get length 4.\n\nExample 2:\nInput: s = \"AABABBA\", k = 1\nOutput: 4\nExplanation: Replace one 'A' in \"AABABBA\" to form \"AABBBBA\" (substring \"BBBB\").",
     "Google, Amazon, Meta, Microsoft, Uber", "Strings, Sliding Window, Hash Map", "Medium"),

    (83, "438. Find All Anagrams in a String", "LeetCode",
     "Given two strings s and p, return an array of all the start indices of p's anagrams in s. You may return the answer in any order.\n\nConstraints:\n• 1 <= s.length, p.length <= 3 * 10^4\n• s and p consist of lowercase English letters\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"cbaebabacd\", p = \"abc\"\nOutput: [0, 6]\nExplanation: Substrings starting at 0 (\"cba\") and 6 (\"bac\") are anagrams of \"abc\".\n\nExample 2:\nInput: s = \"abab\", p = \"ab\"\nOutput: [0, 1, 2]\nExplanation: \"ab\", \"ba\", \"ab\" all match.",
     "Meta, Amazon, Google, Microsoft, Robinhood", "Strings, Sliding Window, Hashing", "Medium"),

    (84, "567. Permutation in String", "LeetCode",
     "Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise. In other words, return true if one of s1's permutations is a substring of s2.\n\nConstraints:\n• 1 <= s1.length, s2.length <= 10^4\n• s1 and s2 consist of lowercase English letters\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s1 = \"ab\", s2 = \"eidbaooo\"\nOutput: true\nExplanation: s2 contains \"ba\" which is a permutation of \"ab\".\n\nExample 2:\nInput: s1 = \"ab\", s2 = \"eidboaoo\"\nOutput: false\nExplanation: No contiguous window of length 2 matches.",
     "Microsoft, Amazon, Meta, Google, Oracle", "Strings, Sliding Window", "Medium"),

    (85, "647. Palindromic Substrings", "LeetCode",
     "Given a string s, return the number of palindromic substrings in it. A substring is a contiguous sequence of characters within the string.\n\nConstraints:\n• 1 <= s.length <= 1000\n• s consists of lowercase English letters\nExpected Complexity: Time O(n^2), Space O(1)",
     "Example 1:\nInput: s = \"abc\"\nOutput: 3\nExplanation: Three palindromic substrings: \"a\", \"b\", \"c\".\n\nExample 2:\nInput: s = \"aaa\"\nOutput: 6\nExplanation: \"a\", \"a\", \"a\", \"aa\", \"aa\", \"aaa\".",
     "Meta, Google, Amazon, Microsoft, LinkedIn, Twitter", "Strings, Two Pointers, Dynamic Programming", "Medium"),

    (86, "28. Find the Index of the First Occurrence in a String (KMP)", "LeetCode",
     "Given two strings needle and haystack, return the index of the first occurrence of needle in haystack, or -1 if needle is not part of haystack.\n\nConstraints:\n• 1 <= haystack.length, needle.length <= 10^4\n• Lowercase English characters only\nExpected Complexity: Time O(n + m) via KMP, Space O(m)",
     "Example 1:\nInput: haystack = \"sadbutsad\", needle = \"sad\"\nOutput: 0\nExplanation: \"sad\" occurs at index 0 and 6; first occurrence is 0.\n\nExample 2:\nInput: haystack = \"leetcode\", needle = \"leeto\"\nOutput: -1\nExplanation: \"leeto\" does not occur in \"leetcode\".",
     "Google, Amazon, Microsoft, Meta, Apple", "Strings, KMP Algorithm, Pattern Matching", "Easy"),

    (87, "214. Shortest Palindrome (KMP / Rolling Hash)", "LeetCode",
     "You are given a string s. You can convert s to a palindrome by adding characters in front of it. Return the shortest palindrome you can find by performing this transformation.\n\nConstraints:\n• 0 <= s.length <= 5 * 10^4\n• s consists of lowercase English letters\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"aacecaaa\"\nOutput: \"aaacecaaa\"\nExplanation: Prepending 'a' creates the shortest palindrome.\n\nExample 2:\nInput: s = \"abcd\"\nOutput: \"dcbabcd\"\nExplanation: Longest palindromic prefix is \"a\", so prepend \"dcb\".",
     "Google, Amazon, Microsoft, Pocket Gems, Uber", "Strings, KMP, Rolling Hash", "Hard"),

    (88, "1392. Longest Happy Prefix", "LeetCode",
     "A string is called a happy prefix if it is a non-empty prefix which is also a suffix (excluding itself). Given a string s, return the longest happy prefix of s. Return an empty string \"\" if no such prefix exists.\n\nConstraints:\n• 1 <= s.length <= 10^5\n• Lowercase English letters\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"level\"\nOutput: \"l\"\nExplanation: \"l\" is both a proper prefix and suffix.\n\nExample 2:\nInput: s = \"ababab\"\nOutput: \"abab\"\nExplanation: \"abab\" is the longest proper prefix matching a suffix.",
     "Google, Amazon, Microsoft, Directi", "Strings, KMP Prefix Function", "Hard"),

    (89, "151. Reverse Words in a String", "LeetCode",
     "Given an input string s, reverse the order of the words. A word is defined as a sequence of non-space characters. The returned string should have words separated by a single space with no leading or trailing spaces.\n\nConstraints:\n• 1 <= s.length <= 10^4\n• Contains English letters, digits, and spaces\nExpected Complexity: Time O(n), Space O(1) in-place (C++) / O(n)",
     "Example 1:\nInput: s = \"the sky is blue\"\nOutput: \"blue is sky the\"\nExplanation: Words reversed in order.\n\nExample 2:\nInput: s = \"  hello world  \"\nOutput: \"world hello\"\nExplanation: Leading and trailing spaces removed.",
     "Microsoft, Amazon, Apple, Meta, Cisco, Paytm", "Strings, Two Pointers", "Medium"),

    (90, "8. String to Integer (atoi)", "LeetCode",
     "Implement the myAtoi(string s) function, which converts a string to a 32-bit signed integer. Ignore leading whitespace, check optional '+'/'-' sign, read digits until non-digit, and clamp to [-2^31, 2^31 - 1].\n\nConstraints:\n• 0 <= s.length <= 200\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"   -42\"\nOutput: -42\nExplanation: Leading spaces ignored, '-' sign read, digits 42 parsed.\n\nExample 2:\nInput: s = \"4193 with words\"\nOutput: 4193\nExplanation: Parsing stops at the first non-digit space.",
     "Meta, Microsoft, Amazon, Google, Bloomberg, Adobe", "Strings, Simulation", "Medium"),

    (91, "14. Longest Common Prefix", "LeetCode",
     "Write a function to find the longest common prefix string amongst an array of strings. If there is no common prefix, return an empty string \"\".\n\nConstraints:\n• 1 <= strs.length <= 200\n• 0 <= strs[i].length <= 200\nExpected Complexity: Time O(S) total chars, Space O(1)",
     "Example 1:\nInput: strs = [\"flower\", \"flow\", \"flight\"]\nOutput: \"fl\"\nExplanation: All three strings start with \"fl\".\n\nExample 2:\nInput: strs = [\"dog\", \"racecar\", \"car\"]\nOutput: \"\"\nExplanation: No common prefix exists.",
     "Google, Amazon, Apple, Adobe, Infosys, TCS, Wipro", "Strings, Trie", "Easy"),

    (92, "13. Roman to Integer", "LeetCode",
     "Given a roman numeral string s, convert it to an integer. Handle subtractive notations like IV (4), IX (9), XL (40), XC (90), CD (400), and CM (900).\n\nConstraints:\n• 1 <= s.length <= 15\n• Guaranteed valid Roman numeral in [1, 3999]\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"LVIII\"\nOutput: 58\nExplanation: L = 50, V = 5, III = 3.\n\nExample 2:\nInput: s = \"MCMXCIV\"\nOutput: 1994\nExplanation: M(1000) + CM(900) + XC(90) + IV(4) = 1994.",
     "Amazon, Meta, Google, Microsoft, Apple, Bloomberg", "Strings, Hash Map, Math", "Easy"),

    (93, "68. Text Justification", "LeetCode",
     "Given an array of strings words and a width maxWidth, format the text such that each line has exactly maxWidth characters and is fully (left and right) justified. Extra spaces between words should be distributed as evenly as possible (left slots get more). The last line is left-justified.\n\nConstraints:\n• 1 <= words.length <= 300\n• 1 <= words[i].length <= maxWidth <= 100\nExpected Complexity: Time O(total chars), Space O(total chars)",
     "Example 1:\nInput: words = [\"This\",\"is\",\"an\",\"example\",\"of\",\"text\",\"justification.\"], maxWidth = 16\nOutput: [\"This    is    an\", \"example  of text\", \"justification.  \"]\nExplanation: Each line has exact width 16 with even spacing.\n\nExample 2:\nInput: words = [\"What\",\"must\",\"be\",\"acknowledgment\",\"shall\",\"be\"], maxWidth = 16\nOutput: [\"What   must   be\", \"acknowledgment  \", \"shall be        \"]\nExplanation: Single-word and last lines are left-justified.",
     "Google, Airbnb, LinkedIn, Uber, Meta, Amazon", "Strings, Simulation, Greedy", "Hard"),

    (94, "686. Repeated String Match (Rabin-Karp)", "LeetCode",
     "Given two strings a and b, return the minimum number of times you should repeat string a so that string b is a substring of it. If it is impossible, return -1.\n\nConstraints:\n• 1 <= a.length, b.length <= 10^4\nExpected Complexity: Time O(n + m), Space O(n + m)",
     "Example 1:\nInput: a = \"abcd\", b = \"cdabcdab\"\nOutput: 3\nExplanation: Repeating a 3 times gives \"abcdabcdabcd\", containing b.\n\nExample 2:\nInput: a = \"a\", b = \"aa\"\nOutput: 2\nExplanation: Repeating twice gives \"aa\".",
     "Google, Amazon, Microsoft, Flipkart", "Strings, Rabin-Karp, KMP", "Medium"),

    (95, "1044. Longest Duplicate Substring", "LeetCode",
     "Given a string s, consider all duplicated substrings: contiguous substrings of s that occur 2 or more times (occurrences may overlap). Return any duplicated substring that has the longest possible length, or \"\" if none exists.\n\nConstraints:\n• 2 <= s.length <= 3 * 10^4\n• s consists of lowercase English letters\nExpected Complexity: Time O(n log n), Space O(n)",
     "Example 1:\nInput: s = \"banana\"\nOutput: \"ana\"\nExplanation: \"ana\" appears at index 1 and index 3.\n\nExample 2:\nInput: s = \"abcd\"\nOutput: \"\"\nExplanation: No character repeats.",
     "Google, Amazon, Microsoft, Meta", "Strings, Binary Search, Rolling Hash", "Hard"),

    (96, "443. String Compression", "LeetCode",
     "Given an array of characters chars, compress it in-place: consecutive repeating characters are replaced by the character followed by the group's length (if length > 1). Return the new length of the array.\n\nConstraints:\n• 1 <= chars.length <= 2000\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: chars = [\"a\",\"a\",\"b\",\"b\",\"c\",\"c\",\"c\"]\nOutput: 6 (chars = [\"a\",\"2\",\"b\",\"2\",\"c\",\"3\"])\nExplanation: Groups \"aa\", \"bb\", \"ccc\" become \"a2b2c3\".\n\nExample 2:\nInput: chars = [\"a\"]\nOutput: 1\nExplanation: Single character is not followed by 1.",
     "Microsoft, Amazon, Goldman Sachs, Expedia, Meta", "Strings, Two Pointers", "Medium"),

    (97, "38. Count and Say", "LeetCode",
     "The count-and-say sequence is defined recursively: countAndSay(1) = \"1\", and countAndSay(n) is the run-length encoding of countAndSay(n - 1). Given positive integer n, return the nth element.\n\nConstraints:\n• 1 <= n <= 30\nExpected Complexity: Time O(2^n) output-bound, Space O(length)",
     "Example 1:\nInput: n = 4\nOutput: \"1211\"\nExplanation: 1 -> \"1\", 2 -> \"11\", 3 -> \"21\", 4 -> \"1211\".\n\nExample 2:\nInput: n = 1\nOutput: \"1\"\nExplanation: Base case.",
     "Meta, Amazon, Microsoft, Apple, Goldman Sachs", "Strings, Simulation", "Medium"),

    (98, "205. Isomorphic Strings", "LeetCode",
     "Given two strings s and t, determine if they are isomorphic. Two strings are isomorphic if the characters in s can be replaced to get t with a one-to-one (bijective) mapping preserving character order.\n\nConstraints:\n• 1 <= s.length <= 5 * 10^4\n• t.length == s.length\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"egg\", t = \"add\"\nOutput: true\nExplanation: e->a and g->d is a valid bijection.\n\nExample 2:\nInput: s = \"foo\", t = \"bar\"\nOutput: false\nExplanation: 'o' cannot map to both 'a' and 'r'.",
     "LinkedIn, Amazon, Google, Infosys, TCS", "Strings, Hash Map", "Easy"),

    (99, "Smallest Window Containing All Characters of Another String", "GFG",
     "Given two strings s1 and s2, find the smallest substring in s1 that contains all characters of s2 (including their multiplicities). If multiple smallest windows exist, return the one with the smallest starting index; return \"\" if none exists.\n\nConstraints:\n• 1 <= |s1|, |s2| <= 10^5\nExpected Complexity: Time O(|s1| + |s2|), Space O(1)",
     "Example 1:\nInput: s1 = \"timetopractice\", s2 = \"toc\"\nOutput: \"toprac\"\nExplanation: \"toprac\" is the smallest substring containing 't', 'o', 'c'.\n\nExample 2:\nInput: s1 = \"zoomlazapzo\", s2 = \"oza\"\nOutput: \"apzo\"\nExplanation: \"apzo\" contains 'o', 'z', 'a' in length 4.",
     "Amazon, Google, MakeMyTrip, Streamoid, Microsoft", "Strings, Sliding Window, Hashing", "Hard"),

    (100, "Longest Substring with K Uniques", "GFG",
     "Given a string s and an integer k, print the size of the longest possible substring that has exactly k unique characters. If there is no possible substring, return -1.\n\nConstraints:\n• 1 <= s.length <= 10^5\n• 1 <= k <= 26\nExpected Complexity: Time O(n), Space O(1)",
     "Example 1:\nInput: s = \"aabacbebebe\", k = 3\nOutput: 7\nExplanation: Longest substring with 3 distinct chars is \"cbebebe\" (length 7).\n\nExample 2:\nInput: s = \"aaaa\", k = 2\nOutput: -1\nExplanation: Only 1 unique character exists.",
     "Amazon, Google, SAP Labs, Flipkart, Paytm", "Strings, Sliding Window, Hash Map", "Medium"),

    (101, "Minimum Characters to Add at Front for Palindrome", "GFG",
     "Given a string s, find the minimum number of characters to be added at the front of the string to make it a palindrome.\n\nConstraints:\n• 1 <= s.length <= 10^6\nExpected Complexity: Time O(n) using LPS array, Space O(n)",
     "Example 1:\nInput: s = \"abc\"\nOutput: 2\nExplanation: Add 'c' and 'b' at front to make \"cbabc\".\n\nExample 2:\nInput: s = \"aacecaaaa\"\nOutput: 2\nExplanation: Add two 'a's at front to form \"aaaacecaaaa\".",
     "Amazon, Microsoft, Google, Samsung, Adobe", "Strings, KMP Algorithm", "Hard"),

    (102, "Check if Two Strings are Rotations of Each Other", "GFG",
     "Given two strings s1 and s2 of equal length, check whether s2 is a rotation of s1 (e.g., \"cdab\" is a rotation of \"abcd\").\n\nConstraints:\n• 1 <= s1.length, s2.length <= 10^5\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s1 = \"abcd\", s2 = \"cdab\"\nOutput: true\nExplanation: s2 is found inside s1 + s1 = \"abcdabcd\".\n\nExample 2:\nInput: s1 = \"geeks\", s2 = \"ekseg\"\nOutput: false\nExplanation: \"ekseg\" is not a cyclic shift of \"geeks\".",
     "Oracle, Adobe, Microsoft, Infosys, TCS, Wipro", "Strings, KMP", "Easy"),

    (103, "Z-Algorithm Pattern Searching", "GFG",
     "Given a text string txt and a pattern string pat, find all 1-based starting indices where pat occurs in txt using the Z-array algorithm in linear time.\n\nConstraints:\n• 1 <= |txt|, |pat| <= 10^5\nExpected Complexity: Time O(|txt| + |pat|), Space O(|txt| + |pat|)",
     "Example 1:\nInput: txt = \"batmanandrobinarebat\", pat = \"bat\"\nOutput: [1, 18]\nExplanation: \"bat\" occurs at 1-based positions 1 and 18.\n\nExample 2:\nInput: txt = \"abesdu\", pat = \"edu\"\nOutput: []\nExplanation: Pattern not found.",
     "Google, Microsoft, Directi, CodeNation", "Strings, Z-Algorithm", "Medium"),

    (104, "Count Distinct Substrings Using Suffix Automaton / Rolling Hash", "GFG",
     "Given a string s of lowercase English letters, return the total count of distinct non-empty substrings (or including empty substring) present in s.\n\nConstraints:\n• 1 <= s.length <= 10^3 (Trie) / 10^5 (SAM)\nExpected Complexity: Time O(n) via Suffix Automaton / O(n^2) Trie, Space O(n)",
     "Example 1:\nInput: s = \"ababa\"\nOutput: 9 (non-empty)\nExplanation: Distinct non-empty substrings: a, b, ab, ba, aba, bab, abab, baba, ababa.\n\nExample 2:\nInput: s = \"aaa\"\nOutput: 3\nExplanation: Distinct non-empty substrings: a, aa, aaa.",
     "Google, Amazon, Directi, Sprinklr", "Strings, Trie, Suffix Automaton", "Hard"),

    (105, "Lapindromes (LAPIN)", "CodeChef",
     "A Lapindrome is a string which when split in the middle gives two halves having the exact same characters with the exact same frequency. If the string length is odd, ignore the middle character. Determine if a given string S is a lapindrome.\n\nConstraints:\n• 2 <= |S| <= 1000\n• Lowercase English letters\nExpected Complexity: Time O(N), Space O(1)",
     "Example 1:\nInput: S = \"gaga\"\nOutput: YES\nExplanation: Left half \"ga\" and right half \"ga\" have same frequencies.\n\nExample 2:\nInput: S = \"rotor\"\nOutput: YES\nExplanation: Ignoring middle 't', \"ro\" and \"or\" have same character counts.",
     "TCS, Infosys, Wipro, Cognizant, Capgemini", "Strings, Frequency Array", "Easy"),

    (106, "Count Substrings Starting and Ending with 1 (CSUB)", "CodeChef",
     "Given a binary string S of length N, count the total number of substrings that start and end with the character '1'.\n\nConstraints:\n• 1 <= N <= 10^5\n• S consists of '0' and '1'\nExpected Complexity: Time O(N), Space O(1)",
     "Example 1:\nInput: N = 4, S = \"1111\"\nOutput: 10\nExplanation: With k=4 ones, count = k*(k+1)/2 = 10.\n\nExample 2:\nInput: N = 5, S = \"10001\"\nOutput: 3\nExplanation: Substrings \"1\" (index 0), \"1\" (index 4), and \"10001\".",
     "Amazon, Infosys, TCS, Accenture, Wipro", "Strings, Combinatorics", "Easy"),

    (107, "126B. Password (Z-Algo / KMP)", "Codeforces",
     "Given a string s, find the longest non-empty substring t such that t is a prefix of s, t is a suffix of s, AND t also appears somewhere strictly in the middle of s (neither at the start nor the end). Print \"Just a legend\" if none exists.\n\nConstraints:\n• 1 <= |s| <= 10^6\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: s = \"fixprefixsuffix\"\nOutput: \"fix\"\nExplanation: \"fix\" appears at the beginning, inside \"prefix\", and at the end.\n\nExample 2:\nInput: s = \"abcdabc\"\nOutput: \"Just a legend\"\nExplanation: \"abc\" is prefix and suffix, but does not occur in the middle.",
     "Google, Meta, Directi, CodeNation, Rubrik", "Strings, KMP, Z-Algorithm", "Hard"),

    (108, "1520D. Same Differences", "Codeforces",
     "Given an array a of n integers, count the number of pairs of indices (i, j) such that i < j and a[j] - a[i] == j - i.\n\nConstraints:\n• 1 <= n <= 2 * 10^5\n• 1 <= a[i] <= n\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: n = 6, a = [3, 5, 1, 4, 6, 6]\nOutput: 1\nExplanation: Rewrite as a[j] - j == a[i] - i; only pair (0, 3) matches.\n\nExample 2:\nInput: n = 3, a = [1, 2, 3]\nOutput: 3\nExplanation: All 3 pairs satisfy a[i] - i == 1.",
     "Amazon, Google, Flipkart, DE Shaw, Goldman Sachs", "Hashing, Arrays, Math", "Easy"),

    (109, "118A. String Task / 131A / 4C. Registration System", "Codeforces",
     "Codeforces 4C: Implement a username registration system for n sequential requests. If the requested name does not exist yet, register it and output \"OK\". If it already exists, append the smallest positive integer i (1, 2, ...) to form name+i that is unused, register it, and output it.\n\nConstraints:\n• 1 <= n <= 10^5\n• Name length <= 32\nExpected Complexity: Time O(n), Space O(n)",
     "Example 1:\nInput: [\"abacaba\", \"acaba\", \"abacaba\", \"acab\"]\nOutput: [\"OK\", \"OK\", \"abacaba1\", \"OK\"]\nExplanation: Second \"abacaba\" becomes \"abacaba1\".\n\nExample 2:\nInput: [\"first\", \"first\", \"second\", \"first\"]\nOutput: [\"OK\", \"first1\", \"OK\", \"first2\"]\nExplanation: Duplicate counts increment per base username.",
     "Amazon, Microsoft, Uber, Paytm, Infosys", "Strings, Hash Map", "Easy"),

    (110, "704. Binary Search", "LeetCode",
     "Given an array of integers nums sorted in ascending order and an integer target, write a function to search target in nums. If target exists, return its index; otherwise return -1. Must run in O(log n) runtime complexity.\n\nConstraints:\n• 1 <= nums.length <= 10^4\n• All integers in nums are unique\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: nums = [-1, 0, 3, 5, 9, 12], target = 9\nOutput: 4\nExplanation: 9 exists at index 4.\n\nExample 2:\nInput: nums = [-1, 0, 3, 5, 9, 12], target = 2\nOutput: -1\nExplanation: 2 is not in nums.",
     "Google, Amazon, Microsoft, Apple, TCS, Infosys", "Binary Search", "Easy"),

    (111, "33. Search in Rotated Sorted Array", "LeetCode",
     "An integer array nums sorted in ascending order with distinct values is rotated at an unknown pivot index k. Given the rotated array nums and an integer target, return the index of target if it is in nums, or -1 if it is not.\n\nConstraints:\n• 1 <= nums.length <= 5000\n• -10^4 <= nums[i], target <= 10^4\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: nums = [4, 5, 6, 7, 0, 1, 2], target = 0\nOutput: 4\nExplanation: Target 0 is found at index 4.\n\nExample 2:\nInput: nums = [4, 5, 6, 7, 0, 1, 2], target = 3\nOutput: -1\nExplanation: 3 does not exist in nums.",
     "Meta, Amazon, Google, Microsoft, LinkedIn, Bloomberg, Adobe", "Binary Search, Arrays", "Medium"),

    (112, "81. Search in Rotated Sorted Array II (With Duplicates)", "LeetCode",
     "Given a rotated sorted array nums that MAY contain duplicate elements and an integer target, return true if target is in nums, or false otherwise.\n\nConstraints:\n• 1 <= nums.length <= 5000\n• -10^4 <= nums[i], target <= 10^4\nExpected Complexity: Time O(log n) avg, O(n) worst, Space O(1)",
     "Example 1:\nInput: nums = [2, 5, 6, 0, 0, 1, 2], target = 0\nOutput: true\nExplanation: 0 exists at indices 3 and 4.\n\nExample 2:\nInput: nums = [2, 5, 6, 0, 0, 1, 2], target = 3\nOutput: false\nExplanation: 3 is absent.",
     "Amazon, Meta, Microsoft, Google, Adobe", "Binary Search, Arrays", "Medium"),

    (113, "153. Find Minimum in Rotated Sorted Array", "LeetCode",
     "Given a sorted rotated array nums of unique elements, return the minimum element of this array in O(log n) time.\n\nConstraints:\n• 1 <= nums.length <= 5000\n• -5000 <= nums[i] <= 5000\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: nums = [3, 4, 5, 1, 2]\nOutput: 1\nExplanation: Original array [1,2,3,4,5] rotated 3 times.\n\nExample 2:\nInput: nums = [4, 5, 6, 7, 0, 1, 2]\nOutput: 0\nExplanation: Minimum is 0.",
     "Amazon, Microsoft, Meta, Google, Goldman Sachs, Uber", "Binary Search", "Medium"),

    (114, "34. Find First and Last Position of Element in Sorted Array", "LeetCode",
     "Given an array of integers nums sorted in non-decreasing order, find the starting and ending position of a given target value. If target is not found, return [-1, -1]. Must run in O(log n) time.\n\nConstraints:\n• 0 <= nums.length <= 10^5\n• -10^9 <= nums[i], target <= 10^9\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: nums = [5, 7, 7, 8, 8, 10], target = 8\nOutput: [3, 4]\nExplanation: 8 starts at index 3 and ends at index 4.\n\nExample 2:\nInput: nums = [5, 7, 7, 8, 8, 10], target = 6\nOutput: [-1, -1]\nExplanation: 6 is not found.",
     "Meta, Google, Amazon, LinkedIn, Microsoft, Bloomberg", "Binary Search", "Medium"),

    (115, "162. Find Peak Element", "LeetCode",
     "A peak element is an element strictly greater than its neighbors. Given a 0-indexed integer array nums where nums[i] != nums[i+1], find any peak element and return its index. Imagine nums[-1] = nums[n] = -infinity. Must run in O(log n) time.\n\nConstraints:\n• 1 <= nums.length <= 1000\n• -2^31 <= nums[i] <= 2^31 - 1\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: nums = [1, 2, 3, 1]\nOutput: 2\nExplanation: 3 at index 2 is strictly greater than 2 and 1.\n\nExample 2:\nInput: nums = [1, 2, 1, 3, 5, 6, 4]\nOutput: 5 (or 1)\nExplanation: Both index 1 (val 2) and index 5 (val 6) are peaks.",
     "Meta, Google, Amazon, Microsoft, Bloomberg, Uber", "Binary Search", "Medium"),

    (116, "4. Median of Two Sorted Arrays", "LeetCode",
     "Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays. The overall run time complexity must be O(log (m+n)).\n\nConstraints:\n• 0 <= m, n <= 1000\n• 1 <= m + n <= 2000\nExpected Complexity: Time O(log(min(m, n))), Space O(1)",
     "Example 1:\nInput: nums1 = [1, 3], nums2 = [2]\nOutput: 2.00000\nExplanation: Merged array = [1, 2, 3], median is 2.\n\nExample 2:\nInput: nums1 = [1, 2], nums2 = [3, 4]\nOutput: 2.50000\nExplanation: Merged array = [1, 2, 3, 4], median = (2 + 3) / 2 = 2.5.",
     "Google, Amazon, Microsoft, Meta, Apple, Goldman Sachs, Uber", "Binary Search, Divide & Conquer", "Hard"),

    (117, "875. Koko Eating Bananas", "LeetCode",
     "Koko loves to eat bananas. There are n piles of bananas where the ith pile has piles[i] bananas. Guards return in h hours. Koko picks an eating speed k (bananas/hour) and eats up to k bananas from one pile per hour. Return the minimum integer k such that she can eat all bananas within h hours.\n\nConstraints:\n• 1 <= piles.length <= 10^4\n• piles.length <= h <= 10^9\nExpected Complexity: Time O(n log(max pile)), Space O(1)",
     "Example 1:\nInput: piles = [3, 6, 7, 11], h = 8\nOutput: 4\nExplanation: At k=4, hours needed = 1+2+2+3 = 8 <= 8.\n\nExample 2:\nInput: piles = [30, 11, 23, 4, 20], h = 5\nOutput: 30\nExplanation: Must eat 1 pile per hour, so k = max(piles) = 30.",
     "Google, Amazon, Meta, Airbnb, DoorDash, Flipkart", "Binary Search on Answer", "Medium"),

    (118, "1011. Capacity To Ship Packages Within D Days", "LeetCode",
     "A conveyor belt has packages with weights weights[i] that must be shipped in order within days days. Each day we load the ship with packages up to its maximum weight capacity. Return the least weight capacity of the ship that will ship all packages within days days.\n\nConstraints:\n• 1 <= days <= weights.length <= 5 * 10^4\n• 1 <= weights[i] <= 500\nExpected Complexity: Time O(n log(sum)), Space O(1)",
     "Example 1:\nInput: weights = [1,2,3,4,5,6,7,8,9,10], days = 5\nOutput: 15\nExplanation: Day 1:[1..5], Day 2:[6,7], Day 3:[8], Day 4:[9], Day 5:[10].\n\nExample 2:\nInput: weights = [3,2,2,4,1,4], days = 3\nOutput: 6\nExplanation: [3,2], [2,4], [1,4] fits capacity 6.",
     "Amazon, Google, Meta, Uber, Flipkart", "Binary Search on Answer", "Medium"),

    (119, "410. Split Array Largest Sum", "LeetCode",
     "Given an integer array nums and an integer k, split nums into k non-empty contiguous subarrays such that the largest sum of any subarray is minimized. Return the minimized largest sum.\n\nConstraints:\n• 1 <= nums.length <= 1000\n• 1 <= k <= min(50, nums.length)\nExpected Complexity: Time O(n log(sum)), Space O(1)",
     "Example 1:\nInput: nums = [7, 2, 5, 10, 8], k = 2\nOutput: 18\nExplanation: Split into [7, 2, 5] (sum 14) and [10, 8] (sum 18).\n\nExample 2:\nInput: nums = [1, 2, 3, 4, 5], k = 2\nOutput: 9\nExplanation: Split into [1, 2, 3] and [4, 5].",
     "Google, Amazon, Meta, ByteDance, Microsoft", "Binary Search on Answer, Dynamic Programming", "Hard"),

    (120, "74. Search a 2D Matrix", "LeetCode",
     "You are given an m x n integer matrix where each row is sorted in non-decreasing order and the first integer of each row is greater than the last integer of the previous row. Given an integer target, return true if target is in matrix, or false otherwise in O(log(m * n)) time.\n\nConstraints:\n• 1 <= m, n <= 100\n• -10^4 <= matrix[i][j], target <= 10^4\nExpected Complexity: Time O(log(m * n)), Space O(1)",
     "Example 1:\nInput: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3\nOutput: true\nExplanation: 3 is located at row 0, col 1.\n\nExample 2:\nInput: matrix = same, target = 13\nOutput: false\nExplanation: 13 is not in the matrix.",
     "Amazon, Microsoft, Meta, Google, Apple, Adobe", "Binary Search, Matrix", "Medium"),

    (121, "540. Single Element in a Sorted Array", "LeetCode",
     "You are given a sorted array consisting of only integers where every element appears exactly twice, except for one element which appears exactly once. Return the single element in O(log n) time and O(1) space.\n\nConstraints:\n• 1 <= nums.length <= 10^5\n• 0 <= nums[i] <= 10^5\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: nums = [1, 1, 2, 3, 3, 4, 4, 8, 8]\nOutput: 2\nExplanation: 2 is the only element appearing once.\n\nExample 2:\nInput: nums = [3, 3, 7, 7, 10, 11, 11]\nOutput: 10\nExplanation: Parity of pair indices flips after 10.",
     "Amazon, Google, Meta, Microsoft, Flipkart", "Binary Search", "Medium"),

    (122, "1482. Minimum Number of Days to Make m Bouquets", "LeetCode",
     "Given an integer array bloomDay, an integer m, and an integer k. You want to make m bouquets using k adjacent bloomed flowers each. Flower i blooms on day bloomDay[i]. Return the minimum number of days to wait to make m bouquets, or -1 if impossible.\n\nConstraints:\n• 1 <= bloomDay.length <= 10^5\n• 1 <= m, k <= 10^6\nExpected Complexity: Time O(n log(max day)), Space O(1)",
     "Example 1:\nInput: bloomDay = [1, 10, 3, 10, 2], m = 3, k = 1\nOutput: 3\nExplanation: On day 3, flowers at indices 0, 2, 4 have bloomed.\n\nExample 2:\nInput: bloomDay = [7, 7, 7, 7, 12, 7, 7], m = 2, k = 3\nOutput: 12\nExplanation: Need day 12 to form two adjacent groups of 3.",
     "Google, Amazon, Flipkart, PhonePe", "Binary Search on Answer", "Medium"),

    (123, "378. Kth Smallest Element in a Sorted Matrix", "LeetCode",
     "Given an n x n matrix where each of the rows and columns is sorted in ascending order, return the kth smallest element in the matrix.\n\nConstraints:\n• 1 <= n <= 300\n• 1 <= k <= n^2\nExpected Complexity: Time O(n log(max - min)), Space O(1)",
     "Example 1:\nInput: matrix = [[1, 5, 9], [10, 11, 13], [12, 13, 15]], k = 8\nOutput: 13\nExplanation: Sorted elements are [1,5,9,10,11,12,13,13,15]; 8th is 13.\n\nExample 2:\nInput: matrix = [[-5]], k = 1\nOutput: -5\nExplanation: Single element.",
     "Meta, Amazon, Google, Microsoft, Twitter", "Binary Search, Matrix, Heap", "Medium"),

    (124, "Allocate Minimum Pages (Book Allocation Problem)", "GFG",
     "Given an array arr[] where arr[i] is the number of pages in the ith book, and k students. Assign contiguous books to each student so every student gets at least one book, minimizing the maximum number of pages assigned to any student. Return -1 if allocation is impossible.\n\nConstraints:\n• 1 <= n <= 10^6\n• 1 <= arr[i] <= 10^3\nExpected Complexity: Time O(n log(sum)), Space O(1)",
     "Example 1:\nInput: arr = [12, 34, 67, 90], k = 2\nOutput: 113\nExplanation: Allocate [12, 34, 67] (113 pages) and [90] (90 pages).\n\nExample 2:\nInput: arr = [15, 17, 20], k = 5\nOutput: -1\nExplanation: More students than books.",
     "Google, Amazon, Microsoft, Flipkart, Infosys, Codenation", "Binary Search on Answer", "Hard"),

    (125, "Aggressive Cows", "GFG",
     "You are given an array stalls[] representing positions of N stalls and an integer K representing the number of aggressive cows. Place K cows in stalls such that the minimum distance between any two cows is as large as possible. Return the largest minimum distance.\n\nConstraints:\n• 2 <= K <= N <= 10^5\n• 0 <= stalls[i] <= 10^9\nExpected Complexity: Time O(N log N + N log(max-min)), Space O(1)",
     "Example 1:\nInput: stalls = [1, 2, 4, 8, 9], K = 3\nOutput: 3\nExplanation: Place cows at stalls 1, 4, and 8 (or 9); min distance = 3.\n\nExample 2:\nInput: stalls = [10, 1, 2, 7, 5], K = 3\nOutput: 4\nExplanation: Place at 1, 5, 10; min distance = 4.",
     "Amazon, Google, Adobe, Flipkart, PhonePe, Samsung", "Binary Search on Answer, Greedy", "Medium"),

    (126, "Painter's Partition Problem", "GFG",
     "Dilpreet wants to paint n boards of lengths arr[0..n-1] using k painters. Each painter takes 1 unit of time to paint 1 unit of board and can only paint contiguous boards. Find the minimum time required to paint all boards.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= k <= 10^5\nExpected Complexity: Time O(n log(sum)), Space O(1)",
     "Example 1:\nInput: arr = [5, 10, 30, 20, 15], k = 3\nOutput: 35\nExplanation: Partitions [5,10,20? No, contiguous: [5,10], [30], [20,15]] -> max 35.\n\nExample 2:\nInput: arr = [10, 20, 30, 40], k = 2\nOutput: 60\nExplanation: [10, 20, 30] (60) and [40] (40).",
     "Google, Amazon, Microsoft, Codenation, Infosys", "Binary Search on Answer", "Hard"),

    (127, "K-th Element of Two Sorted Arrays", "GFG",
     "Given two sorted arrays a[] and b[] of sizes n and m, and an integer k, find the element that would be at the kth position (1-based) of the final merged sorted array in logarithmic time.\n\nConstraints:\n• 1 <= n, m <= 10^6\n• 1 <= k <= n + m\nExpected Complexity: Time O(log(min(n, m))), Space O(1)",
     "Example 1:\nInput: a = [2, 3, 6, 7, 9], b = [1, 4, 8, 10], k = 5\nOutput: 6\nExplanation: Merged array is [1, 2, 3, 4, 6, 7, 8, 9, 10]; 5th element is 6.\n\nExample 2:\nInput: a = [100, 112, 256, 349, 770], b = [72, 86, 113, 119, 265, 445, 892], k = 7\nOutput: 256\nExplanation: 7th element in merged sorted order is 256.",
     "Flipkart, Microsoft, Amazon, Google, Goldman Sachs", "Binary Search, Divide & Conquer", "Medium"),

    (128, "Median in a Row-Wise Sorted Matrix", "GFG",
     "Given a row-wise sorted matrix of size R x C where both R and C are always odd, find the median of the matrix without flattening and sorting all elements.\n\nConstraints:\n• 1 <= R, C <= 400\n• 1 <= matrix[i][j] <= 2000\nExpected Complexity: Time O(R * log(C) * log(max-min)), Space O(1)",
     "Example 1:\nInput: matrix = [[1, 3, 5], [2, 6, 9], [3, 6, 9]]\nOutput: 5\nExplanation: Sorted elements [1, 2, 3, 3, 5, 6, 6, 9, 9]; median is 5.\n\nExample 2:\nInput: matrix = [[1], [2], [3]]\nOutput: 2\nExplanation: Median of [1, 2, 3] is 2.",
     "Amazon, Google, Microsoft, Flipkart, Media.net", "Binary Search, Matrix", "Hard"),

    (129, "Minimize Max Distance to Gas Station", "GFG",
     "We have a horizontal number line with N gas stations at sorted positions stations[i]. We add K more gas stations anywhere along the line so that D, the maximum distance between adjacent gas stations, is minimized. Return the smallest possible value of D accurate to 10^-6.\n\nConstraints:\n• 10 <= N <= 10^5\n• 1 <= K <= 10^5\nExpected Complexity: Time O(N log(range/eps)), Space O(1)",
     "Example 1:\nInput: stations = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], K = 9\nOutput: 0.50\nExplanation: Placing 1 station at each midpoint reduces max gap to 0.50.\n\nExample 2:\nInput: stations = [3, 6, 12, 19, 33, 44, 67, 72, 89, 95], K = 2\nOutput: 14.00\nExplanation: Place 2 stations inside the largest gaps (23 and 17).",
     "Google, Amazon, Uber, Rubrik", "Binary Search on Answer, Heap", "Hard"),

    (130, "Square Root of a Number (Floor)", "GFG",
     "Given a positive integer n, find the square root of n. If n is not a perfect square, return floor(sqrt(n)) without using built-in sqrt() function.\n\nConstraints:\n• 1 <= n <= 10^9\nExpected Complexity: Time O(log n), Space O(1)",
     "Example 1:\nInput: n = 11\nOutput: 3\nExplanation: sqrt(11) ≈ 3.316, floor is 3.\n\nExample 2:\nInput: n = 16\nOutput: 4\nExplanation: 4 * 4 = 16.",
     "Amazon, Microsoft, Flipkart, Accolite, Infosys, TCS", "Binary Search, Math", "Easy"),

    (131, "Row with Maximum Number of 1s", "GFG",
     "Given a boolean 2D array of n x m dimensions where each row is sorted (0s followed by 1s), find the 0-based index of the first row that has the maximum number of 1s. Return -1 if no 1 exists.\n\nConstraints:\n• 1 <= n, m <= 10^3\nExpected Complexity: Time O(n + m), Space O(1)",
     "Example 1:\nInput: arr = [[0,1,1,1], [0,0,1,1], [1,1,1,1], [0,0,0,0]]\nOutput: 2\nExplanation: Row 2 has four 1s.\n\nExample 2:\nInput: arr = [[0,0], [1,1]]\nOutput: 1\nExplanation: Row 1 has two 1s.",
     "Amazon, Microsoft, Snapdeal, Paytm, Zoho", "Binary Search, Matrix, Two Pointers", "Medium"),

    (132, "Minion Chef and Bananas (MINEAT)", "CodeChef",
     "Minion Chef has N piles of bananas with A[i] bananas in the ith pile and H hours to eat them all. Each hour he chooses one pile and eats up to K bananas from it. Find the minimum integer K so he finishes all piles within H hours.\n\nConstraints:\n• 1 <= N <= 10^5\n• N <= H <= 10^9\nExpected Complexity: Time O(N log(max A)), Space O(1)",
     "Example 1:\nInput: N = 3, H = 3, A = [1, 2, 3]\nOutput: 3\nExplanation: Must finish each pile in 1 hour, so K = 3.\n\nExample 2:\nInput: N = 4, H = 5, A = [4, 3, 2, 7]\nOutput: 4\nExplanation: Hours needed at K=4: 1 + 1 + 1 + 2 = 5 <= 5.",
     "Amazon, Flipkart, Directi, CodeNation", "Binary Search on Answer", "Medium"),

    (133, "Stacks (STACKS - Longest Non-Decreasing Pile Placement)", "CodeChef",
     "You are given a sequence of N disk radii. Process disks sequentially: place each disk on top of the existing stack whose top disk has the strictly smallest radius greater than the current disk; if none exists, start a new stack. Print the number of stacks and their top disk radii.\n\nConstraints:\n• 1 <= N <= 10^5\n• 1 <= A[i] <= 10^9\nExpected Complexity: Time O(N log N), Space O(N)",
     "Example 1:\nInput: A = [3, 4, 5, 1, 1, 2]\nOutput: 3 stacks: [1, 1, 2]\nExplanation: Uses upper_bound binary search on sorted stack tops.\n\nExample 2:\nInput: A = [3, 2, 9, 5, 2, 9, 4, 14, 7, 10]\nOutput: 5 stacks: [2, 2, 4, 7, 10]\nExplanation: Greedy placement via binary search.",
     "Google, Directi, Media.net, PhonePe", "Binary Search, Greedy", "Medium"),

    (134, "670D2. Magic Powder - 2", "Codeforces",
     "Apollinaria needs a[i] grams of ingredient i to bake one cookie and currently has b[i] grams of each of the n ingredients, plus k grams of magic powder that can transform into any ingredient. Find the maximum number of cookies she can bake.\n\nConstraints:\n• 1 <= n <= 10^5\n• 1 <= k, a[i], b[i] <= 10^9\nExpected Complexity: Time O(n log(2*10^9)), Space O(1)",
     "Example 1:\nInput: n = 3, k = 1, a = [2, 1, 4], b = [11, 3, 16]\nOutput: 4\nExplanation: Need 1 extra gram of ingredient 2 to make 4 cookies.\n\nExample 2:\nInput: n = 4, k = 3, a = [4, 3, 5, 6], b = [11, 12, 14, 20]\nOutput: 3\nExplanation: 3 cookies need [12, 9, 15, 18]; deficit = 1 + 0 + 1 + 0 = 2 <= 3.",
     "Google, Amazon, Uber, Rubrik, Sprinklr", "Binary Search on Answer", "Medium"),

    (135, "371C. Hamburgers", "Codeforces",
     "Polycarpus has a recipe string made of 'B' (bread), 'S' (sausage), and 'C' (cheese). He has initial stock (nb, ns, nc), shop prices (pb, ps, pc), and r rubles. Calculate the maximum number of hamburgers he can make.\n\nConstraints:\n• 1 <= |recipe| <= 100\n• 1 <= r <= 10^12\nExpected Complexity: Time O(log(10^13)), Space O(1)",
     "Example 1:\nInput: recipe = \"BBBSSC\", stock = (6, 4, 1), price = (1, 2, 3), r = 4\nOutput: 2\nExplanation: For 2 burgers need (6, 4, 2); buy 1 cheese for 3 rubles <= 4.\n\nExample 2:\nInput: recipe = \"BBC\", stock = (1, 10, 1), price = (1, 10, 1), r = 21\nOutput: 7\nExplanation: Binary search on burger count up to 10^13.",
     "Google, Meta, Directi, CodeNation", "Binary Search on Answer", "Medium"),

    (136, "78. Subsets", "LeetCode",
     "Given an integer array nums of unique elements, return all possible subsets (the power set). The solution set must not contain duplicate subsets and may be returned in any order.\n\nConstraints:\n• 1 <= nums.length <= 10\n• -10 <= nums[i] <= 10\nExpected Complexity: Time O(n * 2^n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 3]\nOutput: [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]\nExplanation: 2^3 = 8 subsets generated via recursion/bitmask.\n\nExample 2:\nInput: nums = [0]\nOutput: [[], [0]]\nExplanation: Two subsets.",
     "Meta, Amazon, Google, Microsoft, Apple, Bloomberg", "Recursion, Backtracking, Bit Manipulation", "Medium"),

    (137, "90. Subsets II (With Duplicates)", "LeetCode",
     "Given an integer array nums that may contain duplicates, return all possible subsets (the power set) without any duplicate subsets.\n\nConstraints:\n• 1 <= nums.length <= 10\n• -10 <= nums[i] <= 10\nExpected Complexity: Time O(n * 2^n), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 2]\nOutput: [[], [1], [1,2], [1,2,2], [2], [2,2]]\nExplanation: Duplicate subsets like another [1, 2] are skipped after sorting.\n\nExample 2:\nInput: nums = [0]\nOutput: [[], [0]]\nExplanation: Only two unique subsets.",
     "Amazon, Meta, Microsoft, Google, Adobe", "Backtracking, Recursion", "Medium"),

    (138, "39. Combination Sum", "LeetCode",
     "Given an array of distinct integers candidates and a target integer target, return a list of all unique combinations of candidates where the chosen numbers sum to target. The same number may be chosen an unlimited number of times.\n\nConstraints:\n• 1 <= candidates.length <= 30\n• 2 <= candidates[i] <= 40\n• 1 <= target <= 40\nExpected Complexity: Time O(2^target), Space O(target)",
     "Example 1:\nInput: candidates = [2, 3, 6, 7], target = 7\nOutput: [[2, 2, 3], [7]]\nExplanation: 2+2+3=7 and 7=7.\n\nExample 2:\nInput: candidates = [2, 3, 5], target = 8\nOutput: [[2,2,2,2], [2,3,3], [3,5]]\nExplanation: Three distinct multisets sum to 8.",
     "Amazon, Meta, Airbnb, Microsoft, Google, Apple", "Backtracking, Recursion", "Medium"),

    (139, "40. Combination Sum II", "LeetCode",
     "Given a collection of candidate numbers (candidates) and a target number (target), find all unique combinations in candidates where the candidate numbers sum to target. Each number in candidates may only be used once in the combination.\n\nConstraints:\n• 1 <= candidates.length <= 100\n• 1 <= target <= 30\nExpected Complexity: Time O(2^n), Space O(n)",
     "Example 1:\nInput: candidates = [10, 1, 2, 7, 6, 1, 5], target = 8\nOutput: [[1,1,6], [1,2,5], [1,7], [2,6]]\nExplanation: Sort array and skip duplicates at the same recursion depth.\n\nExample 2:\nInput: candidates = [2, 5, 2, 1, 2], target = 5\nOutput: [[1,2,2], [5]]\nExplanation: Two unique combinations.",
     "Amazon, Meta, Google, Microsoft, Snapchat", "Backtracking, Recursion", "Medium"),

    (140, "46. Permutations", "LeetCode",
     "Given an array nums of distinct integers, return all possible permutations in any order.\n\nConstraints:\n• 1 <= nums.length <= 6\n• -10 <= nums[i] <= 10\nExpected Complexity: Time O(n * n!), Space O(n)",
     "Example 1:\nInput: nums = [1, 2, 3]\nOutput: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]\nExplanation: All 3! = 6 permutations.\n\nExample 2:\nInput: nums = [0, 1]\nOutput: [[0,1], [1,0]]\nExplanation: Both permutations of 2 elements.",
     "Microsoft, Amazon, Meta, Google, LinkedIn, Apple", "Backtracking, Recursion", "Medium"),

    (141, "51. N-Queens", "LeetCode",
     "The n-queens puzzle is the problem of placing n queens on an n x n chessboard such that no two queens attack each other (same row, column, or diagonal). Given an integer n, return all distinct solutions to the n-queens puzzle.\n\nConstraints:\n• 1 <= n <= 9\nExpected Complexity: Time O(n!), Space O(n^2)",
     "Example 1:\nInput: n = 4\nOutput: [[\".Q..\",\"...Q\",\"Q...\",\"..Q.\"], [\"..Q.\",\"Q...\",\"...Q\",\".Q..\"]]\nExplanation: There exist two distinct solutions for 4-queens.\n\nExample 2:\nInput: n = 1\nOutput: [[\"Q\"]]\nExplanation: Single queen on 1x1 board.",
     "Amazon, Microsoft, Google, Meta, Apple, Adobe, Flipkart", "Backtracking, Recursion", "Hard"),

    (142, "37. Sudoku Solver", "LeetCode",
     "Write a program to solve a 9x9 Sudoku puzzle by filling the empty cells ('.'). Each digit 1-9 must occur exactly once in each row, each column, and each of the nine 3x3 sub-boxes. Guaranteed unique solution.\n\nConstraints:\n• board.length == 9, board[i].length == 9\nExpected Complexity: Time O(9^empty), Space O(1) recursion stack",
     "Example 1:\nInput: Standard 9x9 partially filled Sudoku board with '.' for empty cells\nOutput: Completely filled valid 9x9 board\nExplanation: Backtrack trying digits 1-9 using row/col/box bitmasks.\n\nExample 2:\nInput: Hard 17-clue valid Sudoku grid\nOutput: Unique solved 9x9 board\nExplanation: Pruning with bitsets solves in milliseconds.",
     "Microsoft, Amazon, Google, Uber, Meta, Oracle", "Backtracking, Hash Set, Bitmask", "Hard"),

    (143, "131. Palindrome Partitioning", "LeetCode",
     "Given a string s, partition s such that every substring of the partition is a palindrome. Return all possible palindrome partitioning of s.\n\nConstraints:\n• 1 <= s.length <= 16\n• Lowercase English letters\nExpected Complexity: Time O(n * 2^n), Space O(n)",
     "Example 1:\nInput: s = \"aab\"\nOutput: [[\"a\", \"a\", \"b\"], [\"aa\", \"b\"]]\nExplanation: Both partitions consist exclusively of palindromes.\n\nExample 2:\nInput: s = \"a\"\nOutput: [[\"a\"]]\nExplanation: Single character is a palindrome.",
     "Amazon, Google, Meta, Microsoft, Bloomberg", "Backtracking, Dynamic Programming, Strings", "Medium"),

    (144, "22. Generate Parentheses", "LeetCode",
     "Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.\n\nConstraints:\n• 1 <= n <= 8\nExpected Complexity: Time O(4^n / sqrt(n)) Catalan, Space O(n)",
     "Example 1:\nInput: n = 3\nOutput: [\"((()))\",\"(()())\",\"(())()\",\"()(())\",\"()()()\"]\nExplanation: All 5 valid combinations for 3 pairs.\n\nExample 2:\nInput: n = 1\nOutput: [\"()\"]\nExplanation: Only one valid pair.",
     "Amazon, Meta, Google, Microsoft, Apple, Uber, Adobe", "Backtracking, Recursion, Strings", "Medium"),

    (145, "17. Letter Combinations of a Phone Number", "LeetCode",
     "Given a string containing digits from 2-9 inclusive, return all possible letter combinations that the number could represent on a classic telephone keypad (2->abc, 3->def, ..., 9->wxyz).\n\nConstraints:\n• 0 <= digits.length <= 4\nExpected Complexity: Time O(4^n * n), Space O(n)",
     "Example 1:\nInput: digits = \"23\"\nOutput: [\"ad\",\"ae\",\"af\",\"bd\",\"be\",\"bf\",\"cd\",\"ce\",\"cf\"]\nExplanation: Cartesian product of {a,b,c} and {d,e,f}.\n\nExample 2:\nInput: digits = \"\"\nOutput: []\nExplanation: Empty input returns empty list.",
     "Amazon, Meta, Google, Microsoft, Apple, Uber", "Backtracking, Strings", "Medium"),

    (146, "79. Word Search", "LeetCode",
     "Given an m x n grid of characters board and a string word, return true if word exists in the grid. The word can be constructed from sequentially adjacent horizontal or vertical cells without reusing the same cell twice.\n\nConstraints:\n• 1 <= m, n <= 6\n• 1 <= word.length <= 15\nExpected Complexity: Time O(m * n * 3^L), Space O(L)",
     "Example 1:\nInput: board = [[\"A\",\"B\",\"C\",\"E\"],[\"S\",\"F\",\"C\",\"S\"],[\"A\",\"D\",\"E\",\"E\"]], word = \"ABCCED\"\nOutput: true\nExplanation: Path A(0,0)->B(0,1)->C(0,2)->C(1,2)->E(2,2)->D(2,1).\n\nExample 2:\nInput: board = same, word = \"ABCB\"\nOutput: false\nExplanation: Cannot reuse cell (0,1).",
     "Amazon, Meta, Microsoft, Google, Bloomberg, Apple, Uber", "Backtracking, DFS, Matrix", "Medium"),

    (147, "60. Permutation Sequence (Kth Permutation)", "LeetCode",
     "The set [1, 2, 3, ..., n] contains a total of n! unique permutations listed in lexicographical order. Given n and k, return the kth permutation sequence directly without generating all permutations.\n\nConstraints:\n• 1 <= n <= 9\n• 1 <= k <= n!\nExpected Complexity: Time O(n^2), Space O(n)",
     "Example 1:\nInput: n = 3, k = 3\nOutput: \"213\"\nExplanation: Order: 123, 132, 213, 231, 312, 321 -> 3rd is \"213\".\n\nExample 2:\nInput: n = 4, k = 9\nOutput: \"2314\"\nExplanation: Using factorial number system picks digits 2, 3, 1, 4.",
     "Google, Amazon, Microsoft, Meta, Twitter", "Math, Recursion, Factoradic", "Hard"),

    (148, "Rat in a Maze Problem - I", "GFG",
     "Consider a rat placed at (0, 0) in a square matrix mat[][] of order n x n where 1 means open and 0 means blocked. Find all possible paths (using 'D', 'L', 'R', 'U') to reach destination (n-1, n-1) without visiting any cell more than once. Return paths in lexicographically increasing order.\n\nConstraints:\n• 2 <= n <= 5\n• mat[i][j] is 0 or 1\nExpected Complexity: Time O(4^(n^2)), Space O(n^2)",
     "Example 1:\nInput: mat = [[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]]\nOutput: [\"DDRDRR\", \"DRDDRR\"]\nExplanation: Two valid paths reach (3, 3).\n\nExample 2:\nInput: mat = [[1,0],[1,0]]\nOutput: []\nExplanation: Destination cell is blocked.",
     "Amazon, Microsoft, MakeMyTrip, Flipkart, Infosys", "Backtracking, DFS, Matrix", "Medium"),

    (149, "M-Coloring Problem", "GFG",
     "Given an undirected graph with V vertices and E edges, and an integer M, determine if the graph can be colored with at most M colors such that no two adjacent vertices of the graph are colored with the same color.\n\nConstraints:\n• 1 <= V <= 20\n• 1 <= M <= V\nExpected Complexity: Time O(M^V), Space O(V)",
     "Example 1:\nInput: V = 4, M = 3, edges = [(0,1),(1,2),(2,3),(3,0),(0,2)]\nOutput: true\nExplanation: Assign colors [1, 2, 3, 2]; no adjacent vertices match.\n\nExample 2:\nInput: V = 3, M = 2, edges = [(0,1),(1,2),(0,2)]\nOutput: false\nExplanation: Triangle (K3) requires at least 3 colors.",
     "Amazon, Microsoft, Google, Directi, Samsung", "Backtracking, Graphs", "Medium"),

    (150, "Tower of Hanoi", "GFG",
     "You are given n disks stacked on rod 1 (from_rod) in increasing size top-to-bottom. Move all n disks to rod 3 (to_rod) using rod 2 (aux_rod) such that only one disk moves at a time and no larger disk sits on a smaller disk. Return total moves required.\n\nConstraints:\n• 0 <= n <= 16\nExpected Complexity: Time O(2^n), Space O(n)",
     "Example 1:\nInput: n = 2\nOutput: 3\nExplanation: Move disk 1 to aux, disk 2 to target, disk 1 to target.\n\nExample 2:\nInput: n = 3\nOutput: 7\nExplanation: Minimum moves = 2^n - 1 = 7.",
     "Microsoft, Amazon, Flipkart, Infosys, TCS, Wipro", "Recursion", "Medium"),
]

with open("/tmp/batch_2.json", "w") as f:
    json.dump(batch_2, f)
print(f"Saved batch_2 with {len(batch_2)} problems.")
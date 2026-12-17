import { Injectable } from '@nestjs/common';
import type { CodeLanguageKey } from '@prepforge/shared';

function cleanJavaSolution(code: string): string {
  return code.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
}

function cleanPhpCode(code: string): string {
  return code
    .replace(/^\s*<\?(?:php)?/i, '')
    .replace(/\?>\s*$/i, '')
    .trim();
}

function cleanGoCode(code: string): string {
  return code.replace(/^\s*package\s+main\s*/m, '').trim();
}

@Injectable()
export class CodeHarnessService {
  /**
   * Detects if user supplied a full standalone program (with main entrypoint)
   * when testing custom stdin on a problem page.
   */
  hasStandaloneEntrypoint(language: CodeLanguageKey, sourceCode: string): boolean {
    switch (language) {
      case 'c':
      case 'cpp':
        return /\bint\s+main\s*\(/.test(sourceCode);
      case 'java':
        return /\bclass\s+Main\b/.test(sourceCode) && /\bstatic\s+void\s+main\s*\(/.test(sourceCode);
      case 'python':
        return /if\s+__name__\s*==\s*['"]__main__['"]/.test(sourceCode);
      case 'javascript':
      case 'typescript':
        return /\bfunction\s+main\s*\(/.test(sourceCode) && !/\bfunction\s+(twoSum|reverseString|missingNumber|maxSubArray|isValid|search|hasCycle|lowestCommonAncestor|dijkstra)\s*\(/.test(sourceCode);
      case 'csharp':
        return /\bstatic\s+void\s+Main\s*\(/.test(sourceCode);
      case 'go':
        return /\bfunc\s+main\s*\(/.test(sourceCode);
      case 'php':
        return !/\bclass\s+Solution\b/.test(sourceCode);
      case 'rust':
        return /\bfn\s+main\s*\(/.test(sourceCode);
      default:
        return false;
    }
  }

  wrapForProblem(
    problemKey: string,
    language: CodeLanguageKey,
    userCode: string,
  ): string {
    switch (problemKey) {
      case 'two_sum':
        return this.buildTwoSum(language, userCode);
      case 'reverse_string':
        return this.buildReverseString(language, userCode);
      case 'missing_number':
        return this.buildMissingNumber(language, userCode);
      case 'max_sub_array':
        return this.buildMaxSubArray(language, userCode);
      case 'is_valid':
        return this.buildIsValid(language, userCode);
      case 'search_rotated':
        return this.buildSearchRotated(language, userCode);
      case 'has_cycle':
        return this.buildHasCycle(language, userCode);
      case 'lca_bst':
        return this.buildLcaBst(language, userCode);
      case 'dijkstra':
        return this.buildDijkstra(language, userCode);
      default:
        return userCode;
    }
  }

  private buildTwoSum(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdlib.h>

${userCode}

int main() {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;
    int* nums = (int*)malloc(sizeof(int) * (n > 0 ? n : 1));
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    int target = 0;
    scanf("%d", &target);
    int returnSize = 0;
    int* ans = twoSum(nums, n, target, &returnSize);
    if (ans && returnSize >= 2) {
        printf("[%d,%d]\\n", ans[0], ans[1]);
        free(ans);
    } else {
        printf("[]\\n");
    }
    free(nums);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

${userCode}

int main() {
    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target = 0;
    cin >> target;
    Solution sol;
    vector<int> ans = sol.twoSum(nums, target);
    cout << "[";
    for (size_t i = 0; i < ans.size(); i++) {
        if (i) cout << ",";
        cout << ans[i];
    }
    cout << "]\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        int[] ans = new Solution().twoSum(nums, target);
        if (ans == null) ans = new int[0];
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < ans.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(ans[i]);
        }
        sb.append("]");
        System.out.println(sb.toString());
    }
}`;
      case 'python':
        return `import sys, json
from typing import List, Optional

${userCode}

if __name__ == "__main__":
    tokens = sys.stdin.read().strip().split()
    if tokens:
        n = int(tokens[0])
        nums = [int(x) for x in tokens[1:1+n]]
        target = int(tokens[1+n])
        ans = Solution().twoSum(nums, target)
        print(json.dumps(ans if ans is not None else [], separators=(",", ":")))`;
      case 'javascript':
        return `const fs = require('fs');

${userCode}

const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nums = tokens.slice(1, 1 + n).map(Number);
  const target = Number(tokens[1 + n]);
  const ans = twoSum(nums, target);
  console.log(JSON.stringify(ans ?? []));
}`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');

${userCode}

const tokens: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nums = tokens.slice(1, 1 + n).map(Number);
  const target = Number(tokens[1 + n]);
  const ans = twoSum(nums, target);
  console.log(JSON.stringify(ans ?? []));
}`;
      case 'csharp':
        return `using System;
using System.Collections.Generic;

${userCode}

class Program {
    static void Main() {
        string raw = Console.In.ReadToEnd();
        string[] tokens = raw.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int n = int.Parse(tokens[0]);
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = int.Parse(tokens[1 + i]);
        int target = int.Parse(tokens[1 + n]);
        int[] ans = new Solution().TwoSum(nums, target) ?? new int[0];
        Console.WriteLine("[" + string.Join(",", ans) + "]");
    }
}`;
      case 'go':
        return `package main

import (
    "fmt"
)

${cleanGoCode(userCode)}

func main() {
    var n int
    if _, err := fmt.Scan(&n); err != nil {
        return
    }
    nums := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Scan(&nums[i])
    }
    var target int
    fmt.Scan(&target)
    ans := twoSum(nums, target)
    fmt.Print("[")
    for i, v := range ans {
        if i > 0 {
            fmt.Print(",")
        }
        fmt.Print(v)
    }
    fmt.Println("]")
}`;
      case 'php':
        return `<?php
${cleanPhpCode(userCode)}

$tokens = preg_split('/\\s+/', trim(stream_get_contents(STDIN)));
if (count($tokens) > 0 && $tokens[0] !== '') {
    $n = intval($tokens[0]);
    $nums = array_map('intval', array_slice($tokens, 1, $n));
    $target = intval($tokens[1 + $n]);
    $sol = new Solution();
    $ans = $sol->twoSum($nums, $target);
    echo json_encode(array_values($ans ?? []));
}
?>`;
      case 'rust':
        return `use std::io::{self, Read};

struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = match it.next() {
        Some(v) => v.parse().unwrap(),
        None => return,
    };
    let mut nums = Vec::with_capacity(n);
    for _ in 0..n {
        nums.push(it.next().unwrap().parse::<i32>().unwrap());
    }
    let target: i32 = it.next().unwrap().parse().unwrap();
    let ans = Solution::two_sum(nums, target);
    let parts: Vec<String> = ans.iter().map(|x| x.to_string()).collect();
    println!("[{}]", parts.join(","));
}`;
    }
  }

  private buildReverseString(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <string.h>

${userCode}

int main() {
    char buf[65536];
    if (!fgets(buf, sizeof(buf), stdin)) return 0;
    size_t len = strlen(buf);
    while (len > 0 && (buf[len - 1] == '\\n' || buf[len - 1] == '\\r')) {
        buf[--len] = '\\0';
    }
    reverseString(buf, (int)len);
    printf("%s\\n", buf);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
#include <string>
using namespace std;

${userCode}

int main() {
    string line;
    if (!getline(cin, line)) return 0;
    if (!line.empty() && line.back() == '\\r') line.pop_back();
    vector<char> s(line.begin(), line.end());
    Solution().reverseString(s);
    cout << string(s.begin(), s.end()) << "\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.hasNextLine() ? sc.nextLine() : "";
        char[] arr = line.toCharArray();
        new Solution().reverseString(arr);
        System.out.println(new String(arr));
    }
}`;
      case 'python':
        return `import sys

${userCode}

if __name__ == "__main__":
    line = sys.stdin.readline().rstrip("\\r\\n")
    chars = list(line)
    res = Solution().reverseString(chars)
    if isinstance(res, list):
        chars = res
    print("".join(chars))`;
      case 'javascript':
        return `const fs = require('fs');

${userCode}

const line = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');
const chars = line.split('');
const res = reverseString(chars);
console.log((Array.isArray(res) ? res : chars).join(''));`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');

${userCode}

const line: string = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');
const chars: string[] = line.split('');
reverseString(chars);
console.log(chars.join(''));`;
      case 'csharp':
        return `using System;

${userCode}

class Program {
    static void Main() {
        string line = Console.ReadLine() ?? "";
        char[] chars = line.ToCharArray();
        new Solution().ReverseString(chars);
        Console.WriteLine(new string(chars));
    }
}`;
      case 'go':
        return `package main

import (
    "bufio"
    "fmt"
    "os"
    "strings"
)

${cleanGoCode(userCode)}

func main() {
    reader := bufio.NewReader(os.Stdin)
    line, _ := reader.ReadString('\\n')
    line = strings.TrimRight(line, "\\r\\n")
    b := []byte(line)
    reverseString(b)
    fmt.Println(string(b))
}`;
      case 'php':
        return `<?php
${cleanPhpCode(userCode)}

$line = rtrim(stream_get_contents(STDIN), "\\r\\n");
$chars = $line === '' ? [] : str_split($line);
$sol = new Solution();
$sol->reverseString($chars);
echo implode('', $chars);
?>`;
      case 'rust':
        return `use std::io::{self, Read};

struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let trimmed = input.trim_end_matches(&['\\r', '\\n'][..]);
    let mut chars: Vec<char> = trimmed.chars().collect();
    Solution::reverse_string(&mut chars);
    let out: String = chars.into_iter().collect();
    println!("{}", out);
}`;
    }
  }

  private buildIntArrayToInt(
    fnJs: string,
    fnCpp: string,
    fnCs: string,
    fnRust: string,
    lang: CodeLanguageKey,
    userCode: string,
  ): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdlib.h>

${userCode}

int main() {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;
    int* nums = (int*)malloc(sizeof(int) * (n > 0 ? n : 1));
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d\\n", ${fnJs}(nums, n));
    free(nums);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

${userCode}

int main() {
    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << Solution().${fnCpp}(nums) << "\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(new Solution().${fnJs}(nums));
    }
}`;
      case 'python':
        return `import sys
from typing import List

${userCode}

if __name__ == "__main__":
    tokens = sys.stdin.read().strip().split()
    if tokens:
        n = int(tokens[0])
        nums = [int(x) for x in tokens[1:1+n]]
        print(Solution().${fnJs}(nums))`;
      case 'javascript':
        return `const fs = require('fs');

${userCode}

const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nums = tokens.slice(1, 1 + n).map(Number);
  console.log(${fnJs}(nums));
}`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');

${userCode}

const tokens: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nums = tokens.slice(1, 1 + n).map(Number);
  console.log(${fnJs}(nums));
}`;
      case 'csharp':
        return `using System;

${userCode}

class Program {
    static void Main() {
        string raw = Console.In.ReadToEnd();
        string[] tokens = raw.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int n = int.Parse(tokens[0]);
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = int.Parse(tokens[1 + i]);
        Console.WriteLine(new Solution().${fnCs}(nums));
    }
}`;
      case 'go':
        return `package main

import "fmt"

${cleanGoCode(userCode)}

func main() {
    var n int
    if _, err := fmt.Scan(&n); err != nil {
        return
    }
    nums := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Scan(&nums[i])
    }
    fmt.Println(${fnJs}(nums))
}`;
      case 'php':
        return `<?php
${cleanPhpCode(userCode)}

$tokens = preg_split('/\\s+/', trim(stream_get_contents(STDIN)));
if (count($tokens) > 0 && $tokens[0] !== '') {
    $n = intval($tokens[0]);
    $nums = array_map('intval', array_slice($tokens, 1, $n));
    echo (new Solution())->${fnJs}($nums);
}
?>`;
      case 'rust':
        return `use std::io::{self, Read};

struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = match it.next() { Some(v) => v.parse().unwrap(), None => return };
    let mut nums = Vec::with_capacity(n);
    for _ in 0..n { nums.push(it.next().unwrap().parse::<i32>().unwrap()); }
    println!("{}", Solution::${fnRust}(nums));
}`;
    }
  }

  private buildMissingNumber(lang: CodeLanguageKey, userCode: string): string {
    return this.buildIntArrayToInt(
      'missingNumber',
      'missingNumber',
      'MissingNumber',
      'missing_number',
      lang,
      userCode,
    );
  }

  private buildMaxSubArray(lang: CodeLanguageKey, userCode: string): string {
    return this.buildIntArrayToInt(
      'maxSubArray',
      'maxSubArray',
      'MaxSubArray',
      'max_sub_array',
      lang,
      userCode,
    );
  }

  private buildIsValid(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <stdlib.h>

${userCode}

int main() {
    char buf[65536];
    if (!fgets(buf, sizeof(buf), stdin)) buf[0] = '\\0';
    size_t len = strlen(buf);
    while (len > 0 && (buf[len - 1] == '\\n' || buf[len - 1] == '\\r')) buf[--len] = '\\0';
    printf("%s\\n", isValid(buf) ? "true" : "false");
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <string>
#include <stack>
#include <unordered_map>
using namespace std;

${userCode}

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\\r') s.pop_back();
    cout << (Solution().isValid(s) ? "true" : "false") << "\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        System.out.println(new Solution().isValid(s) ? "true" : "false");
    }
}`;
      case 'python':
        return `import sys

${userCode}

if __name__ == "__main__":
    s = sys.stdin.readline().rstrip("\\r\\n")
    print("true" if Solution().isValid(s) else "false")`;
      case 'javascript':
        return `const fs = require('fs');

${userCode}

const s = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');
console.log(isValid(s) ? 'true' : 'false');`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');

${userCode}

const s: string = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');
console.log(isValid(s) ? 'true' : 'false');`;
      case 'csharp':
        return `using System;
using System.Collections.Generic;

${userCode}

class Program {
    static void Main() {
        string s = Console.ReadLine() ?? "";
        Console.WriteLine(new Solution().IsValid(s) ? "true" : "false");
    }
}`;
      case 'go':
        return `package main

import (
    "bufio"
    "fmt"
    "os"
    "strings"
)

${cleanGoCode(userCode)}

func main() {
    reader := bufio.NewReader(os.Stdin)
    s, _ := reader.ReadString('\\n')
    s = strings.TrimRight(s, "\\r\\n")
    fmt.Println(isValid(s))
}`;
      case 'php':
        return `<?php
${cleanPhpCode(userCode)}

$s = rtrim(stream_get_contents(STDIN), "\\r\\n");
echo (new Solution())->isValid($s) ? 'true' : 'false';
?>`;
      case 'rust':
        return `use std::io::{self, Read};

struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let s = input.trim_end_matches(&['\\r', '\\n'][..]).to_string();
    println!("{}", Solution::is_valid(s));
}`;
    }
  }

  private buildSearchRotated(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdlib.h>

${userCode}

int main() {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;
    int* nums = (int*)malloc(sizeof(int) * (n > 0 ? n : 1));
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    int target = 0;
    scanf("%d", &target);
    printf("%d\\n", search(nums, n, target));
    free(nums);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
using namespace std;

${userCode}

int main() {
    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target = 0;
    cin >> target;
    cout << Solution().search(nums, target) << "\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        System.out.println(new Solution().search(nums, target));
    }
}`;
      case 'python':
        return `import sys
from typing import List

${userCode}

if __name__ == "__main__":
    tokens = sys.stdin.read().strip().split()
    if tokens:
        n = int(tokens[0])
        nums = [int(x) for x in tokens[1:1+n]]
        target = int(tokens[1+n])
        print(Solution().search(nums, target))`;
      case 'javascript':
        return `const fs = require('fs');

${userCode}

const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nums = tokens.slice(1, 1 + n).map(Number);
  const target = Number(tokens[1 + n]);
  console.log(search(nums, target));
}`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');

${userCode}

const tokens: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nums = tokens.slice(1, 1 + n).map(Number);
  const target = Number(tokens[1 + n]);
  console.log(search(nums, target));
}`;
      case 'csharp':
        return `using System;

${userCode}

class Program {
    static void Main() {
        string raw = Console.In.ReadToEnd();
        string[] tokens = raw.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int n = int.Parse(tokens[0]);
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = int.Parse(tokens[1 + i]);
        int target = int.Parse(tokens[1 + n]);
        Console.WriteLine(new Solution().Search(nums, target));
    }
}`;
      case 'go':
        return `package main

import "fmt"

${cleanGoCode(userCode)}

func main() {
    var n int
    if _, err := fmt.Scan(&n); err != nil {
        return
    }
    nums := make([]int, n)
    for i := 0; i < n; i++ {
        fmt.Scan(&nums[i])
    }
    var target int
    fmt.Scan(&target)
    fmt.Println(search(nums, target))
}`;
      case 'php':
        return `<?php
${cleanPhpCode(userCode)}

$tokens = preg_split('/\\s+/', trim(stream_get_contents(STDIN)));
if (count($tokens) > 0 && $tokens[0] !== '') {
    $n = intval($tokens[0]);
    $nums = array_map('intval', array_slice($tokens, 1, $n));
    $target = intval($tokens[1 + $n]);
    echo (new Solution())->search($nums, $target);
}
?>`;
      case 'rust':
        return `use std::io::{self, Read};

struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = match it.next() { Some(v) => v.parse().unwrap(), None => return };
    let mut nums = Vec::with_capacity(n);
    for _ in 0..n { nums.push(it.next().unwrap().parse::<i32>().unwrap()); }
    let target: i32 = it.next().unwrap().parse().unwrap();
    println!("{}", Solution::search(nums, target));
}`;
    }
  }

  private buildHasCycle(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
struct ListNode { int val; struct ListNode *next; };

${userCode}

int main() {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;
    struct ListNode** nodes = n > 0 ? (struct ListNode**)malloc(sizeof(struct ListNode*) * n) : NULL;
    for (int i = 0; i < n; i++) {
        nodes[i] = (struct ListNode*)malloc(sizeof(struct ListNode));
        scanf("%d", &nodes[i]->val);
        nodes[i]->next = NULL;
        if (i > 0) nodes[i - 1]->next = nodes[i];
    }
    int pos = -1;
    scanf("%d", &pos);
    if (n > 0 && pos >= 0 && pos < n) nodes[n - 1]->next = nodes[pos];
    printf("%s\\n", hasCycle(n > 0 ? nodes[0] : NULL) ? "true" : "false");
    for (int i = 0; i < n; i++) free(nodes[i]);
    free(nodes);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
using namespace std;
struct ListNode { int val; ListNode *next; ListNode(int x) : val(x), next(nullptr) {} };

${userCode}

int main() {
    int n = 0;
    if (!(cin >> n)) return 0;
    vector<ListNode*> nodes(n);
    for (int i = 0; i < n; i++) {
        int v; cin >> v;
        nodes[i] = new ListNode(v);
        if (i > 0) nodes[i - 1]->next = nodes[i];
    }
    int pos = -1;
    cin >> pos;
    if (n > 0 && pos >= 0 && pos < n) nodes[n - 1]->next = nodes[pos];
    cout << (Solution().hasCycle(n > 0 ? nodes[0] : nullptr) ? "true" : "false") << "\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;
class ListNode { int val; ListNode next; ListNode(int x) { val = x; } }

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        ListNode[] nodes = new ListNode[n];
        for (int i = 0; i < n; i++) {
            nodes[i] = new ListNode(sc.nextInt());
            if (i > 0) nodes[i - 1].next = nodes[i];
        }
        int pos = sc.nextInt();
        if (n > 0 && pos >= 0 && pos < n) nodes[n - 1].next = nodes[pos];
        System.out.println(new Solution().hasCycle(n > 0 ? nodes[0] : null) ? "true" : "false");
    }
}`;
      case 'python':
        return `import sys

class ListNode:
    def __init__(self, x):
        self.val = x
        self.next = None

${userCode}

if __name__ == "__main__":
    tokens = sys.stdin.read().strip().split()
    if tokens:
        n = int(tokens[0])
        nodes = [ListNode(int(tokens[1 + i])) for i in range(n)]
        for i in range(1, n):
            nodes[i - 1].next = nodes[i]
        pos = int(tokens[1 + n])
        if n > 0 and 0 <= pos < n:
            nodes[-1].next = nodes[pos]
        print("true" if Solution().hasCycle(nodes[0] if n > 0 else None) else "false")`;
      case 'javascript':
        return `const fs = require('fs');
function ListNode(val, next) { this.val = val; this.next = next ?? null; }

${userCode}

const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nodes = [];
  for (let i = 0; i < n; i++) {
    nodes.push(new ListNode(Number(tokens[1 + i])));
    if (i > 0) nodes[i - 1].next = nodes[i];
  }
  const pos = Number(tokens[1 + n]);
  if (n > 0 && pos >= 0 && pos < n) nodes[n - 1].next = nodes[pos];
  console.log(hasCycle(n > 0 ? nodes[0] : null) ? 'true' : 'false');
}`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');
class ListNode { val: number; next: ListNode | null; constructor(val = 0, next: ListNode | null = null) { this.val = val; this.next = next; } }

${userCode}

const tokens: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  const nodes: ListNode[] = [];
  for (let i = 0; i < n; i++) {
    nodes.push(new ListNode(Number(tokens[1 + i])));
    if (i > 0) nodes[i - 1].next = nodes[i];
  }
  const pos = Number(tokens[1 + n]);
  if (n > 0 && pos >= 0 && pos < n) nodes[n - 1].next = nodes[pos];
  console.log(hasCycle(n > 0 ? nodes[0] : null) ? 'true' : 'false');
}`;
      case 'csharp':
        return `using System;
public class ListNode { public int val; public ListNode next; public ListNode(int x) { val = x; } }

${userCode}

class Program {
    static void Main() {
        string raw = Console.In.ReadToEnd();
        string[] tokens = raw.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int n = int.Parse(tokens[0]);
        ListNode[] nodes = new ListNode[n];
        for (int i = 0; i < n; i++) {
            nodes[i] = new ListNode(int.Parse(tokens[1 + i]));
            if (i > 0) nodes[i - 1].next = nodes[i];
        }
        int pos = int.Parse(tokens[1 + n]);
        if (n > 0 && pos >= 0 && pos < n) nodes[n - 1].next = nodes[pos];
        Console.WriteLine(new Solution().HasCycle(n > 0 ? nodes[0] : null) ? "true" : "false");
    }
}`;
      case 'go':
        return `package main

import "fmt"
type ListNode struct { Val int; Next *ListNode }

${cleanGoCode(userCode)}

func main() {
    var n int
    if _, err := fmt.Scan(&n); err != nil { return }
    nodes := make([]*ListNode, n)
    for i := 0; i < n; i++ {
        var v int
        fmt.Scan(&v)
        nodes[i] = &ListNode{Val: v}
        if i > 0 { nodes[i-1].Next = nodes[i] }
    }
    var pos int
    fmt.Scan(&pos)
    if n > 0 && pos >= 0 && pos < n { nodes[n-1].Next = nodes[pos] }
    var head *ListNode
    if n > 0 { head = nodes[0] }
    fmt.Println(hasCycle(head))
}`;
      case 'php':
        return `<?php
class ListNode { public $val; public $next = null; function __construct($v) { $this->val = $v; } }
${cleanPhpCode(userCode)}

$tokens = preg_split('/\\s+/', trim(stream_get_contents(STDIN)));
if (count($tokens) > 0 && $tokens[0] !== '') {
    $n = intval($tokens[0]);
    $nodes = [];
    for ($i = 0; $i < $n; $i++) {
        $nodes[$i] = new ListNode(intval($tokens[1 + $i]));
        if ($i > 0) $nodes[$i - 1]->next = $nodes[$i];
    }
    $pos = intval($tokens[1 + $n]);
    if ($n > 0 && $pos >= 0 && $pos < $n) $nodes[$n - 1]->next = $nodes[$pos];
    echo (new Solution())->hasCycle($n > 0 ? $nodes[0] : null) ? 'true' : 'false';
}
?>`;
      case 'rust':
        return `use std::io::{self, Read};

pub struct ListNode {
    pub val: i32,
    pub next: Option<std::rc::Rc<std::cell::RefCell<ListNode>>>,
}
impl ListNode {
    pub fn new(val: i32) -> Self { Self { val, next: None } }
}
struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = match it.next() { Some(v) => v.parse().unwrap(), None => return };
    let mut nodes: Vec<std::rc::Rc<std::cell::RefCell<ListNode>>> = Vec::with_capacity(n);
    for _ in 0..n {
        let v: i32 = it.next().unwrap().parse().unwrap();
        nodes.push(std::rc::Rc::new(std::cell::RefCell::new(ListNode::new(v))));
    }
    for i in 1..n {
        nodes[i - 1].borrow_mut().next = Some(nodes[i].clone());
    }
    let pos: isize = it.next().unwrap().parse().unwrap();
    if n > 0 && pos >= 0 && (pos as usize) < n {
        nodes[n - 1].borrow_mut().next = Some(nodes[pos as usize].clone());
    }
    let head = if n > 0 { Some(nodes[0].clone()) } else { None };
    println!("{}", Solution::has_cycle(head));
}`;
    }
  }

  private buildLcaBst(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdlib.h>
struct TreeNode { int val; struct TreeNode *left; struct TreeNode *right; };
struct TreeNode* bstInsert(struct TreeNode* root, int val) {
    if (!root) {
        struct TreeNode* n = (struct TreeNode*)malloc(sizeof(struct TreeNode));
        n->val = val; n->left = n->right = NULL; return n;
    }
    if (val < root->val) root->left = bstInsert(root->left, val);
    else root->right = bstInsert(root->right, val);
    return root;
}
struct TreeNode* bstFind(struct TreeNode* root, int val) {
    while (root) {
        if (val < root->val) root = root->left;
        else if (val > root->val) root = root->right;
        else return root;
    }
    return NULL;
}

${userCode}

int main() {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;
    struct TreeNode* root = NULL;
    for (int i = 0; i < n; i++) { int v; scanf("%d", &v); root = bstInsert(root, v); }
    int pv = 0, qv = 0;
    scanf("%d %d", &pv, &qv);
    struct TreeNode* res = lowestCommonAncestor(root, bstFind(root, pv), bstFind(root, qv));
    if (res) printf("%d\\n", res->val);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
using namespace std;
struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode(int x): val(x), left(nullptr), right(nullptr) {} };
TreeNode* bstInsert(TreeNode* root, int val) {
    if (!root) return new TreeNode(val);
    if (val < root->val) root->left = bstInsert(root->left, val);
    else root->right = bstInsert(root->right, val);
    return root;
}
TreeNode* bstFind(TreeNode* root, int val) {
    while (root) {
        if (val < root->val) root = root->left;
        else if (val > root->val) root = root->right;
        else return root;
    }
    return nullptr;
}

${userCode}

int main() {
    int n = 0;
    if (!(cin >> n)) return 0;
    TreeNode* root = nullptr;
    for (int i = 0; i < n; i++) { int v; cin >> v; root = bstInsert(root, v); }
    int pv = 0, qv = 0; cin >> pv >> qv;
    TreeNode* res = Solution().lowestCommonAncestor(root, bstFind(root, pv), bstFind(root, qv));
    if (res) cout << res->val << "\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;
class TreeNode { int val; TreeNode left; TreeNode right; TreeNode(int x) { val = x; } }

${cleanJavaSolution(userCode)}

public class Main {
    static TreeNode insert(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        if (val < root.val) root.left = insert(root.left, val);
        else root.right = insert(root.right, val);
        return root;
    }
    static TreeNode find(TreeNode root, int val) {
        while (root != null) {
            if (val < root.val) root = root.left;
            else if (val > root.val) root = root.right;
            else return root;
        }
        return null;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        TreeNode root = null;
        for (int i = 0; i < n; i++) root = insert(root, sc.nextInt());
        TreeNode p = find(root, sc.nextInt());
        TreeNode q = find(root, sc.nextInt());
        TreeNode res = new Solution().lowestCommonAncestor(root, p, q);
        if (res != null) System.out.println(res.val);
    }
}`;
      case 'python':
        return `import sys

class TreeNode:
    def __init__(self, x):
        self.val = x
        self.left = None
        self.right = None

def bst_insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = bst_insert(root.left, val)
    else:
        root.right = bst_insert(root.right, val)
    return root

def bst_find(root, val):
    while root:
        if val < root.val:
            root = root.left
        elif val > root.val:
            root = root.right
        else:
            return root
    return None

${userCode}

if __name__ == "__main__":
    tokens = sys.stdin.read().strip().split()
    if tokens:
        n = int(tokens[0])
        root = None
        for x in tokens[1:1+n]:
            root = bst_insert(root, int(x))
        p = bst_find(root, int(tokens[1+n]))
        q = bst_find(root, int(tokens[2+n]))
        res = Solution().lowestCommonAncestor(root, p, q)
        if res is not None:
            print(res.val)`;
      case 'javascript':
        return `const fs = require('fs');
function TreeNode(val) { this.val = val; this.left = null; this.right = null; }
function insert(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insert(root.left, val);
  else root.right = insert(root.right, val);
  return root;
}
function find(root, val) {
  while (root) {
    if (val < root.val) root = root.left;
    else if (val > root.val) root = root.right;
    else return root;
  }
  return null;
}

${userCode}

const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  let root = null;
  for (let i = 0; i < n; i++) root = insert(root, Number(tokens[1 + i]));
  const res = lowestCommonAncestor(root, find(root, Number(tokens[1 + n])), find(root, Number(tokens[2 + n])));
  if (res) console.log(res.val);
}`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');
class TreeNode { val: number; left: TreeNode | null = null; right: TreeNode | null = null; constructor(val: number) { this.val = val; } }
function insert(root: TreeNode | null, val: number): TreeNode {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insert(root.left, val);
  else root.right = insert(root.right, val);
  return root;
}
function find(root: TreeNode | null, val: number): TreeNode | null {
  while (root) {
    if (val < root.val) root = root.left;
    else if (val > root.val) root = root.right;
    else return root;
  }
  return null;
}

${userCode}

const tokens: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]);
  let root: TreeNode | null = null;
  for (let i = 0; i < n; i++) root = insert(root, Number(tokens[1 + i]));
  const res = lowestCommonAncestor(root, find(root, Number(tokens[1 + n])), find(root, Number(tokens[2 + n])));
  if (res) console.log(res.val);
}`;
      case 'csharp':
        return `using System;
public class TreeNode { public int val; public TreeNode left; public TreeNode right; public TreeNode(int x) { val = x; } }

${userCode}

class Program {
    static TreeNode Insert(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        if (val < root.val) root.left = Insert(root.left, val);
        else root.right = Insert(root.right, val);
        return root;
    }
    static TreeNode Find(TreeNode root, int val) {
        while (root != null) {
            if (val < root.val) root = root.left;
            else if (val > root.val) root = root.right;
            else return root;
        }
        return null;
    }
    static void Main() {
        string raw = Console.In.ReadToEnd();
        string[] tokens = raw.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int n = int.Parse(tokens[0]);
        TreeNode root = null;
        for (int i = 0; i < n; i++) root = Insert(root, int.Parse(tokens[1 + i]));
        TreeNode res = new Solution().LowestCommonAncestor(root, Find(root, int.Parse(tokens[1 + n])), Find(root, int.Parse(tokens[2 + n])));
        if (res != null) Console.WriteLine(res.val);
    }
}`;
      case 'go':
        return `package main

import "fmt"
type TreeNode struct { Val int; Left *TreeNode; Right *TreeNode }

${cleanGoCode(userCode)}

func bstInsert(root *TreeNode, val int) *TreeNode {
    if root == nil { return &TreeNode{Val: val} }
    if val < root.Val { root.Left = bstInsert(root.Left, val) } else { root.Right = bstInsert(root.Right, val) }
    return root
}
func bstFind(root *TreeNode, val int) *TreeNode {
    for root != nil {
        if val < root.Val { root = root.Left } else if val > root.Val { root = root.Right } else { return root }
    }
    return nil
}
func main() {
    var n int
    if _, err := fmt.Scan(&n); err != nil { return }
    var root *TreeNode
    for i := 0; i < n; i++ { var v int; fmt.Scan(&v); root = bstInsert(root, v) }
    var pv, qv int
    fmt.Scan(&pv, &qv)
    res := lowestCommonAncestor(root, bstFind(root, pv), bstFind(root, qv))
    if res != nil { fmt.Println(res.Val) }
}`;
      case 'php':
        return `<?php
class TreeNode { public $val; public $left = null; public $right = null; function __construct($v) { $this->val = $v; } }
function bstInsert($root, $val) {
    if ($root === null) return new TreeNode($val);
    if ($val < $root->val) $root->left = bstInsert($root->left, $val);
    else $root->right = bstInsert($root->right, $val);
    return $root;
}
function bstFind($root, $val) {
    while ($root !== null) {
        if ($val < $root->val) $root = $root->left;
        elseif ($val > $root->val) $root = $root->right;
        else return $root;
    }
    return null;
}
${cleanPhpCode(userCode)}

$tokens = preg_split('/\\s+/', trim(stream_get_contents(STDIN)));
if (count($tokens) > 0 && $tokens[0] !== '') {
    $n = intval($tokens[0]);
    $root = null;
    for ($i = 0; $i < $n; $i++) $root = bstInsert($root, intval($tokens[1 + $i]));
    $res = (new Solution())->lowestCommonAncestor($root, bstFind($root, intval($tokens[1 + $n])), bstFind($root, intval($tokens[2 + $n])));
    if ($res !== null) echo $res->val;
}
?>`;
      case 'rust':
        return `use std::io::{self, Read};

pub struct TreeNode {
    pub val: i32,
    pub left: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>,
    pub right: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>,
}
impl TreeNode {
    pub fn new(val: i32) -> Self { Self { val, left: None, right: None } }
}
struct Solution;

${userCode}

fn bst_insert(root: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>, val: i32) -> Option<std::rc::Rc<std::cell::RefCell<TreeNode>>> {
    match root {
        None => Some(std::rc::Rc::new(std::cell::RefCell::new(TreeNode::new(val)))),
        Some(node) => {
            if val < node.borrow().val {
                let left = bst_insert(node.borrow().left.clone(), val);
                node.borrow_mut().left = left;
            } else {
                let right = bst_insert(node.borrow().right.clone(), val);
                node.borrow_mut().right = right;
            }
            Some(node)
        }
    }
}
fn bst_find(mut cur: Option<std::rc::Rc<std::cell::RefCell<TreeNode>>>, val: i32) -> Option<std::rc::Rc<std::cell::RefCell<TreeNode>>> {
    while let Some(node) = cur {
        let v = node.borrow().val;
        if val < v { cur = node.borrow().left.clone(); }
        else if val > v { cur = node.borrow().right.clone(); }
        else { return Some(node); }
    }
    None
}
fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = match it.next() { Some(v) => v.parse().unwrap(), None => return };
    let mut root = None;
    for _ in 0..n {
        let v: i32 = it.next().unwrap().parse().unwrap();
        root = bst_insert(root, v);
    }
    let pv: i32 = it.next().unwrap().parse().unwrap();
    let qv: i32 = it.next().unwrap().parse().unwrap();
    let res = Solution::lowest_common_ancestor(root.clone(), bst_find(root.clone(), pv), bst_find(root, qv));
    if let Some(node) = res {
        println!("{}", node.borrow().val);
    }
}`;
    }
  }

  private buildDijkstra(lang: CodeLanguageKey, userCode: string): string {
    switch (lang) {
      case 'c':
        return `#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

${userCode}

int main() {
    int n = 0, m = 0;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int (*edges)[3] = malloc(sizeof(int[3]) * (m > 0 ? m : 1));
    for (int i = 0; i < m; i++) scanf("%d %d %d", &edges[i][0], &edges[i][1], &edges[i][2]);
    int src = 0; scanf("%d", &src);
    int returnSize = 0;
    int* ans = dijkstra(n, m, edges, src, &returnSize);
    printf("[");
    for (int i = 0; i < returnSize; i++) {
        if (i) printf(",");
        int v = ans[i] >= 1000000000 ? -1 : ans[i];
        printf("%d", v);
    }
    printf("]\\n");
    free(ans);
    free(edges);
    return 0;
}`;
      case 'cpp':
        return `#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

${userCode}

int main() {
    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<vector<pair<int,int>>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v, w; cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    int src = 0; cin >> src;
    vector<int> ans = Solution().dijkstra(n, adj, src);
    cout << "[";
    for (size_t i = 0; i < ans.size(); i++) {
        if (i) cout << ",";
        cout << (ans[i] >= 1000000000 ? -1 : ans[i]);
    }
    cout << "]\\n";
    return 0;
}`;
      case 'java':
        return `import java.util.*;

${cleanJavaSolution(userCode)}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt(), m = sc.nextInt();
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < m; i++) {
            int u = sc.nextInt(), v = sc.nextInt(), w = sc.nextInt();
            adj.get(u).add(new int[]{v, w});
        }
        int src = sc.nextInt();
        int[] ans = new Solution().dijkstra(n, adj, src);
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < ans.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(ans[i] >= 1000000000 ? -1 : ans[i]);
        }
        sb.append("]");
        System.out.println(sb.toString());
    }
}`;
      case 'python':
        return `import sys, json, heapq, math
from typing import List

${userCode}

if __name__ == "__main__":
    tokens = sys.stdin.read().strip().split()
    if tokens:
        n, m = int(tokens[0]), int(tokens[1])
        adj = [[] for _ in range(n)]
        idx = 2
        for _ in range(m):
            u, v, w = int(tokens[idx]), int(tokens[idx+1]), int(tokens[idx+2])
            adj[u].append((v, w))
            idx += 3
        src = int(tokens[idx])
        ans = Solution().dijkstra(n, adj, src)
        norm = [-1 if (x == float('inf') or x >= 1000000000) else int(x) for x in ans]
        print(json.dumps(norm, separators=(",", ":")))`;
      case 'javascript':
        return `const fs = require('fs');

${userCode}

const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]), m = Number(tokens[1]);
  const adj = Array.from({ length: n }, () => []);
  let idx = 2;
  for (let i = 0; i < m; i++) {
    adj[Number(tokens[idx])].push([Number(tokens[idx + 1]), Number(tokens[idx + 2])]);
    idx += 3;
  }
  const src = Number(tokens[idx]);
  const ans = dijkstra(n, adj, src).map((x) => (!Number.isFinite(x) || x >= 1000000000 ? -1 : x));
  console.log(JSON.stringify(ans));
}`;
      case 'typescript':
        return `declare function require(name: string): any;
const fs = require('fs');

${userCode}

const tokens: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
if (tokens[0]) {
  const n = Number(tokens[0]), m = Number(tokens[1]);
  const adj: Array<Array<[number, number]>> = Array.from({ length: n }, () => []);
  let idx = 2;
  for (let i = 0; i < m; i++) {
    adj[Number(tokens[idx])].push([Number(tokens[idx + 1]), Number(tokens[idx + 2])]);
    idx += 3;
  }
  const src = Number(tokens[idx]);
  const ans = dijkstra(n, adj, src).map((x) => (!Number.isFinite(x) || x >= 1000000000 ? -1 : x));
  console.log(JSON.stringify(ans));
}`;
      case 'csharp':
        return `using System;
using System.Collections.Generic;

${userCode}

class Program {
    static void Main() {
        string raw = Console.In.ReadToEnd();
        string[] tokens = raw.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int n = int.Parse(tokens[0]), m = int.Parse(tokens[1]);
        var adj = new List<List<int[]>>();
        for (int i = 0; i < n; i++) adj.Add(new List<int[]>());
        int idx = 2;
        for (int i = 0; i < m; i++) {
            adj[int.Parse(tokens[idx])].Add(new int[] { int.Parse(tokens[idx + 1]), int.Parse(tokens[idx + 2]) });
            idx += 3;
        }
        int src = int.Parse(tokens[idx]);
        int[] ans = new Solution().Dijkstra(n, adj, src);
        for (int i = 0; i < ans.Length; i++) if (ans[i] >= 1000000000) ans[i] = -1;
        Console.WriteLine("[" + string.Join(",", ans) + "]");
    }
}`;
      case 'go':
        return `package main

import "fmt"

${cleanGoCode(userCode)}

func main() {
    var n, m int
    if _, err := fmt.Scan(&n, &m); err != nil { return }
    adj := make([][][2]int, n)
    for i := 0; i < m; i++ {
        var u, v, w int
        fmt.Scan(&u, &v, &w)
        adj[u] = append(adj[u], [2]int{v, w})
    }
    var src int
    fmt.Scan(&src)
    ans := dijkstra(n, adj, src)
    fmt.Print("[")
    for i, x := range ans {
        if i > 0 { fmt.Print(",") }
        if x >= 1000000000 { fmt.Print(-1) } else { fmt.Print(x) }
    }
    fmt.Println("]")
}`;
      case 'php':
        return `<?php
${cleanPhpCode(userCode)}

$tokens = preg_split('/\\s+/', trim(stream_get_contents(STDIN)));
if (count($tokens) > 0 && $tokens[0] !== '') {
    $n = intval($tokens[0]);
    $m = intval($tokens[1]);
    $adj = array_fill(0, $n, []);
    $idx = 2;
    for ($i = 0; $i < $m; $i++) {
        $adj[intval($tokens[$idx])][] = [intval($tokens[$idx+1]), intval($tokens[$idx+2])];
        $idx += 3;
    }
    $src = intval($tokens[$idx]);
    $ans = (new Solution())->dijkstra($n, $adj, $src);
    $norm = array_map(fn($x) => ($x >= 1000000000 || is_infinite($x)) ? -1 : intval($x), $ans);
    echo json_encode(array_values($norm));
}
?>`;
      case 'rust':
        return `use std::io::{self, Read};

struct Solution;

${userCode}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let n: usize = match it.next() { Some(v) => v.parse().unwrap(), None => return };
    let m: usize = it.next().unwrap().parse().unwrap();
    let mut adj: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n];
    for _ in 0..m {
        let u: usize = it.next().unwrap().parse().unwrap();
        let v: usize = it.next().unwrap().parse().unwrap();
        let w: i32 = it.next().unwrap().parse().unwrap();
        adj[u].push((v, w));
    }
    let src: usize = it.next().unwrap().parse().unwrap();
    let ans = Solution::dijkstra(n, adj, src);
    let parts: Vec<String> = ans.iter().map(|&x| if x >= 1000000000 { "-1".to_string() } else { x.to_string() }).collect();
    println!("[{}]", parts.join(","));
}`;
    }
  }
}

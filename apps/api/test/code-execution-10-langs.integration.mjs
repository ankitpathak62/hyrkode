/**
 * Live 10-Language Real Compiler & Guest Security Integration Suite
 * Exercises running API (http://localhost:4000/api/v1) + PostgreSQL + Redis + Judge0 CE.
 */
import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:4000/api/v1';

const HELLO_AND_STDIN = {
  c: {
    hello: '#include <stdio.h>\nint main(){ printf("Hello, PrepForge!"); return 0; }',
    echo: '#include <stdio.h>\nint main(){ int a,b; if(scanf("%d %d",&a,&b)==2) printf("%d",a+b); return 0; }',
    twoSum: 'int* twoSum(int* nums, int numsSize, int target, int* returnSize) { *returnSize = 2; int* res = (int*)malloc(8); for (int i=0;i<numsSize;i++) for (int j=i+1;j<numsSize;j++) if (nums[i]+nums[j]==target){ res[0]=i; res[1]=j; return res; } return res; }',
    compileErr: 'int main() { broken_syntax_here return 0; }',
    runtimeErr: '#include <stdlib.h>\nint main(){ abort(); return 0; }',
    tle: 'int main(){ while(1){} return 0; }',
    mle: '#include <stdlib.h>\n#include <string.h>\nint main(){ size_t n=400UL*1024*1024; char* p=malloc(n); if(p) memset(p,1,n); return 0; }',
  },
  cpp: {
    hello: '#include <iostream>\nusing namespace std;\nint main(){ cout << "Hello, PrepForge!"; return 0; }',
    echo: '#include <iostream>\nusing namespace std;\nint main(){ int a,b; if(cin >> a >> b) cout << (a+b); return 0; }',
    twoSum: 'class Solution { public: vector<int> twoSum(vector<int>& nums, int target) { unordered_map<int,int> m; for(int i=0;i<(int)nums.size();i++){ int d=target-nums[i]; if(m.count(d)) return {m[d], i}; m[nums[i]]=i; } return {}; } };',
    compileErr: 'int main() { missing_semicolon }',
    runtimeErr: '#include <cstdlib>\nint main(){ abort(); return 0; }',
    tle: 'int main(){ while(true){} return 0; }',
    mle: '#include <vector>\nint main(){ std::vector<char> v(400*1024*1024, 1); return v[0]; }',
  },
  java: {
    hello: 'public class Main { public static void main(String[] a){ System.out.print("Hello, PrepForge!"); } }',
    echo: 'import java.util.*; public class Main { public static void main(String[] a){ Scanner s=new Scanner(System.in); System.out.print(s.nextInt()+s.nextInt()); } }',
    twoSum: 'class Solution { public int[] twoSum(int[] nums, int target) { Map<Integer,Integer> m=new HashMap<>(); for(int i=0;i<nums.length;i++){ int d=target-nums[i]; if(m.containsKey(d)) return new int[]{m.get(d), i}; m.put(nums[i], i); } return new int[0]; } }',
    compileErr: 'public class Main { broken }',
    runtimeErr: 'public class Main { public static void main(String[] a){ throw new RuntimeException("boom"); } }',
    tle: 'public class Main { public static void main(String[] a){ while(true){} } }',
    mle: 'public class Main { public static void main(String[] a){ byte[] b = new byte[450 * 1024 * 1024]; System.out.println(b.length); } }',
  },
  python: {
    hello: 'print("Hello, PrepForge!", end="")',
    echo: 'import sys\na,b = map(int, sys.stdin.read().split())\nprint(a+b, end="")',
    twoSum: 'class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        seen = {}\n        for i, n in enumerate(nums):\n            if target - n in seen:\n                return [seen[target - n], i]\n            seen[n] = i\n        return []',
    compileErr: 'def broken(:\n    pass',
    runtimeErr: 'raise ZeroDivisionError("boom")',
    tle: 'while True:\n    pass',
    mle: 'x = bytearray(350 * 1024 * 1024)',
  },
  javascript: {
    hello: 'process.stdout.write("Hello, PrepForge!");',
    echo: 'const [a,b] = require("fs").readFileSync(0,"utf8").trim().split(/\\s+/).map(Number); process.stdout.write(String(a+b));',
    twoSum: 'function twoSum(nums, target) { const m = new Map(); for (let i = 0; i < nums.length; i++) { const d = target - nums[i]; if (m.has(d)) return [m.get(d), i]; m.set(nums[i], i); } return []; }',
    compileErr: 'function ( {',
    runtimeErr: 'throw new Error("boom");',
    tle: 'while (true) {}',
    mle: 'const a = Buffer.alloc(350 * 1024 * 1024, 1); console.log(a.length);',
  },
  typescript: {
    hello: 'const msg: string = "Hello, PrepForge!"; console.log(msg);',
    echo: 'declare function require(n:string):any;\nconst parts: number[] = require("fs").readFileSync(0,"utf8").trim().split(/\\s+/).map(Number);\nconsole.log(parts[0]! + parts[1]!);',
    twoSum: 'function twoSum(nums: number[], target: number): number[] { const m = new Map<number, number>(); for (let i = 0; i < nums.length; i++) { const d = target - nums[i]!; if (m.has(d)) return [m.get(d)!, i]; m.set(nums[i]!, i); } return []; }',
    compileErr: 'const x: number = "not a number";',
    runtimeErr: 'throw new Error("ts boom");',
    tle: 'while (true) {}',
    mle: 'const a: Uint8Array = new Uint8Array(450 * 1024 * 1024); a.fill(1); console.log(a.length);',
  },
  csharp: {
    hello: 'using System; class Program { static void Main() { Console.Write("Hello, PrepForge!"); } }',
    echo: 'using System; class Program { static void Main() { var t = Console.In.ReadToEnd().Trim().Split(); Console.Write(int.Parse(t[0]) + int.Parse(t[1])); } }',
    twoSum: 'public class Solution { public int[] TwoSum(int[] nums, int target) { var m = new Dictionary<int, int>(); for (int i = 0; i < nums.Length; i++) { int d = target - nums[i]; if (m.ContainsKey(d)) return new int[] { m[d], i }; m[nums[i]] = i; } return new int[0]; } }',
    compileErr: 'using System; class Program { static void Main() { broken } }',
    runtimeErr: 'using System; class Program { static void Main() { throw new Exception("cs boom"); } }',
    tle: 'using System; class Program { static void Main() { while (true) {} } }',
    mle: 'using System; class Program { static void Main() { byte[] b = new byte[450 * 1024 * 1024]; for (int i = 0; i < b.Length; i += 4096) b[i] = 1; Console.WriteLine(b[0]); } }',
  },
  go: {
    hello: 'package main\nimport "fmt"\nfunc main(){ fmt.Print("Hello, PrepForge!") }',
    echo: 'package main\nimport "fmt"\nfunc main(){ var a,b int; fmt.Scan(&a,&b); fmt.Print(a+b) }',
    twoSum: 'func twoSum(nums []int, target int) []int { m := map[int]int{}; for i, n := range nums { if j, ok := m[target-n]; ok { return []int{j, i} }; m[n] = i }; return []int{} }',
    compileErr: 'package main\nfunc main(){ undefined_sym }',
    runtimeErr: 'package main\nfunc main(){ panic("go boom") }',
    tle: 'package main\nfunc main(){ for {} }',
    mle: 'package main\nimport "fmt"\nfunc main(){ b := make([]byte, 450*1024*1024); for i := 0; i < len(b); i += 4096 { b[i] = 1 }; fmt.Println(b[0]) }',
  },
  php: {
    hello: '<?php echo "Hello, PrepForge!"; ?>',
    echo: '<?php $t = preg_split("/\\s+/", trim(stream_get_contents(STDIN))); echo intval($t[0]) + intval($t[1]); ?>',
    twoSum: 'class Solution { function twoSum($nums, $target) { $m = []; foreach ($nums as $i => $n) { $d = $target - $n; if (array_key_exists($d, $m)) return [$m[$d], $i]; $m[$n] = $i; } return []; } }',
    compileErr: '<?php function broken( { ?>',
    runtimeErr: '<?php throw new Exception("php boom"); ?>',
    tle: '<?php while (true) {} ?>',
    mle: '<?php $s = str_repeat("a", 350 * 1024 * 1024); echo strlen($s); ?>',
  },
  rust: {
    hello: 'fn main(){ print!("Hello, PrepForge!"); }',
    echo: 'use std::io::Read; fn main(){ let mut s=String::new(); std::io::stdin().read_to_string(&mut s).unwrap(); let v:Vec<i64>=s.split_whitespace().map(|x|x.parse().unwrap()).collect(); print!("{}", v[0]+v[1]); }',
    twoSum: 'use std::collections::HashMap;\nimpl Solution {\n    pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n        let mut m = HashMap::new();\n        for (i, &n) in nums.iter().enumerate() {\n            if let Some(&j) = m.get(&(target - n)) { return vec![j as i32, i as i32]; }\n            m.insert(n, i);\n        }\n        vec![]\n    }\n}',
    compileErr: 'fn main(){ let x: i32 = "bad"; }',
    runtimeErr: 'fn main(){ panic!("rust boom"); }',
    tle: 'fn main(){ loop {} }',
    mle: 'fn main(){ let mut v = vec![1u8; 350 * 1024 * 1024]; v[0] = 2; println!("{} {}", v.len(), v[350 * 1024 * 1024 - 1]); }',
  },
};

async function jsonReq(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, opts);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

async function run() {
  console.log('1. Checking Guest Access vs Protected Execution (HTTP 401)...');
  const langsRes = await jsonReq('/code/languages');
  assert.equal(langsRes.status, 200);
  assert.equal(langsRes.json.data.length, 10);
  const order = langsRes.json.data.map((l) => l.key);
  assert.deepEqual(order, [
    'c', 'cpp', 'java', 'python', 'javascript',
    'typescript', 'csharp', 'go', 'php', 'rust',
  ]);
  console.log('   Languages in exact order:', langsRes.json.data.map((l) => `${l.displayName}(${l.compilerVersion})`).join(', '));

  const guestRun = await jsonReq('/code/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'python', sourceCode: 'print(1)' }),
  });
  assert.equal(guestRun.status, 401);
  assert.equal(guestRun.json.success, false);
  assert.equal(guestRun.json.code, 'AUTHENTICATION_REQUIRED');

  const guestSubmit = await jsonReq('/code/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionSlug: 'two-sum-indices', language: 'python', sourceCode: 'print(1)' }),
  });
  assert.equal(guestSubmit.status, 401);

  const guestAttempt = await jsonReq('/practice/questions/two-sum-indices/attempt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'python', submittedCode: 'class Solution: pass' }),
  });
  assert.equal(guestAttempt.status, 401);

  const guestPractice = await jsonReq('/practice/questions/two-sum-indices');
  assert.equal(guestPractice.status, 200);
  assert.equal(Object.keys(guestPractice.json.data.starterCode).length, 10);

  const guestWallet = await jsonReq('/wallet');
  assert.equal(guestWallet.status, 401);
  assert.equal(guestWallet.json.code, 'AUTHENTICATION_REQUIRED');

  console.log('2. Registering/logging in test runner user...');
  const email = `runner_${Date.now()}@prepforge.local`;
  const username = `runner_${Date.now()}`.slice(0, 20);
  const reg = await jsonReq('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      username,
      fullName: 'Compiler Runner',
      password: 'StrongPassword123!',
    }),
  });
  assert.equal(reg.status, 201);
  const setCookie = reg.headers.getSetCookie ? reg.headers.getSetCookie() : [reg.headers.get('set-cookie')].filter(Boolean);
  const cookieHeader = setCookie.map((c) => c.split(';')[0]).join('; ');
  assert.ok(cookieHeader.includes('pf_access_token='));

  // Test oversized payload rejection
  const oversized = await jsonReq('/code/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
    body: JSON.stringify({ language: 'python', sourceCode: 'a'.repeat(70000) }),
  });
  assert.equal(oversized.status, 400);

  // Test invalid/expired token rejection
  const badToken = await jsonReq('/code/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: 'pf_access_token=expired.jwt.token' },
    body: JSON.stringify({ language: 'python', sourceCode: 'print(1)' }),
  });
  assert.equal(badToken.status, 401);

  console.log('3. Executing all 10 languages against real compilers & Judge0 CE...');
  const report = [];
  for (const lang of order) {
    const spec = HELLO_AND_STDIN[lang];
    const authHeaders = { 'Content-Type': 'application/json', Cookie: cookieHeader };

    // A) Hello World + Empty Input
    const rHello = await jsonReq('/code/run?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ language: lang, sourceCode: spec.hello, customInput: '' }),
    });
    assert.equal(rHello.status, 201, `${lang} hello HTTP failed`);
    assert.equal(rHello.json.data.status, 'ACCEPTED', `${lang} hello status: ${rHello.json.data.status}`);
    assert.ok((rHello.json.data.stdout || '').includes('Hello, PrepForge!'), `${lang} stdout: ${rHello.json.data.stdout}`);

    // B) Stdin / Stdout
    const rStdin = await jsonReq('/code/run?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ language: lang, sourceCode: spec.echo, customInput: '17 25\n' }),
    });
    assert.equal(rStdin.json.data.status, 'ACCEPTED', `${lang} stdin failed: ${rStdin.json.data.stderr}`);
    assert.equal((rStdin.json.data.stdout || '').trim(), '42', `${lang} stdin expected 42`);

    // C) Multi-testcase Submit Solution on Two Sum (6 cases, 4 hidden)
    const rSubmit = await jsonReq('/code/submit?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        questionSlug: 'two-sum-indices',
        language: lang,
        sourceCode: spec.twoSum,
      }),
    });
    assert.equal(rSubmit.status, 201, `${lang} submit HTTP failed`);
    assert.equal(
      rSubmit.json.data.status,
      'ACCEPTED',
      `${lang} twoSum failed: ${rSubmit.json.data.compileOutput || rSubmit.json.data.stderr || rSubmit.json.data.stdout}`,
    );
    assert.equal(rSubmit.json.data.passedCount, 6);
    assert.equal(rSubmit.json.data.totalCount, 6);
    for (const tc of rSubmit.json.data.testResults) {
      if (tc.isHidden) {
        assert.equal(tc.input, undefined, `${lang} leaked hidden input`);
        assert.equal(tc.expectedOutput, undefined, `${lang} leaked hidden expectedOutput`);
      }
    }

    // D) Compilation / Syntax Error
    const rCe = await jsonReq('/code/run?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ language: lang, sourceCode: spec.compileErr }),
    });
    assert.ok(
      ['COMPILATION_ERROR', 'RUNTIME_ERROR'].includes(rCe.json.data.status),
      `${lang} compileErr unexpected status ${rCe.json.data.status}`,
    );

    // E) Runtime Error
    const rRe = await jsonReq('/code/run?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ language: lang, sourceCode: spec.runtimeErr }),
    });
    assert.equal(rRe.json.data.status, 'RUNTIME_ERROR', `${lang} runtimeErr got ${rRe.json.data.status}`);

    // F) Infinite Loop -> TLE
    const rTle = await jsonReq('/code/run?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ language: lang, sourceCode: spec.tle }),
    });
    assert.equal(rTle.json.data.status, 'TIME_LIMIT_EXCEEDED', `${lang} TLE got ${rTle.json.data.status}`);

    // G) Memory Limit Exceeded (or OOM runtime error)
    const rMle = await jsonReq('/code/run?wait=true', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ language: lang, sourceCode: spec.mle }),
    });
    assert.ok(
      ['MEMORY_LIMIT_EXCEEDED', 'RUNTIME_ERROR'].includes(rMle.json.data.status),
      `${lang} MLE unexpected status ${rMle.json.data.status}`,
    );

    report.push({
      lang,
      hello: rHello.json.data.status,
      stdin: rStdin.json.data.status,
      twoSum: `${rSubmit.json.data.status} (${rSubmit.json.data.passedCount}/${rSubmit.json.data.totalCount})`,
      compileErr: rCe.json.data.status,
      runtimeErr: rRe.json.data.status,
      tle: rTle.json.data.status,
      mle: rMle.json.data.status,
    });
    console.log(`   [PASS] ${lang}: hello=${rHello.json.data.status}, stdin=42, twoSum=6/6, ce=${rCe.json.data.status}, re=${rRe.json.data.status}, tle=${rTle.json.data.status}, mle=${rMle.json.data.status}`);
  }

  console.log('4. Verifying submission history and permanent wallet reward deduplication...');
  const hist = await jsonReq('/code/submissions/history?questionSlug=two-sum-indices', {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(hist.status, 200);
  assert.ok(hist.json.data.length >= 10);

  const walletAfter10Langs = await jsonReq('/wallet', {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(walletAfter10Langs.status, 200);
  assert.equal(walletAfter10Langs.json.data.availableBalance, 10, 'Solving Easy problem across all 10 languages must award 10 points ONCE');
  assert.equal(walletAfter10Langs.json.data.totalEarned, 10);
  assert.equal(walletAfter10Langs.json.data.rewardedQuestionsCount, 1);

  const walletTxs = await jsonReq('/wallet/transactions', {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(walletTxs.status, 200);
  assert.equal(walletTxs.json.data.length, 1);
  assert.equal(walletTxs.json.data[0].points, 10);
  assert.equal(walletTxs.json.data[0].type, 'CODING_REWARD');

  // Verify persistence across logout & fresh login
  await jsonReq('/auth/logout', { method: 'POST', headers: { Cookie: cookieHeader } });
  const relogin = await jsonReq('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'StrongPassword123!' }),
  });
  assert.equal(relogin.status, 200);
  const reloginCookies = relogin.headers.getSetCookie
    ? relogin.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
    : cookieHeader;
  const walletAfterLogin = await jsonReq('/wallet', {
    headers: { Cookie: reloginCookies },
  });
  assert.equal(walletAfterLogin.status, 200);
  assert.equal(walletAfterLogin.json.data.availableBalance, 10);

  console.log(`   History rows returned: ${hist.json.data.length}; Permanent Wallet Balance: ${walletAfterLogin.json.data.availableBalance} pts (awarded once across all 10 languages & preserved across logout/login)`);
  console.log('ALL 10 LANGUAGES, GUEST GATING & WALLET CHECKS PASSED!');
}

run().catch((err) => {
  console.error('INTEGRATION TEST FAILED:', err);
  process.exit(1);
});

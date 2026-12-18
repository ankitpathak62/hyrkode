# Hyrkode | Project audit aur Hostinger KVM 2 capacity

**18 December 2026 · Local working tree · Git base `6566015`**  
Scope mein student web, admin, NestJS API, shared schemas, PostgreSQL, Redis, Python service, deployment files aur local performance checks hain. Logo aur mobile fixes ke baad ka snapshot use hua. Audit ke dauran scoring, accounts ya production configuration change nahi kiye.

## Pehle kya decide karein

- **Normal browsing ke liye 50–100 active learners** ka initial planning range rakhein. Is model mein ek learner har 10 seconds par ek page action karta hai. 100 ka matlab 100 requests ek hi millisecond mein aana nahi hai.
- **Timed exams aur reward-linked assessments ko abhi reliable na maanein.** Local fixture mein sabhi 6 published mocks ke late, ungraded drafts ko full marks mile. 1,562 coding problems mein 1,553 ke paas sirf sample cases hain.
- **Pehla performance fix Google company detail hai.** Ek open par 1,200 questions aur 947,312 bytes JSON aaye. UI pehle 20 rows dikhati hai. Isi endpoint ko 20 baar ek saath request karne par local p95 616 ms tha.
- **Deployment se pehle** production admin guard, account-specific cache, mock ownership aur content permissions verify karein. Local password-free admin user ke kehne par unchanged hai.

## Server aur capacity

[Hostinger India ke KVM 2 plan](https://www.hostinger.com/in/vps-hosting) par 2 vCPU, 8 GB RAM, 100 GB NVMe aur 8 TB bandwidth listed hain. 100 GB disk hai. Concurrent capacity ke liye CPU time, database queries, user actions, queue aur third-party quota matter karte hain.

### Planning model

Ek VPS par reverse proxy, ek Next.js production process, ek NestJS process, PostgreSQL aur Redis assume kiye hain. Judge0 aur model inference remote hain. Hostinger par deployment ya benchmark nahi hua. Neeche diye estimates admission planning ke liye hain, verified maximum ya SLA nahi hain.

| Scenario | Initial planning range | Calculation / limitation |
|---|---:|---|
| Normal reading, practice, company browsing | **50–100 active users** | 2 API reads/action × 1 action/10 s × 50–100 = 10–20 API reads/s |
| Fast navigation with the same page mix | **25–50 active users** | 1 action/5 s × 2 reads = 0.4 reads/s/user at the same 10–20 reads/s budget |
| Everyone opens a large company page together | **5, 10, 20** ko separate staging steps rakhein | Local 20-way Google burst crossed 500 ms p95. KVM 2 par 20 simultaneous heavy opens ka promise nahi hai |
| Mock exams | **Capacity unverified** | 50 candidates typing 3 characters/s could send 150 autosaves/s. Current writes aur deadline submission ka staging test zaroori hai |
| Coding submissions | **Capacity unverified** | Actual remote Judge0 quota, case count, execution time and queue depth chahiye. 10 learners × 5 cases ek saath submit karein to 50 case executions ho sakte hain |
| AI interview | **Live capacity unverified** | API key absent. Current limit 12 turns/minute per observed IP. Real concurrency provider RPM, token quota aur turn frequency par depend karti hai. Guided practice alag hai |

**Estimate ka basis.** 100 virtual users ke one-minute test mein Nest process ne 24.203 CPU-seconds liye for 1,200 requests, roughly 20 ms API CPU per read. 60 reads/s ke short run mein API ne 10 seconds mein 12.375 CPU-seconds liye. PostgreSQL, SSR, TLS, Redis aur slow requests ke liye headroom rakhne ke liye 10–20 reads/s ko initial operating target maana hai. Yeh conservative engineering choice hai. Host CPU aur VPS vCPU equal assume nahi kiye. Postgres processes badalte rahe, isliye unke summed CPU deltas ko projection mein use nahi kiya. Registered accounts ya idle tabs ka count is benchmark se derive nahi hota.

### Local test evidence

Windows · Intel Core i7-12650H · 16 logical processors · 15.65 GiB RAM · Node 22.14 · development Nest API over loopback · PostgreSQL database 17 MB, max_connections 100, shared_buffers 128 MB · Redis healthy. Dataset mein 4 user accounts, 176 companies, 1,797 verified questions aur 6 published mock tests the. Database mein 100 real accounts create nahi kiye. Anonymous synthetic learner keys use hue.

**A. Fixed request rate.** 10 warm-up requests exclude kiye. Har step 10 seconds tha. GET only, response body aur JSON data check kiya. Maximum 20 pending requests allowed, koi request skip nahi hui. p95 woh waqt hai jiske andar 95% requests complete hui.

| Target reads/s | Successful | Errors | p50 ms | p95 ms | p99 ms | Peak in flight |
|---:|---:|---:|---:|---:|---:|---:|
| 10 | 100 | 0 | 12 | 107 | 123 | 2 |
| 20 | 200 | 0 | 10 | 114 | 130 | 2 |
| 40 | 400 | 0 | 11 | 118 | 138 | 3 |
| 60 | 600 | 0 | 10 | 120 | 145 | 4 |

One request per route per round under `/api/v1/` in this order. `practice/questions?limit=20&page=1`, `practice/categories`, `practice/filters`, `practice/progress`, `companies?limit=24&page=1`, `companies/google`, `dashboard/overview`, `search?q=google`, `practice/questions/two-sum-indices`, `companies/mock-tests`. Repeated reads benefit from warm caches. 60 reads/s is the highest short step tried, not a measured saturation point.

**B. Simulated page actions.** Users start evenly across 10 seconds. Each repeats once per 10 seconds and moves to the next page group. Group 1 runs the four practice list reads together. Group 2 runs company list, categories and filters together. Groups 3–5 are question detail, Google detail and dashboard overview. Action timing waits for the last API response in its group.

| Users | Duration | Actions | API reads | Errors | API p95 | Action p95 | Action max |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 25 | 20 s | 50 | 100 | 0 | 92 ms | 112 ms | 132 ms |
| 50 | 20 s | 100 | 200 | 0 | 107 ms | 116 ms | 147 ms |
| 100 | 20 s | 200 | 400 | 0 | 99 ms | 115 ms | 122 ms |
| 100 | 60 s | 600 | 1,200 | 0 | 94 ms | 104 ms | 144 ms |

Peak outstanding reads was 4 even at 100 paced users. Isliye separate burst test kiya.

**C. Google detail burst.** Har row mein same instant par ek GET per user, ek burst only. Small samples ko directional samjhein.

| Simultaneous requests | Errors | p50 | p95 | Slowest |
|---:|---:|---:|---:|---:|
| 5 | 0 | 192 ms | 303 ms | 303 ms |
| 10 | 0 | 300 ms | 391 ms | 391 ms |
| 20 | 0 | 440 ms | 616 ms | 636 ms |

**Total 3,235 measured local reads, 0 HTTP/JSON errors.** Timings include reading and parsing response JSON. Browser rendering, static assets, CORS preflight, external network, full login flow, writes, imports, compilation and model calls are outside these numbers. A 60-second run cannot establish long-term stability. No load was sent to Hostinger, Indeed, Judge0 or an AI provider.

## Issue register

**P0** affects assessment integrity or rewards. **P1** affects account data, correctness or launch readiness. **P2** affects performance, reliability or workflows. **P3** covers smaller experience gaps. **Test** means observed in a browser, local request or isolated service fixture. **DB** means read-only data inspection. **Code** means a source finding or conditional risk, not necessarily a reproduced production incident. Locations are relative to the repository. In API rows `api/` means `apps/api/src/modules/`, and `web/` means `apps/web/src/`.


### P0 · Real marks, XP aur rewards se pehle

| ID | Finding and evidence | Fix and pass condition |
|---|---|---|
| 01 | **Mock grades unverified answers.** Test + code. `api/companies/company-tests.service.ts:168–194` gives full marks for a 10+ character response when the answer key is null. In-memory test with all six current selections gave full marks for a generic draft. | Use format-specific grading. Send code to a judge and mark subjective work pending review. A non-solution must earn zero automatic marks. |
| 02 | **Late answers affect final score.** Test. `company-tests.service.ts:293–323` merges the final payload before checking expiry. All six late fixtures returned EXPIRED with full scores. Autosave checks expiry first, so the two paths disagree. | Atomically seal the last timely snapshot using server time, grade it once, and reject later updates. Test before, at and after the deadline. |
| 03 | **Sample-only submissions can qualify for rewards.** DB + code. 1,553/1,562 published coding questions have only sample cases, 9 have hidden tests, zero lack cases entirely. `apps/api/prisma/seed-question-batches.ts:529–540`, `api/code-execution/code-execution.service.ts:315–339,638–669`. A passing configured suite can trigger first-solve wallet points. | Track assessment readiness separately from publication. Until an independent suite has been reviewed, allow practice runs and label them sample-only. Gate verified solves, points and XP on a graded result. |
| 04 | **Self-assessment and judged solves share progress.** Code. `api/practice/practice.service.ts:512–568`, `web/components/practice/question-detail-client.tsx:523–565`. Generic attempts can use markSolved for SQL, code or review responses. Ungraded attempts can become SOLVED and reach the XP ledger. The standard coding editor has a separate Judge0 flow. | Separate reviewed, attempted and judge-accepted states. Enforce eligibility on the server. A self-reviewed answer should only change review progress. |

**Mock reproduction notes.** Ran the actual `CompanyTestsService` with real read-only test and question queries. Replaced attempt create, read and update with an in-memory record. Started a fresh snapshot, advanced the fixture beyond expiry and submitted the same ungraded draft for each selected question. No live attempt or XP API was called.

| Published mock | Advertised questions / marks | Selected questions / max | Result from late fixture |
|---|---:|---:|---|
| TCS Coding | 2 / 50 | 3 / 51 | EXPIRED 51/51 |
| Google SDE | 3 / 100 | 3 / 99 | EXPIRED 99/99 |
| TCS Aptitude | 3 / 15 | 3 / 15 | EXPIRED 15/15 |
| TCS NQT | 5 / 25 | 5 / 25 | EXPIRED 25/25 |
| Infosys Online | 4 / 20 | 4 / 20 | EXPIRED 20/20 |
| Wipro Placement | 4 / 20 | 4 / 20 | EXPIRED 20/20 |

### P1 · High priority correctness and account isolation

| ID | Finding and evidence | Fix and pass condition |
|---|---|---|
| 05 | **Test sections ignored.** Test. `api/companies/company-tests.service.ts:77–106` selects company questions by solve count. All six current mocks picked only CODING, including TCS Aptitude. A missing pool can pull unrelated questions. | Build each section from an approved pool or explicit question IDs. Block publication if required topics and formats are unavailable. |
| 06 | **Question count and marks drift.** Test. Same service lines 84–103 and 117–126 clamp count to 3–20 and round marks independently. See TCS and Google above. | Respect the blueprint count, distribute remaining marks exactly, assert both totals when starting. |
| 07 | **Autosaves can overwrite answers.** Code. `web/components/companies/mock-test-runner-client.tsx:76–97,136–145,349–354` sends requests on every change. `company-tests.service.ts:256–286` reads, merges and rewrites the whole JSON object. Concurrent saves can lose a response or race final submission. | Batch edits, use ordered per-question upserts or a version check, and flush timely pending changes before submission. Test delayed responses in reverse order. |
| 08 | **Mock identity is tied to the browser.** Code. `api/companies/companies.controller.ts:51–55,111–180,234–239` uses browser learner key for attempts, while XP uses the signed-in user. `web/lib/api-client.ts:4–16` persists this key across logins. Completed mocks can follow the device rather than the owner. | Bind authenticated attempts to the account, keep guests separate, verify the owner before XP. Test two logins on one phone and one login on two phones. |
| 09 | **Previous user data may stay visible.** Code. `web/components/providers.tsx:8–19` keeps results fresh for 30 s. `web/hooks/use-auth.ts:20–25` only invalidates auth on logout. Wallet, redemption and company progress queries lack a user ID, e.g. `web/components/wallet/wallet-client.tsx:62–83` and `web/components/companies/company-detail-client.tsx:72`. | Cancel and clear personal queries on account change and use user-scoped keys. Verify no stale wallet or activity flashes during an account switch. |
| 10 | **Timer and recovery are fragile.** Code. `mock-test-runner-client.tsx:45–55,120–146` restarts an interval when answers or mutation objects change. A failed timeout submission sets the one-shot flag without a recovery flow. Refresh loses the in-memory attempt ID. | Use a stable deadline and latest-answer ref. Persist active attempt ID, rehydrate from server, retry idempotently on reconnect and provide manual recovery. |
| 11 | **Grading can change mid-exam.** Code. `company-tests.service.ts:102–110,168–190` snapshots display questions but reads current answers and negative marking at grading time. Clamping to zero after each wrong answer makes the score order-dependent when penalties are enabled. | Save a private versioned grading key and rubric. Apply penalties to the aggregate. Test an admin edit during an attempt and both answer orders. |
| 12 | **Weekly/monthly ranking rollover missing in this checkout.** Code. `api/leaderboard/xp-ledger.service.ts:225–226,340–348,413–421` updates running totals, `leaderboard.service.ts:208–210` consumes them. No scheduled reset or period partition found. An external scheduler was not verified. | Compute by timestamp with configured timezone or use period-keyed rows. Validate Sunday/Monday and month-end transitions. |
| 13 | **Leaderboard limited to 500 candidates.** Code. `api/leaderboard/leaderboard.service.ts:95–197,283–326` takes 500 before company aggregation, search and pagination. A company leader outside that subset can disappear, and totals are capped. | Rank the full eligible set in SQL and paginate after scope selection. Check 501+ accounts including a high company scorer with low global XP. |
| 14 | **Signed-in dashboard still shows guest placeholders.** Test + code. Protected `web/app/dashboard/page.tsx` uses `web/components/dashboard/dashboard-experience.tsx:85–98,139–146,454–500`. Login prompts, 0% readiness and phase labels remain after simulated login. | Connect to authenticated progress, recent activity and real leaderboard data. Verify with a learner who has solves and a new learner. |
| 15 | **Release evidence missing for imported content.** DB. All 1,797 verified questions have an empty source URL field, 24 have no attribution text. Some imports store a source name only. Admin source overview lives in `web/components/admin/review-settings.tsx`. This does not determine legal rights. | Classify original vs external, record provenance and permission evidence, review questions and logos before public release. Keep uncertain items pending. |
| 16 | **Submission, practice, points and XP can diverge.** Code. `api/code-execution/code-execution.service.ts:624–674` records a terminal result before downstream attempt, wallet and XP writes. A partial failure can leave different screens disagreeing. | Use a transaction or durable outbox keyed by submission ID. Simulate interruption after each step and verify replay neither loses nor duplicates a reward. |


### P2 · Performance, operations and workflows

| ID | Finding and evidence | Fix and pass condition |
|---|---|---|
| 17 | **Company detail fetches every question.** Test. `api/companies/companies.service.ts:562–590` and `web/components/companies/company-detail-client.tsx:103–118,519–554`. Google sends 1,200 records for the first 20 visible. One company page accounts for about 89% of bytes in the page-action mix. | Return a first page plus counts and topic facets. Send filters to the server. Cache public metadata separately from learner state. Re-measure payload and burst p95 after pagination. |
| 18 | **Directory scans entire tables per page.** Code. `api/companies/companies.service.ts:407–530` loads all matching companies, verified question IDs and slugs, mock references and learner data before slicing. | Aggregate counts in SQL, page at the database, and invalidate public counts on publishing. Confirm work does not grow linearly with every question for a 24-card page. |
| 19 | **Per-attempt metrics become a write bottleneck.** Code. `apps/api/prisma/migrations/0013_practice_metrics/migration.sql:29–67` locks a question row and recomputes graded history with ordered aggregation on each affected row. | Introduce per-learner counters or batched recomputation with reconciliation. Test simultaneous daily-challenge submissions against a large history on staging. |
| 20 | **Practice history grows with the account.** Code. `api/practice/practice.service.ts:53–80,217–238,247–311` reads history for progress and carries solved IDs into list queries. The empty guest benchmark understates experienced-user work. | Maintain compact per-user question state, aggregate accuracy and streaks in SQL. Compare accounts with 0, 1,000 and 10,000 attempts. |
| 21 | **Dashboard and practice disagree on the daily question.** Test. `api/dashboard/dashboard.service.ts:42,75` picks from the latest 50 in `api/questions/questions.service.ts:9–25`. Dashboard returned shortest-palindrome with flag false and practice returned two-sum-indices with flag true. | Use one date-aware selector for both endpoints and XP. Verify identical slug and eligibility. |
| 22 | **HCL alias loses questions.** Test. `api/companies/companies.service.ts:550–567` resolves hcl to hcltech but filters using the original input. GET companies/hcl returned 0 questions and companies/hcltech returned 8 for the same company. | Use the resolved company slug in every downstream query or redirect to the canonical URL. Assert matching counts. |
| 23 | **Streak date boundaries differ.** Code. `api/practice/practice.service.ts:282–296` derives UTC dates. `api/leaderboard/xp-ledger.service.ts:39–53` uses a configured zone with Asia/Kolkata default. | Share a timezone utility. Test solves just before and after local midnight. |
| 24 | **Admin logo upload size mismatch.** Code. `web/app/admin/companies/page.tsx:161–181,412–423` posts a base64 data URL. `apps/api/src/main.ts:19` caps JSON at 1 MiB, but `api/companies/company-logo.service.ts:19,115` allows 2 MiB decoded. A 1 MiB image already exceeds the transport limit. | Use a limited multipart route or align all decoded and encoded size checks. Validate an image below and above the displayed limit. |
| 25 | **Large admin tag edits can time out or lose updates.** Code. `api/admin/admin.service.ts:1096–1128` reads matches outside the transaction and performs one update per question inside it. | Use a set-based update with deduplication and preserve concurrent tags. Check a large rename and audit count on staging. |
| 26 | **Health can report success incorrectly.** Code. `api/health/health.controller.ts:27–46` returns a JSON status even when dependencies fail. `start-hyrkode.bat:81` treats any nonempty status including error as success. | Keep liveness separate. Require status ok for readiness and a non-success response for failed required dependencies. Test Redis and database outages in isolation. |
| 27 | **AI worker cannot start from the existing Windows venv.** Test. `apps/ai-service/.venv` refers to missing Python 3.14. Launcher lines 58–68 only check that the shim exists. Local port 8000 was unavailable. Clean Python 3.12 environment passed pytest. | Recreate the local venv from requirements and verify the interpreter and health response. The Nest interview route calls its configured provider independently. |
| 28 | **Interview and coding limits behind a proxy.** Code. `api/interview/interview.controller.ts:35–49` uses observed IP. `api/code-execution/code-execution.service.ts:88–117` limits by user/IP, default 20/min. No trusted proxy configuration found in `apps/api/src/main.ts`. Shared addresses may share limits. | Configure known proxy hops only, add per-user and provider-wide budgets. Verify two clients through the intended proxy and a campus NAT. |
| 29 | **Code limit is fragile during Redis faults.** Code. Same execution lines call INCR then EXPIRE separately and swallow non-HTTP errors. An interrupted expiry can leave a counter without a TTL, and an outage bypasses the limit. | Make counter and TTL atomic, add a bounded fallback and expose failures in monitoring. Exercise outage and recovery in a test environment. |
| 30 | **Indeed feed failures look like no jobs.** Code + test. `api/jobs/jobs.service.ts:28–60` returns an empty list for no feed, timeout, malformed data or zero matches. It fetches the full provider array per request when configured. Current DB has 15 sample records and no real records. Both public list APIs returned zero. | Keep samples hidden. Show provider health and validation counts in admin. Coalesce simultaneous fetches if provider terms allow. Only show current matched live entries. |
| 31 | **Login session rotation can race.** Code. `api/auth/auth.service.ts:231–270` reads and revokes a session then issues a new session in separate steps. `web/lib/api-client.ts:27–46` coordinates concurrent refreshes in one tab only. | Use conditional single-use rotation in a transaction and coordinate browser tabs. Verify two normal tabs resume without repeated sign-outs. |
| 32 | **Mock completion XP is independent of result.** Code. `api/companies/companies.controller.ts:169–180` and `api/leaderboard/xp-ledger.service.ts:306–349` award completion by user and attempt, without a score or expiry check here. Repeated new attempts are separate events. | Define whether empty, expired or repeated attempts qualify. Enforce the chosen rule centrally and display it. Count as a policy risk until decided. |

### P3 · Smaller UX and maintenance gaps

| ID | Finding and evidence | Fix and pass condition |
|---|---|---|
| 33 | **Mock list failure resembles an empty catalog.** `web/components/companies/mock-tests-list-client.tsx:30–64` falls back to an empty array and has no error state. | Display an error with retry, a separate empty state and a loaded count only on success. |
| 34 | **Guest browsing makes an unnecessary auth call.** `web/hooks/use-auth.ts:13–16` and `web/lib/api-client.ts:63–75`. A normal 401 from auth/me can trigger refresh even with no session. The read benchmark excludes this path. | Use a lightweight session bootstrap that distinguishes guests from expired sessions without exposing HTTP-only tokens. Verify one guest bootstrap. |
| 35 | **Contests is still a phase screen.** `web/app/contests/page.tsx:1–7` is linked as a regular module. | Mark the navigation item as upcoming or provide the contest list. |
| 36 | **Support is not actionable.** `web/app/contact/page.tsx:13` says ticket routing is planned. | Publish a working support route or a monitored contact option before directing learners here. |
| 37 | **Python provider status is a stub.** `apps/ai-service/app/providers/base.py:20–25` returns MockAIProvider regardless of the requested name. Its health check cannot certify live interviewing. | Label it mock-only until implemented. Show the actual Nest interview provider state separately. |
| 38 | **Mock start uses nested interactive elements.** `web/components/companies/mock-tests-list-client.tsx` renders a Button inside Link for Start Test. | Make the link itself look like the button. Verify one tab stop and activation with keyboard and touch. |


## Release checks and next steps

### Verified in this workspace

| Check | Result |
|---|---|
| Automated tests | Web 44, API 48, shared 2 and Python 1 passed. **95 tests** across the four projects. Python ran in a clean isolated environment and emitted one TestClient deprecation warning. |
| Build and lint | Shared build, web production build, TypeScript and lint checks passed. Web build used a separate copy to avoid disturbing the running dev server. |
| Schema and content | Prisma reports 14 migrations up to date. Company slug arrays and relational company links matched across 1,797 verified questions. 134 have no company tags in either representation. These may be general questions. |
| Mobile | 38 route examples checked in Chromium with phone emulation. Public and admin sweep included 320, 360, 390, 430, 768 and 1024 px. Dashboard, wallet and profile additionally used simulated auth and wallet data. Admin company editor also checked in 667 × 320 landscape. Physical iOS/Android keyboards, every dialog and every data combination remain untested. |
| Logos | 176/176 database paths matched local files and all decoded in Chromium. 158 existing and 18 newly linked. Accolite uses Bounteous and CodeNation uses Trilogy Innovations. Some marks are site icons. See [new asset sources](../apps/api/prisma/company-logos.ts). File verification does not certify brand permission. |

### Before publishing

1. **Resolve 01–11 first.** Add grading fixtures and deadline tests, two-account cache tests, answer-save ordering tests and mobile refresh recovery. Protect reward eligibility before allowing a ranked test.
2. **Keep local and public environments separate.** Local development currently has password-free admin, bound to loopback. Production startup rejects disabled admin auth in `apps/api/src/config/env.schema.ts:48`. Use production mode, enabled admin auth, secure cookies, HTTPS, intended origins, and a web build pointing to the correct API. Do not forward a development bypass through a public proxy.
3. **Fix the large responses.** Start with 17 and 18. Keep private progress out of shared caches. Use pagination for company questions and a smaller public profile response. Measure the same 20-request burst again.
4. **Verify providers.** No live interview key or Indeed feed configured during the test. External Judge0 was not load-tested. Keep external execution isolated from the web and database. The local recipe in `infra/docker/docker-compose.judge0.yml:14–33` uses privileged containers. Do not use its resource consumption as part of the browsing estimates.
5. **Validate on an isolated KVM 2 staging VPS.** Use a separate load generator, production web build and realistic histories for 100+ synthetic accounts. Test 25, 50, 75, 100 and 150 users for 10–15 minutes each with realistic think time, followed by a one-hour run at the last stable step. Include simultaneous logins, mock starts, periodic autosaves and deadline submits. Test the compiler and AI separately using a controlled stub first and provider-approved quotas later.
6. **Suggested acceptance gates.** p95 reads under 500 ms, p95 writes under 1 second, errors below 1%, sustained CPU under 70%, RAM under 80%, no swap growth, no lost answers or duplicate rewards. Monitor event-loop lag, DB pool waits, slow queries and third-party throttling. These are proposed targets. Choose a final operating limit below the last consistently passing level.
7. **Plan disk and recovery.** 17 MB is only the current database. Reserve space for the OS, application, WAL, logs, new code submissions and backup staging. Rotate logs, monitor disk usage, take off-machine backups and rehearse a restore. A user count cannot be inferred by dividing 100 GB by the current database size.

### Limits of this audit

This is a point-in-time engineering review. Measured defects, read-only data checks, code risks and unfinished features are labelled separately. No production account, paid API, remote stress test, physical-device lab, security penetration test or legal clearance was part of the work. No claim is made that every possible defect has been discovered.

import assert from 'node:assert/strict';

const API_BASE = process.env.API_BASE ?? 'http://127.0.0.1:4000/api/v1';
const WEB_BASE = process.env.WEB_BASE ?? 'http://127.0.0.1:3000';

async function fetchJson(path, init = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json, text };
}

async function run() {
  const createdQuestionIds = [];
  let createdTopicId = null;
  let mainError = null;

  try {
    console.log('1. Verifying password-free /admin* frontend routes return HTTP 200 without redirect...');
    const adminRoutes = [
      '/admin',
      '/admin/questions',
      '/admin/questions/new',
      '/admin/import',
      '/admin/companies',
      '/admin/topics',
      '/admin/tags',
      '/admin/assessments',
      '/admin/logs',
      '/admin/settings',
      '/admin/wallet',
      '/admin/leaderboard',
    ];
    for (const route of adminRoutes) {
      const res = await fetch(`${WEB_BASE}${route}`, { redirect: 'manual' });
      assert.equal(res.status, 200, `Expected 200 on GET ${route}, got ${res.status}`);
    }
    console.log(`   OK (${adminRoutes.length}/${adminRoutes.length} admin pages returned 200 directly)`);

    console.log('2. Verifying password-free /api/v1/admin/* endpoints in development mode...');
    const dash = await fetchJson('/admin/dashboard');
    assert.equal(dash.status, 200, `Dashboard failed: ${dash.text}`);
    assert.equal(dash.json.data.config.devBypassActive, true, 'Expected devBypassActive=true');
    assert.equal(dash.json.data.stats.totalCompanies, 160, 'Expected 160 companies in directory');

    for (const ep of [
      '/admin/questions',
      '/admin/topics',
      '/admin/tags',
      '/admin/assessments',
      '/admin/logs',
      '/admin/companies',
    ]) {
      const r = await fetchJson(ep);
      assert.equal(r.status, 200, `GET ${ep} returned ${r.status}: ${r.text}`);
    }

    const topicsRes = await fetchJson('/admin/topics');
    const topics = topicsRes.json.data;
    assert.ok(Array.isArray(topics) && topics.length >= 2, 'Expected at least 2 seeded topics');
    const topicIds = [topics[0].id, topics[1].id];
    console.log(`   OK (160 companies verified, ${topics.length} topics loaded, devBypass active)`);

    console.log('3. Creating single multi-company + multi-topic Draft Coding question...');
    const uniqueSuffix = Date.now();
    const title = `E2E Matrix Flood Verify ${uniqueSuffix}`;
    const hiddenMarker = `HIDDEN_SECRET_CASE_${uniqueSuffix}`;
    const sampleMarker = `SAMPLE_VISIBLE_CASE_${uniqueSuffix}`;

    const createRes = await fetchJson('/admin/questions', {
      method: 'POST',
      body: JSON.stringify({
        title,
        statement:
          'Given an input integer list and target, verify multi-company tagging without duplication.',
        format: 'CODING',
        difficulty: 'INTERMEDIATE',
        topicIds,
        companySlugs: ['google', 'amazon', 'microsoft', 'adobe'],
        additionalTags: ['Must-Do', 'Coding Round'],
        tags: ['matrix', 'e2e-check'],
        verificationStatus: 'PENDING_REVIEW',
        contentType: 'OFFICIAL',
        sourceName: 'PrepForge Editorial Team',
        sourceType: 'ADMIN_CREATED',
        attributionText: 'Created in automated Admin E2E verification.',
        explanation: 'Use a single pass hash map to verify pairs in O(N) time.',
        inputFormat: 'First line contains n, followed by n integers.',
        outputFormat: 'Print expected indices or -1.',
        constraintsText: '1 <= n <= 10^5',
        functionSignature: 'def solve(nums: list[int]) -> int:',
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        timeEstimateSec: 900,
        starterCode: {
          python: 'def solve(nums: list[int]) -> int:\n    pass',
          javascript: 'function solve(nums) {\n  return 0;\n}',
        },
        testCases: [
          {
            input: `${sampleMarker}\n1 2`,
            expectedOutput: '3',
            isSample: true,
            isHidden: false,
            weight: 10,
            explanation: 'Public sample case',
          },
          {
            input: `${hiddenMarker}\n99 1`,
            expectedOutput: '100',
            isSample: false,
            isHidden: true,
            weight: 20,
            explanation: 'Hidden edge case',
          },
        ],
      }),
    });
    assert.equal(createRes.status, 201, `Create question failed: ${createRes.text}`);
    const createdQ = createRes.json.data;
    createdQuestionIds.push(createdQ.id);
    assert.equal(createdQ.verificationStatus, 'PENDING_REVIEW');
    assert.deepEqual(
      createdQ.companies.map((c) => c.slug).sort(),
      ['adobe', 'amazon', 'google', 'microsoft'],
    );

    // Draft must NOT be visible on public Practice or Company pages
    const draftPractice = await fetchJson(`/practice/questions?q=${encodeURIComponent(title)}`);
    assert.equal(draftPractice.status, 200);
    assert.equal(
      draftPractice.json.data.some((q) => q.id === createdQ.id),
      false,
      'Draft question leaked into public practice list',
    );
    const draftGoogle = await fetchJson('/companies/google');
    assert.equal(
      draftGoogle.json.data.questions.some((q) => q.id === createdQ.id),
      false,
      'Draft question leaked into Google company page',
    );
    console.log('   OK (Draft saved cleanly & excluded from public Practice/Company APIs)');

    console.log('4. Publishing single question -> verifying 4 companies, single DB row, & hidden test case redaction...');
    const pubRes = await fetchJson(`/admin/questions/${createdQ.id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ publish: true }),
    });
    assert.equal(pubRes.status, 201, `Publish failed: ${pubRes.text}`);
    assert.equal(pubRes.json.data.verificationStatus, 'VERIFIED');

    const adminListCheck = await fetchJson(`/admin/questions?q=${encodeURIComponent(title)}`);
    assert.equal(adminListCheck.json.meta.total, 1, 'Expected exactly 1 question row in DB');

    for (const slug of ['google', 'amazon', 'microsoft', 'adobe']) {
      const comp = await fetchJson(`/companies/${slug}`);
      assert.equal(comp.status, 200, `GET /companies/${slug} failed`);
      const found = comp.json.data.questions.find((q) => q.id === createdQ.id);
      assert.ok(found, `Published question missing on /companies/${slug}`);
      assert.equal(found.slug, createdQ.slug, 'Same canonical slug expected across all companies');
    }

    const publicDetail = await fetchJson(`/practice/questions/${createdQ.slug}`);
    assert.equal(publicDetail.status, 200, `GET /practice/questions/${createdQ.slug} failed`);
    assert.ok(publicDetail.text.includes(sampleMarker), 'Sample test case missing from public detail');
    assert.equal(
      publicDetail.text.includes(hiddenMarker),
      false,
      'CRITICAL SECURITY FAILURE: Hidden test case leaked into public practice endpoint!',
    );
    console.log('   OK (Same single question live across Google/Amazon/Microsoft/Adobe; hidden test case redacted)');

    console.log('5. Verifying Edit + Duplicate workflow...');
    const updatedTitle = `${title} Updated`;
    const editRes = await fetchJson(`/admin/questions/${createdQ.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        slug: createdQ.slug,
        title: updatedTitle,
        statement: createdQ.statement,
        format: 'CODING',
        difficulty: 'INTERMEDIATE',
        topicIds,
        companySlugs: ['google', 'amazon', 'microsoft', 'adobe'],
        additionalTags: ['Must-Do', 'Coding Round'],
        tags: ['matrix', 'e2e-check'],
        verificationStatus: 'VERIFIED',
        contentType: 'OFFICIAL',
        explanation: createdQ.explanation,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        timeEstimateSec: 900,
        starterCode: { python: 'def solve(nums): return 0' },
        testCases: [
          { input: `${sampleMarker}\n1 2`, expectedOutput: '3', isSample: true, isHidden: false, weight: 10 },
          { input: `${hiddenMarker}\n99 1`, expectedOutput: '100', isSample: false, isHidden: true, weight: 20 },
        ],
      }),
    });
    assert.equal(editRes.status, 200, `Edit failed: ${editRes.text}`);
    const checkUpdated = await fetchJson(`/practice/questions/${createdQ.slug}`);
    assert.equal(checkUpdated.json.data.title, updatedTitle);

    const dupRes = await fetchJson(`/admin/questions/${createdQ.id}/duplicate`, { method: 'POST' });
    assert.equal(dupRes.status, 201, `Duplicate failed: ${dupRes.text}`);
    createdQuestionIds.push(dupRes.json.data.id);
    assert.equal(dupRes.json.data.verificationStatus, 'DRAFT');
    console.log('   OK (Update reflected publicly & duplicate created as draft)');

    console.log('6. Verifying Bulk Import dry-run validation & commit...');
    const bulkTopicSlug = topics[0].slug;
    const bulkTitle = `E2E Bulk Aptitude ${uniqueSuffix}`;
    const bulkRows = [
      {
        title: bulkTitle,
        statement:
          'A train running at 72 km/h crosses a 200m platform in 20 seconds. Find length of train.',
        format: 'APTITUDE',
        difficulty: 'BEGINNER',
        topics: bulkTopicSlug,
        companies: 'tcs,infosys',
        options: 'A:180m|B:200m|C:220m|D:240m',
        correctAnswer: 'B',
        explanation: '72 km/h = 20 m/s; total distance = 400m; train = 400 - 200 = 200m.',
        verificationStatus: 'PENDING_REVIEW',
      },
      {
        title: 'Bad',
        statement: 'Too short',
        format: 'MCQ',
        difficulty: 'BEGINNER',
        topics: 'nonexistent-topic-xyz',
      },
    ];
    const dryRunRes = await fetchJson('/admin/questions/import', {
      method: 'POST',
      body: JSON.stringify({ format: 'json', dryRun: true, data: bulkRows }),
    });
    assert.equal(dryRunRes.status, 201, `Dry-run failed: ${dryRunRes.text}`);
    assert.equal(dryRunRes.json.data.validCount, 1);
    assert.equal(dryRunRes.json.data.invalidCount, 1);
    assert.equal(dryRunRes.json.data.importedCount, 0);

    const commitRes = await fetchJson('/admin/questions/import', {
      method: 'POST',
      body: JSON.stringify({ format: 'json', dryRun: false, data: [bulkRows[0]] }),
    });
    assert.equal(commitRes.status, 201, `Commit failed: ${commitRes.text}`);
    assert.equal(commitRes.json.data.importedCount, 1);

    const importedSearch = await fetchJson(`/admin/questions?q=${encodeURIComponent(bulkTitle)}`);
    assert.equal(importedSearch.json.data.length, 1);
    createdQuestionIds.push(importedSearch.json.data[0].id);
    console.log('   OK (Dry-run caught invalid row; commit created 1 APTITUDE question)');

    console.log('7. Verifying Topic CRUD & deletion protection...');
    const topicRes = await fetchJson('/admin/topics', {
      method: 'POST',
      body: JSON.stringify({
        name: `E2E Temp Topic ${uniqueSuffix}`,
        slug: `e2e-temp-topic-${uniqueSuffix}`,
        description: 'Temporary topic for verification',
        displayOrder: 99,
        isActive: true,
      }),
    });
    assert.equal(topicRes.status, 201, `Create topic failed: ${topicRes.text}`);
    createdTopicId = topicRes.json.data.id;

    // Seeded topic with questions cannot be deleted without ?reassignToTopicId=
    const refuseRes = await fetchJson(`/admin/topics/${topics[0].id}`, { method: 'DELETE' });
    assert.equal(refuseRes.status, 400, 'Expected 400 when deleting topic with linked questions without reassignment');
    console.log('   OK (Topic created and deletion guard enforced)');
  } catch (err) {
    mainError = err;
    throw err;
  } finally {
    console.log('8. Cleaning up synthetic test records & verifying audit trail...');
    for (const qid of createdQuestionIds) {
      await fetchJson(`/admin/questions/${qid}`, { method: 'DELETE' });
    }
    if (createdTopicId) {
      await fetchJson(`/admin/topics/${createdTopicId}`, { method: 'DELETE' });
    }
    if (!mainError) {
      const logsRes = await fetchJson('/admin/logs?limit=25');
      assert.equal(logsRes.status, 200);
      const entries = Array.isArray(logsRes.json.data) ? logsRes.json.data : [];
      const actions = new Set(entries.map((l) => l.action));
      for (const expectedAction of [
        'CREATE_QUESTION',
        'PUBLISH_QUESTION',
        'UPDATE_QUESTION',
        'DELETE_QUESTION',
        'CREATE_TOPIC',
        'DELETE_TOPIC',
      ]) {
        assert.ok(actions.has(expectedAction), `Missing audit log action: ${expectedAction}`);
      }
      console.log(`   OK (${createdQuestionIds.length} synthetic questions cleaned up & audit log verified)`);
    }
  }
}

run()
  .then(() => {
    console.log('\nALL ADMIN PANEL E2E CHECKS PASSED!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\nADMIN PANEL E2E CHECK FAILED:', err);
    process.exit(1);
  });

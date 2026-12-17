// Run from the repo root with node --env-file=.env apps/api/scripts/import-coding-batch.mjs batch.json [--write]
import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const write = process.argv.includes('--write');
const db = new PrismaClient();
const batch = JSON.parse(readFileSync(process.argv[2], 'utf8'));
assert.equal(process.env.NODE_ENV, 'development');
assert.ok(['localhost', '127.0.0.1'].includes(new URL(process.env.DATABASE_URL).hostname));
const key = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const slugify = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = s => createHash('sha256').update(s).digest('hex');
const unique = arr => [...new Set(arr)];
const split = s => s.split(',').map(v => v.trim()).filter(Boolean);
const aliases = new Map([['Math', 'Mathematics'], ["Kadane's", "Kadane's Algorithm"], ['Suffix Max', 'Suffix Maximum']]);
const levels = { Basic: 'BEGINNER', Easy: 'BEGINNER', Medium: 'INTERMEDIATE', Hard: 'ADVANCED' };
const existing = new Map([['1. Two Sum', 'two-sum-indices'], ["53. Maximum Subarray (Kadane's Algorithm)", 'maximum-subarray-sum']]);

const questions = batch.map(([number, title, sourceName, body, examples, companies, topics, level]) => {
  const [statement, constraintsText] = body.split(/\n+Constraints:\s*/);
  const sampleCases = [...examples.matchAll(/Example \d+:\s*Input: (.+)\nOutput: (.+)\nExplanation: (.+)/g)]
    .map(([, input, output, explanation]) => ({ input, output, explanation }));
  assert.ok(title && levels[level] && statement && constraintsText?.includes('Expected Complexity:') &&
    split(companies).length && split(topics).length && sampleCases.length === 2, 'Check row ' + number);
  // Resolve the cross-reference so the second example is usable as standalone input.
  if (sampleCases[1].input === 'matrix = same, target = 20') {
    sampleCases[1].input = sampleCases[0].input.replace('target = 5', 'target = 20');
  }
  // The four individual values and the full array have equal sum and product.
  if (title.includes('CHEFARRP') && sampleCases[1].input === 'N = 4, A = [4, 1, 2, 1]') {
    sampleCases[1].output = '5';
    sampleCases[1].explanation = 'The four single elements and the entire array qualify. The full array has sum 8 and product 8.';
  }
  const slug = existing.get(title) ?? slugify(title);
  return {
    slug, title, statement, sourceName, sampleCases, constraintsText, number, level,
    companies: split(companies), topics: unique(split(topics).map(t => aliases.get(t) ?? t)),
    normalizedHash: hash((title + '::' + statement).trim().toLowerCase().replace(/\s+/g, ' ')),
  };
});
assert.equal(new Set(questions.map(q => q.slug)).size, questions.length);
assert.equal(new Set(questions.map(q => q.normalizedHash)).size, questions.length);

async function run(tx) {
  const companies = await tx.company.findMany({ select: { id: true, name: true, aliases: true, slug: true } });
  const topics = await tx.topic.findMany({ select: { id: true, slug: true, name: true } });
  const previous = await tx.question.findMany({
    where: { OR: [{ slug: { in: questions.map(q => q.slug) } }, { normalizedHash: { in: questions.map(q => q.normalizedHash) } }] },
    include: { topics: true, companies: true, codeTestCases: true },
  });
  const companyNames = unique(questions.flatMap(q => q.companies));
  const topicNames = unique(questions.flatMap(q => q.topics));
  const company = label => companies.find(c => [c.slug, c.name, ...c.aliases].some(v => key(v) === key(label)));
  const topic = name => topics.find(t => key(t.name) === key(name));
  const missingCompanies = companyNames.filter(n => !company(n));
  const missingTopics = topicNames.filter(t => !topic(t));
  const todo = questions.filter(q => {
    const old = previous.find(row => row.slug === q.slug || row.normalizedHash === q.normalizedHash);
    if (!old) return true;
    if (old.adminNotes?.includes('Coding batch ' + q.normalizedHash)) return false;
    assert.ok(existing.get(q.title) === old.slug && old.format === 'CODING', 'Review existing question ' + q.slug);
    return true;
  });
  console.log({ questions: questions.length, newQuestions: todo.filter(q => !previous.some(p => p.slug === q.slug)).length,
    merge: todo.filter(q => previous.some(p => p.slug === q.slug)).map(q => q.slug),
    topicNames: topicNames.length, newTopics: missingTopics.length, missingCompanies, skipped: questions.length - todo.length });
  if (!write || !todo.length) return;

  const backup = join(tmpdir(), 'hyrkode-before-import-' + Date.now() + '.json');
  writeFileSync(backup, JSON.stringify({ previous, companies, topics, batch }, null, 2), { flag: 'wx', mode: 0o600 });
  console.log('Backup', backup);
  for (const name of missingCompanies) {
    const record = await tx.company.create({ data: {
      name, slug: slugify(name), category: 'Technology', overview: 'Practice questions tagged with ' + name + '.',
      isPublished: true, verificationStatus: 'VERIFIED', contentType: 'CANDIDATE_REPORTED',
    } });
    companies.push(record);
  }
  for (const name of missingTopics) {
    topics.push(await tx.topic.create({ data: { name, slug: slugify(name), category: 'DSA', isActive: true } }));
  }
  for (const q of todo) {
    const old = previous.find(row => row.slug === q.slug);
    const companySlugs = unique([...(old?.companySlugs ?? []), ...q.companies.map(c => company(c).slug)]);
    const topicIds = unique([...(old ? [old.topicId] : []), ...q.topics.map(t => topic(t).id)]);
    const common = {
      companySlugs, tags: unique([...(old?.tags ?? []), ...q.topics]),
      sampleCases: q.sampleCases, constraintsText: q.constraintsText,
      adminNotes: [old?.adminNotes, 'Coding batch ' + q.normalizedHash + ' · ' + q.sourceName + ' · ' + q.title + ' · ' + q.level].filter(Boolean).join('\n'),
    };
    const row = old ? await tx.question.update({ where: { id: old.id }, data: common }) :
      await tx.question.create({ data: {
        ...common, slug: q.slug, title: q.title, statement: q.statement, shortPreview: q.statement.split('\n')[0].slice(0, 250),
        sourceName: q.sourceName, sourceType: 'OTHER', attributionText: q.sourceName,
        contentType: 'CANDIDATE_REPORTED', format: 'CODING', categorySlug: 'dsa', difficulty: levels[q.level],
        topicId: topicIds[0], normalizedHash: q.normalizedHash, publishedAt: new Date(), verificationStatus: 'VERIFIED',
        acceptanceRate: 0, executionMode: 'STDIN_STDOUT',
        inputFormat: 'Read one line in the format shown in the examples, including the variable names.',
        outputFormat: 'Print the result as shown in the examples.',
        codeTestCases: { create: q.sampleCases.map(({ input, output, explanation }, orderIndex) =>
          ({ input, expectedOutput: output, explanation, orderIndex, isSample: true, isHidden: false })) },
      } });
    await tx.questionCompany.createMany({ data: unique(q.companies.map(c => company(c).id)).map(companyId => ({ companyId, questionId: row.id })), skipDuplicates: true });
    await tx.questionTopic.createMany({ data: topicIds.map(topicId => ({ topicId, questionId: row.id })), skipDuplicates: true });
  }
  const saved = await tx.question.findMany({ where: { slug: { in: questions.map(q => q.slug) } },
    include: { topics: true, companies: true, _count: { select: { codeTestCases: true } } } });
  assert.equal(saved.length, questions.length);
  for (const q of questions) {
    const row = saved.find(r => r.slug === q.slug);
    assert.equal(row.verificationStatus, 'VERIFIED');
    assert.ok(row._count.codeTestCases >= 2);
    assert.deepEqual(row.sampleCases, q.sampleCases);
    assert.ok(q.companies.every(c => row.companies.some(r => r.companyId === company(c).id) && row.companySlugs.includes(company(c).slug)));
    assert.ok(q.topics.every(t => row.topics.some(r => r.topicId === topic(t).id)));
  }
  const summary = { imported: todo.length, companies: unique(companyNames.map(n => company(n).id)).length, topics: topicNames.length,
    examples: saved.reduce((n, q) => n + q.sampleCases.length, 0) };
  await tx.adminAuditLog.create({ data: { action: 'CODING_BATCH_IMPORT', entityType: 'question', actorLabel: 'local-import', metadata: summary } });
  console.log('Verified', summary);
}

try {
  await db.$transaction(run, { timeout: 60000, isolationLevel: 'Serializable' });
} finally {
  await db.$disconnect();
}

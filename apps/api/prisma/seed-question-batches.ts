import { bundledCompanyLogo } from './company-logos';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  ContentType,
  DifficultyLevel,
  PrismaClient,
  QuestionFormat,
  VerificationStatus,
} from '@prisma/client';

interface RawBatchQuestion {
  file: string;
  batchIndex: number;
  title: string;
  sourceName: string;
  rawStatement: string;
  rawExamples: string;
  companiesCsv: string;
  topicsCsv: string;
  difficulty: string;
}

interface ParsedSampleCase {
  input: string;
  output: string;
  explanation?: string;
}

const KNOWN_TITLE_ALIASES = new Map<string, string>([
  ["maximum subarray (kadane's algorithm)", 'maximum subarray sum'],
]);

const COMPANY_SLUG_ALIASES = new Map<string, string>([
  ['d e shaw', 'de-shaw'],
  ['d-e-shaw', 'de-shaw'],
  ['de shaw', 'de-shaw'],
  ['walmart', 'walmart-labs'],
  ['sap labs', 'sap'],
  ['snapchat', 'snap'],
  ['codenation', 'codenation'],
  ['media.net', 'media-net'],
  ['makemytrip', 'makemytrip'],
  ['factset', 'factset'],
  ['goldman sachs', 'goldman-sachs'],
  ['morgan stanley', 'morgan-stanley'],
  ['capital one', 'capital-one'],
  ['texas instruments', 'texas-instruments'],
  ['tower research', 'tower-research'],
  ['rubrik', 'rubrik'],
]);

const TOPIC_ALIASES = new Map<string, { slug: string; name: string }>([
  ['linked list', { slug: 'linked-lists', name: 'Linked Lists' }],
  ['linked lists', { slug: 'linked-lists', name: 'Linked Lists' }],
  ['tree', { slug: 'trees', name: 'Trees' }],
  ['trees', { slug: 'trees', name: 'Trees' }],
  ['os', { slug: 'operating-systems', name: 'Operating Systems' }],
  ['operating systems', { slug: 'operating-systems', name: 'Operating Systems' }],
  ['math', { slug: 'mathematics', name: 'Mathematics' }],
  ['mathematics', { slug: 'mathematics', name: 'Mathematics' }],
  ['divide & conquer', { slug: 'divide-conquer', name: 'Divide & Conquer' }],
  ["floyd's cycle", { slug: 'floyds-cycle-detection', name: "Floyd's Cycle Detection" }],
  ["floyd's cycle detection", { slug: 'floyds-cycle-detection', name: "Floyd's Cycle Detection" }],
  ["kadane's", { slug: 'kadanes-algorithm', name: "Kadane's Algorithm" }],
  ["kadane's algorithm", { slug: 'kadanes-algorithm', name: "Kadane's Algorithm" }],
  ['suffix max', { slug: 'suffix-maximum', name: 'Suffix Maximum' }],
  ['suffix maximum', { slug: 'suffix-maximum', name: 'Suffix Maximum' }],
  ['dsu', { slug: 'disjoint-set-union', name: 'Disjoint Set Union (DSU)' }],
  ['disjoint set', { slug: 'disjoint-set-union', name: 'Disjoint Set Union (DSU)' }],
  ['disjoint set union', { slug: 'disjoint-set-union', name: 'Disjoint Set Union (DSU)' }],
  ['disjoint set union (dsu)', { slug: 'disjoint-set-union', name: 'Disjoint Set Union (DSU)' }],
  ['union-find', { slug: 'disjoint-set-union', name: 'Disjoint Set Union (DSU)' }],
  ['fenwick tree', { slug: 'fenwick-tree', name: 'Fenwick Tree' }],
  ['fenwick tree (bit)', { slug: 'fenwick-tree', name: 'Fenwick Tree' }],
  ['kmp', { slug: 'kmp-algorithm', name: 'KMP Algorithm' }],
  ['kmp algorithm', { slug: 'kmp-algorithm', name: 'KMP Algorithm' }],
  ['kmp prefix function', { slug: 'kmp-algorithm', name: 'KMP Algorithm' }],
  ['sieve', { slug: 'sieve-of-eratosthenes', name: 'Sieve of Eratosthenes' }],
  ['sieve of eratosthenes', { slug: 'sieve-of-eratosthenes', name: 'Sieve of Eratosthenes' }],
]);

const NEW_COMPANY_META: Record<
  string,
  { name: string; category: string; industry: string; companyType: string; brandColor: string; tagline: string }
> = {
  citrix: {
    name: 'Citrix',
    category: 'Enterprise Software',
    industry: 'Cloud & Virtualization',
    companyType: 'MNC',
    brandColor: '#452170',
    tagline: 'Enterprise virtualization, networking, and digital workspace systems',
  },
  homebrew: {
    name: 'Homebrew',
    category: 'Developer Tools',
    industry: 'Developer Infrastructure',
    companyType: 'Product',
    brandColor: '#FBB040',
    tagline: 'Developer tooling, package management, and systems engineering',
  },
  oyo: {
    name: 'OYO',
    category: 'Consumer Tech & Startups',
    industry: 'Hospitality & Travel Tech',
    companyType: 'Startup / Unicorn',
    brandColor: '#EE2E24',
    tagline: 'High-scale booking systems, pricing algorithms, and backend services',
  },
  ola: {
    name: 'Ola',
    category: 'Consumer Tech & Startups',
    industry: 'Mobility & Logistics',
    companyType: 'Startup / Unicorn',
    brandColor: '#111827',
    tagline: 'Real-time dispatch, geospatial routing, and mobility platforms',
  },
  opera: {
    name: 'Opera',
    category: 'Product-Based Companies',
    industry: 'Browsers & Consumer Software',
    companyType: 'MNC',
    brandColor: '#FF1B2D',
    tagline: 'Browser engines, networking performance, and cross-platform software',
  },
  payu: {
    name: 'PayU',
    category: 'Fintech',
    industry: 'Payments & Financial Services',
    companyType: 'MNC',
    brandColor: '#A6C307',
    tagline: 'Payment gateways, risk engines, and high-reliability financial systems',
  },
  'pocket-gems': {
    name: 'Pocket Gems',
    category: 'Product-Based Companies',
    industry: 'Gaming & Interactive Media',
    companyType: 'Product',
    brandColor: '#2563EB',
    tagline: 'Interactive simulation, backend game services, and algorithmic engineering',
  },
  streamoid: {
    name: 'Streamoid',
    category: 'AI & Data Companies',
    industry: 'Retail AI & Computer Vision',
    companyType: 'Startup',
    brandColor: '#0F172A',
    tagline: 'AI fashion intelligence, visual search, and data pipelines',
  },
  twitter: {
    name: 'Twitter',
    category: 'Product-Based Companies',
    industry: 'Social Media & Real-Time Feeds',
    companyType: 'MNC',
    brandColor: '#1D9BF0',
    tagline: 'Real-time timeline fan-out, distributed caching, and streaming systems',
  },
};

function stripLeadingNumber(title: string): string {
  return title.trim().replace(/^\d+[A-Za-z]?\.\s+/, '').trim();
}

function slugify(input: string, maxLen = 120): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
}

function normalizeForHash(input: string): string {
  return input.toLowerCase().replace(/\s+/g, ' ').trim();
}

function computeHash(title: string, statement: string): string {
  return createHash('sha256')
    .update(`${normalizeForHash(title)}::${normalizeForHash(statement)}`)
    .digest('hex');
}

function splitStatementAndConstraints(rawStatement: string): {
  statement: string;
  constraintsText: string | null;
} {
  const match = rawStatement.match(/\r?\n\r?\n?Constraints:\r?\n([\s\S]*)$/);
  if (!match || match.index === undefined) {
    return { statement: rawStatement.trim(), constraintsText: null };
  }
  const statement = rawStatement.slice(0, match.index).trim();
  const constraintsText = (match[1] ?? '').trim() || null;
  return { statement, constraintsText };
}

function parseExamples(rawExamples: string): ParsedSampleCase[] {
  const blocks = rawExamples
    .trim()
    .split(/(?:^|\r?\n)Example\s+\d+\s*:\s*\r?\n?/)
    .map((b) => b.trim())
    .filter(Boolean);

  const cases: ParsedSampleCase[] = [];
  for (const block of blocks) {
    const match = block.match(
      /Input:\s*([\s\S]*?)\r?\nOutput:\s*([\s\S]*?)(?:\r?\nExplanation:\s*([\s\S]*))?$/,
    );
    if (!match) continue;
    const input = (match[1] ?? '').trim();
    const output = (match[2] ?? '').trim();
    const explanation = match[3]?.trim();
    if (!input || !output) continue;
    cases.push(explanation ? { input, output, explanation } : { input, output });
  }
  return cases;
}

function mapDifficulty(raw: string): DifficultyLevel {
  const norm = raw.trim().toLowerCase();
  if (norm === 'basic' || norm === 'easy' || norm === 'beginner') {
    return DifficultyLevel.BEGINNER;
  }
  if (norm === 'hard' || norm === 'advanced') {
    return DifficultyLevel.ADVANCED;
  }
  return DifficultyLevel.INTERMEDIATE;
}

function mapTopicCategory(slug: string): string {
  if (['operating-systems', 'dbms', 'oop', 'computer-networks'].includes(slug)) {
    return 'CORE_CS';
  }
  if (slug === 'system-design') {
    return 'SYSTEM_DESIGN';
  }
  return 'DSA';
}

function extractBatchQuestions(questionDir: string): RawBatchQuestion[] {
  const pyScript = `
import ast, glob, json, os

files = sorted(glob.glob(os.path.join(${JSON.stringify(questionDir)}, "*.py")))
out = []
for f in files:
    with open(f, "r", encoding="utf-8") as fh:
        tree = ast.parse(fh.read(), filename=f)
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for t in node.targets:
                if isinstance(t, ast.Name) and t.id.startswith("batch_"):
                    for item in ast.literal_eval(node.value):
                        idx, title, src, stmt, ex, comp, topic, diff = item
                        out.append({
                            "file": os.path.basename(f),
                            "batchIndex": int(idx),
                            "title": str(title),
                            "sourceName": str(src),
                            "rawStatement": str(stmt),
                            "rawExamples": str(ex),
                            "companiesCsv": str(comp),
                            "topicsCsv": str(topic),
                            "difficulty": str(diff),
                        })
print(json.dumps(out))
`;
  const stdout = execFileSync('python', ['-c', pyScript], {
    maxBuffer: 32 * 1024 * 1024,
    encoding: 'utf-8',
  });
  return JSON.parse(stdout) as RawBatchQuestion[];
}

function loadEnvIfNeeded() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.resolve(__dirname, '../../../.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim().replace(/^"(.*)"$/, '$1');
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main() {
  loadEnvIfNeeded();
  const prisma = new PrismaClient();
  const questionDir = path.resolve(__dirname, '../../../question');
  const items = extractBatchQuestions(questionDir);
  console.log(`Parsed ${items.length} questions from ${questionDir}`);

  const existingQuestions = await prisma.question.findMany({
    select: { id: true, slug: true, title: true, normalizedHash: true },
  });

  const existingTitleSet = new Set<string>();
  const existingHashSet = new Set<string>();
  const existingSlugSet = new Set<string>();
  for (const q of existingQuestions) {
    existingTitleSet.add(stripLeadingNumber(q.title).toLowerCase());
    existingHashSet.add(q.normalizedHash);
    existingSlugSet.add(q.slug);
  }

  const topics = await prisma.topic.findMany({
    select: { id: true, slug: true, name: true },
  });
  const topicBySlug = new Map<string, { id: string; slug: string; name: string }>(
    topics.map((t) => [t.slug, t]),
  );
  const topicByNameLower = new Map<string, { id: string; slug: string; name: string }>(
    topics.map((t) => [t.name.toLowerCase(), t]),
  );

  const companies = await prisma.company.findMany({
    select: { id: true, slug: true, name: true, aliases: true },
  });
  const companyBySlug = new Map<string, { id: string; slug: string; name: string }>();
  const companyByKey = new Map<string, { id: string; slug: string; name: string }>();
  for (const c of companies) {
    companyBySlug.set(c.slug, c);
    companyByKey.set(c.slug.toLowerCase(), c);
    companyByKey.set(c.name.toLowerCase(), c);
    companyByKey.set(c.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), c);
    for (const alias of c.aliases) {
      companyByKey.set(alias.toLowerCase(), c);
    }
  }

  async function resolveTopic(rawTopicName: string): Promise<{ id: string; slug: string; name: string }> {
    const cleanedName = rawTopicName.trim();
    const alias = TOPIC_ALIASES.get(cleanedName.toLowerCase());
    const targetSlug = alias?.slug ?? slugify(cleanedName, 80);
    const targetName = alias?.name ?? cleanedName;

    const existing = topicBySlug.get(targetSlug) ?? topicByNameLower.get(targetName.toLowerCase());
    if (existing) return existing;

    const created = await prisma.topic.create({
      data: {
        slug: targetSlug,
        ...bundledCompanyLogo(targetSlug),
        name: targetName,
        category: mapTopicCategory(targetSlug),
        isActive: true,
        displayOrder: 100,
      },
      select: { id: true, slug: true, name: true },
    });
    topicBySlug.set(created.slug, created);
    topicByNameLower.set(created.name.toLowerCase(), created);
    return created;
  }

  async function resolveCompany(rawCompanyName: string): Promise<{ id: string; slug: string; name: string }> {
    const cleanedName = rawCompanyName.trim();
    const keyLower = cleanedName.toLowerCase();
    const keyNorm = keyLower.replace(/[^a-z0-9]+/g, ' ').trim();
    const aliasSlug = COMPANY_SLUG_ALIASES.get(keyLower) ?? COMPANY_SLUG_ALIASES.get(keyNorm);

    const existing =
      (aliasSlug ? companyBySlug.get(aliasSlug) : undefined) ??
      companyByKey.get(keyLower) ??
      companyByKey.get(keyNorm) ??
      companyBySlug.get(slugify(cleanedName, 80));

    if (existing) return existing;

    const targetSlug = aliasSlug ?? slugify(cleanedName, 80);
    const meta = NEW_COMPANY_META[targetSlug];
    const displayName = meta?.name ?? cleanedName;

    const created = await prisma.company.upsert({
      where: { slug: targetSlug },
      update: { isPublished: true },
      create: {
        slug: targetSlug,
        name: displayName,
        aliases: displayName !== cleanedName ? [cleanedName] : [],
        category: meta?.category ?? 'Product-Based Companies',
        industry: meta?.industry ?? 'IT & Software',
        companyType: meta?.companyType ?? 'Product',
        tagline: meta?.tagline ?? `${displayName} technical interview and coding preparation`,
        brandColor: meta?.brandColor ?? '#2563EB',
        difficulty: DifficultyLevel.INTERMEDIATE,
        isPublished: true,
        popularityScore: 100,
        displayOrder: 500,
        overview: `${displayName} technical interview and coding preparation track on Hyrkode.`,
        contentType: ContentType.OFFICIAL,
        verificationStatus: VerificationStatus.VERIFIED,
      },
      select: { id: true, slug: true, name: true },
    });
    companyBySlug.set(created.slug, created);
    companyByKey.set(created.slug, created);
    companyByKey.set(created.name.toLowerCase(), created);
    companyByKey.set(keyLower, created);
    return created;
  }

  let inserted = 0;
  let skipped = 0;

  for (const item of items) {
    const cleanTitle = stripLeadingNumber(item.title);
    const titleKey = cleanTitle.toLowerCase();
    const aliasedTitleKey = KNOWN_TITLE_ALIASES.get(titleKey);
    const { statement, constraintsText } = splitStatementAndConstraints(item.rawStatement);
    const normalizedHash = computeHash(cleanTitle, statement);

    if (
      existingTitleSet.has(titleKey) ||
      (aliasedTitleKey && existingTitleSet.has(aliasedTitleKey)) ||
      existingHashSet.has(normalizedHash)
    ) {
      skipped += 1;
      continue;
    }

    const baseSlug = slugify(cleanTitle, 130) || `question-${item.batchIndex}`;
    let slug = baseSlug;
    let suffix = 2;
    while (existingSlugSet.has(slug)) {
      slug = `${baseSlug.slice(0, 125)}-${suffix}`;
      suffix += 1;
    }

    const rawTopicNames = item.topicsCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const resolvedTopics: Array<{ id: string; slug: string; name: string }> = [];
    const seenTopicIds = new Set<string>();
    for (const rawTopic of rawTopicNames) {
      const resolved = await resolveTopic(rawTopic);
      if (!seenTopicIds.has(resolved.id)) {
        seenTopicIds.add(resolved.id);
        resolvedTopics.push(resolved);
      }
    }
    if (resolvedTopics.length === 0) {
      resolvedTopics.push(await resolveTopic('Arrays'));
    }

    const rawCompanyNames = item.companiesCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const resolvedCompanies: Array<{ id: string; slug: string; name: string }> = [];
    const seenCompanyIds = new Set<string>();
    for (const rawComp of rawCompanyNames) {
      const resolved = await resolveCompany(rawComp);
      if (!seenCompanyIds.has(resolved.id)) {
        seenCompanyIds.add(resolved.id);
        resolvedCompanies.push(resolved);
      }
    }

    const sampleCases = parseExamples(item.rawExamples);
    const difficulty = mapDifficulty(item.difficulty);
    const shortPreview = statement.slice(0, 295).trim();
    const now = new Date();

    const primaryTopic = resolvedTopics[0];
    if (!primaryTopic) throw new Error(`No primary topic resolved for ${cleanTitle}`);

    await prisma.$transaction(async (tx) => {
      const created = await tx.question.create({
        data: {
          slug,
          title: cleanTitle,
          statement,
          shortPreview,
          format: QuestionFormat.CODING,
          difficulty,
          categorySlug: 'dsa',
          topicId: primaryTopic.id,
          sourceName: item.sourceName,
          sourceType: 'OTHER',
          attributionText: item.sourceName,
          reviewState: 'VERIFIED',
          adminNotes: `Coding batch ${item.file} #${item.batchIndex} · ${item.sourceName} · ${cleanTitle}`,
          inputFormat: 'Read input in the format shown in the sample examples.',
          outputFormat: 'Print the output in the exact format shown in the sample examples.',
          constraintsText,
          tags: resolvedTopics.map((t) => t.name),
          companySlugs: resolvedCompanies.map((c) => c.slug),
          sampleCases: sampleCases.length > 0 ? (sampleCases as unknown as object) : undefined,
          executionMode: 'STDIN_STDOUT',
          contentType: ContentType.CANDIDATE_REPORTED,
          verificationStatus: VerificationStatus.VERIFIED,
          normalizedHash,
          timeEstimateSec: difficulty === DifficultyLevel.BEGINNER ? 900 : difficulty === DifficultyLevel.ADVANCED ? 2400 : 1500,
          publishedAt: now,
        },
        select: { id: true },
      });

      await tx.questionTopic.createMany({
        data: resolvedTopics.map((t) => ({
          questionId: created.id,
          topicId: t.id,
        })),
        skipDuplicates: true,
      });

      if (resolvedCompanies.length > 0) {
        await tx.questionCompany.createMany({
          data: resolvedCompanies.map((c) => ({
            questionId: created.id,
            companyId: c.id,
          })),
          skipDuplicates: true,
        });
      }

      if (sampleCases.length > 0) {
        await tx.codeTestCase.createMany({
          data: sampleCases.map((sc, orderIndex) => ({
            questionId: created.id,
            orderIndex,
            input: sc.input,
            expectedOutput: sc.output,
            isSample: true,
            isHidden: false,
            weight: 1,
            comparisonMode: 'TRIM',
            explanation: sc.explanation ?? null,
          })),
        });
      }
    });

    existingTitleSet.add(titleKey);
    existingHashSet.add(normalizedHash);
    existingSlugSet.add(slug);
    inserted += 1;
  }

  // Ensure serial_number sequence matches MAX(serial_number) cleanly with zero gaps
  const counts = await prisma.$queryRaw<{ total: bigint; min_sn: number | null; max_sn: number | null }[]>`
    SELECT COUNT(*) AS total, MIN(serial_number) AS min_sn, MAX(serial_number) AS max_sn FROM questions
  `;
  const row = counts[0];
  await prisma.$executeRaw`
    SELECT setval(
      pg_get_serial_sequence('questions', 'serial_number'),
      GREATEST(COALESCE((SELECT MAX(serial_number) FROM questions), 1), 1),
      COALESCE((SELECT COUNT(*) > 0 FROM questions), false)
    )
  `;

  console.log(
    `Seeding complete! Inserted=${inserted}, Skipped=${skipped}, TotalQuestionsInDB=${row?.total ?? 0}, SerialRange=${row?.min_sn ?? 0}..${row?.max_sn ?? 0}`,
  );
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error('Batch seeding failed:', err);
  process.exit(1);
});

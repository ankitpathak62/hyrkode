import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import {
  ContentType,
  DifficultyLevel,
  QuestionFormat,
  VerificationStatus,
  AdminUpsertQuestionSchema,
  type AdminDashboardDto,
  type AdminQuestionDetailDto,
  type AdminQuestionListItemDto,
  type AdminTopicItemDto,
  type AdminUpsertQuestionInput,
  type AdminUpsertTopicInput,
  type BulkImportResponseDto,
  type BulkImportValidationRow,
} from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

export interface AdminActorContext {
  userId?: string;
  isDevBypass?: boolean;
  ipAddress?: string;
}

export interface AdminQuestionsQuery {
  q?: string;
  company?: string;
  topic?: string;
  difficulty?: string;
  format?: string;
  status?: string;
  tag?: string;
  sort?: 'newest' | 'oldest' | 'most_solved' | 'difficulty';
  page?: number;
  limit?: number;
}

function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

function normalizeHash(title: string, statement: string): string {
  const canonical = `${title}::${statement}`
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  return createHash('sha256').update(canonical).digest('hex');
}

function parseCsvRecords(csvText: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i]!;
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim().length > 0));
  if (nonEmptyRows.length < 2) return [];

  const headers = nonEmptyRows[0]!.map((h) => h.trim());
  const out: Array<Record<string, string>> = [];
  for (let i = 1; i < nonEmptyRows.length; i++) {
    const record: Record<string, string> = {};
    const values = nonEmptyRows[i]!;
    headers.forEach((h, idx) => {
      if (h) record[h] = (values[idx] ?? '').trim();
    });
    out.push(record);
  }
  return out;
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  private resolveAuditUserId(actor: AdminActorContext): string | null {
    if (!actor.userId || actor.isDevBypass) return null;
    if (actor.userId === '00000000-0000-0000-0000-000000000000') return null;
    return actor.userId;
  }

  async getDashboard(): Promise<AdminDashboardDto> {
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    const fourteenDaysAgo = new Date(Date.now() - 13 * 24 * 60 * 60 * 1000);
    fourteenDaysAgo.setUTCHours(0, 0, 0, 0);

    const [
      totalQuestions,
      publishedQuestions,
      draftQuestions,
      pendingReview,
      totalCompanies,
      totalTopics,
      questionsAddedToday,
      allQuestionsMeta,
      companies,
      recentRows,
    ] = await Promise.all([
      this.prisma.question.count(),
      this.prisma.question.count({ where: { verificationStatus: 'VERIFIED' } }),
      this.prisma.question.count({ where: { verificationStatus: 'DRAFT' } }),
      this.prisma.question.count({ where: { verificationStatus: 'PENDING_REVIEW' } }),
      this.prisma.company.count({ where: { isPublished: true } }),
      this.prisma.topic.count(),
      this.prisma.question.count({ where: { createdAt: { gte: startOfToday } } }),
      this.prisma.question.findMany({
        select: {
          difficulty: true,
          format: true,
          companySlugs: true,
          createdAt: true,
        },
      }),
      this.prisma.company.findMany({
        where: { isPublished: true },
        select: { slug: true, name: true, logoUrl: true },
      }),
      this.prisma.question.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          topic: true,
          companies: { include: { company: true } },
          topics: { include: { topic: true } },
        },
      }),
    ]);

    const companyMap = new Map(companies.map((c) => [c.slug, c]));
    const diffCounts = new Map<string, number>([
      [DifficultyLevel.BEGINNER, 0],
      [DifficultyLevel.INTERMEDIATE, 0],
      [DifficultyLevel.ADVANCED, 0],
    ]);
    const typeCounts = new Map<string, number>();
    const companyCounts = new Map<string, number>();
    const dayCounts = new Map<string, number>();

    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
      dayCounts.set(d.toISOString().slice(0, 10), 0);
    }

    let mcqQuestions = 0;
    let codingQuestions = 0;

    for (const q of allQuestionsMeta) {
      diffCounts.set(q.difficulty, (diffCounts.get(q.difficulty) ?? 0) + 1);
      typeCounts.set(q.format, (typeCounts.get(q.format) ?? 0) + 1);

      if (q.format === 'MCQ' || q.format === 'MSQ' || q.format === 'TRUE_FALSE') {
        mcqQuestions++;
      }
      if (q.format === 'CODING') {
        codingQuestions++;
      }

      for (const slug of q.companySlugs) {
        companyCounts.set(slug, (companyCounts.get(slug) ?? 0) + 1);
      }

      const dayKey = q.createdAt.toISOString().slice(0, 10);
      if (dayCounts.has(dayKey)) {
        dayCounts.set(dayKey, (dayCounts.get(dayKey) ?? 0) + 1);
      }
    }

    const byDifficulty = [
      { key: DifficultyLevel.BEGINNER, name: 'Easy', count: diffCounts.get(DifficultyLevel.BEGINNER) ?? 0 },
      { key: DifficultyLevel.INTERMEDIATE, name: 'Medium', count: diffCounts.get(DifficultyLevel.INTERMEDIATE) ?? 0 },
      { key: DifficultyLevel.ADVANCED, name: 'Hard', count: diffCounts.get(DifficultyLevel.ADVANCED) ?? 0 },
    ];

    const byType = Array.from(typeCounts.entries())
      .map(([key, count]) => ({ key, name: key.replace(/_/g, ' '), count }))
      .sort((a, b) => b.count - a.count);

    const byCompany = Array.from(companyCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([slug, count]) => {
        const meta = companyMap.get(slug);
        return {
          slug,
          name: meta?.name ?? slug.toUpperCase(),
          logoUrl: meta?.logoUrl ?? null,
          count,
        };
      });

    const overTime = Array.from(dayCounts.entries()).map(([date, count]) => ({
      date,
      count,
    }));

    const nodeEnv = process.env.NODE_ENV ?? 'development';
    const adminAuthEnabled = process.env.ADMIN_AUTH_ENABLED !== 'false';

    return {
      config: {
        environment: nodeEnv,
        adminAuthEnabled,
        devBypassActive: nodeEnv === 'development' && !adminAuthEnabled,
      },
      stats: {
        totalQuestions,
        publishedQuestions,
        draftQuestions,
        pendingReview,
        totalCompanies,
        totalTopics,
        mcqQuestions,
        codingQuestions,
        questionsAddedToday,
      },
      charts: {
        byDifficulty,
        byType,
        byCompany,
        overTime,
      },
      recentQuestions: recentRows.map((r) => this.mapQuestionListItem(r, companyMap)),
    };
  }

  async listQuestions(query: AdminQuestionsQuery) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
    const qText = query.q?.trim();

    const andFilters: Array<Record<string, unknown>> = [];

    if (qText) {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(qText);
      andFilters.push({
        OR: [
          { title: { contains: qText, mode: 'insensitive' } },
          { slug: { contains: qText, mode: 'insensitive' } },
          ...(isUuid ? [{ id: qText }] : []),
        ],
      });
    }

    if (query.company && query.company !== 'all') {
      andFilters.push({
        OR: [
          { companySlugs: { has: query.company } },
          { companies: { some: { company: { slug: query.company } } } },
        ],
      });
    }

    if (query.topic && query.topic !== 'all') {
      andFilters.push({
        OR: [
          { topic: { slug: query.topic } },
          { topicId: /^[0-9a-f-]{36}$/i.test(query.topic) ? query.topic : undefined },
          { topics: { some: { topic: { slug: query.topic } } } },
        ],
      });
    }

    if (query.difficulty && query.difficulty !== 'all') {
      andFilters.push({ difficulty: query.difficulty as DifficultyLevel });
    }

    if (query.format && query.format !== 'all') {
      andFilters.push({ format: query.format as QuestionFormat });
    }

    if (query.status && query.status !== 'all') {
      andFilters.push({ verificationStatus: query.status as VerificationStatus });
    }

    if (query.tag && query.tag !== 'all') {
      andFilters.push({ tags: { has: query.tag } });
    }

    const where = andFilters.length ? { AND: andFilters } : {};

    let orderBy: Array<Record<string, 'asc' | 'desc'>> = [{ createdAt: 'desc' }];
    if (query.sort === 'oldest') orderBy = [{ createdAt: 'asc' }];
    if (query.sort === 'most_solved') orderBy = [{ solveCount: 'desc' }, { createdAt: 'desc' }];
    if (query.sort === 'difficulty') orderBy = [{ difficulty: 'asc' }, { createdAt: 'desc' }];

    const [total, rows, companies] = await Promise.all([
      this.prisma.question.count({ where }),
      this.prisma.question.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          topic: true,
          companies: { include: { company: true } },
          topics: { include: { topic: true } },
        },
      }),
      this.prisma.company.findMany({
        select: { id: true, slug: true, name: true, logoUrl: true },
      }),
    ]);

    const companyMap = new Map(companies.map((c) => [c.slug, c]));

    return {
      data: rows.map((row) => this.mapQuestionListItem(row, companyMap)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getQuestionById(id: string): Promise<AdminQuestionDetailDto> {
    const row = await this.prisma.question.findUnique({
      where: { id },
      include: {
        topic: true,
        companies: { include: { company: true } },
        topics: { include: { topic: true } },
        codeTestCases: { orderBy: { orderIndex: 'asc' } },
      },
    });
    if (!row) {
      throw new NotFoundException(`Question "${id}" not found`);
    }

    const companies = await this.prisma.company.findMany({
      where: { slug: { in: row.companySlugs } },
      select: { id: true, slug: true, name: true, logoUrl: true },
    });
    const companyMap = new Map(companies.map((c) => [c.slug, c]));
    const listItem = this.mapQuestionListItem(row, companyMap);

    return {
      ...listItem,
      statement: row.statement,
      questionLanguage: row.questionLanguage,
      timeEstimateSec: row.timeEstimateSec,
      roleTags: row.roleTags,
      options: (row.options as Array<{ id: string; text: string }> | null) ?? null,
      correctAnswer: row.correctAnswer ?? null,
      explanation: row.explanation,
      imageUrl: row.imageUrl,
      codeSnippet: row.codeSnippet,
      inputFormat: row.inputFormat,
      outputFormat: row.outputFormat,
      constraintsText: row.constraintsText,
      starterCode: (row.starterCode as Record<string, string> | null) ?? null,
      sampleCases:
        (row.sampleCases as Array<{ input: string; output: string; explanation?: string }> | null) ??
        null,
      functionSignature: row.functionSignature,
      timeLimitMs: row.timeLimitMs,
      memoryLimitMb: row.memoryLimitMb,
      executionMode: row.executionMode,
      sqlDialect: row.sqlDialect,
      sqlSchema: row.sqlSchema,
      sqlSampleTables: row.sqlSampleTables ?? null,
      testCases: row.codeTestCases.map((tc) => ({
        id: tc.id,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isSample: tc.isSample,
        isHidden: tc.isHidden,
        weight: tc.weight,
        comparisonMode: (tc.comparisonMode === 'EXACT' ? 'EXACT' : 'TRIM') as 'EXACT' | 'TRIM',
        explanation: tc.explanation ?? undefined,
      })),
      sourceName: row.sourceName,
      sourceUrl: row.sourceUrl,
      contentType: row.contentType as ContentType,
      attributionText: row.attributionText,
      adminNotes: row.adminNotes,
      isDailyChallenge: row.isDailyChallenge,
    };
  }

  async upsertQuestion(
    existingId: string | null,
    input: AdminUpsertQuestionInput,
    actor: AdminActorContext,
  ): Promise<AdminQuestionDetailDto> {
    const existing = existingId
      ? await this.prisma.question.findUnique({ where: { id: existingId } })
      : null;
    if (existingId && !existing) {
      throw new NotFoundException(`Question "${existingId}" not found`);
    }

    // Deduplicate company slugs and validate against existing Company directory
    const uniqueCompanySlugs = Array.from(
      new Set(input.companySlugs.map((s) => s.trim().toLowerCase()).filter(Boolean)),
    );
    const matchedCompanies = uniqueCompanySlugs.length
      ? await this.prisma.company.findMany({
          where: { slug: { in: uniqueCompanySlugs } },
          select: { id: true, slug: true },
        })
      : [];

    if (matchedCompanies.length !== uniqueCompanySlugs.length) {
      const foundSet = new Set(matchedCompanies.map((c) => c.slug));
      const unknown = uniqueCompanySlugs.filter((s) => !foundSet.has(s));
      throw new BadRequestException(
        `Unknown company tag(s): ${unknown.join(', ')}. Please create companies first via Company Management.`,
      );
    }

    // Deduplicate topic IDs and validate they exist
    const uniqueTopicIds = Array.from(new Set(input.topicIds));
    const matchedTopics = await this.prisma.topic.findMany({
      where: { id: { in: uniqueTopicIds } },
      select: { id: true },
    });
    if (matchedTopics.length !== uniqueTopicIds.length) {
      throw new BadRequestException('One or more selected topic IDs do not exist');
    }
    const primaryTopicId =
      input.primaryTopicId && uniqueTopicIds.includes(input.primaryTopicId)
        ? input.primaryTopicId
        : uniqueTopicIds[0]!;

    // Compute unique clean slug
    let resolvedSlug = input.slug?.trim() || slugify(input.title) || `question-${randomUUID().slice(0, 8)}`;
    const slugCollision = await this.prisma.question.findUnique({
      where: { slug: resolvedSlug },
      select: { id: true },
    });
    if (slugCollision && slugCollision.id !== existingId) {
      if (input.slug) {
        throw new ConflictException(`Question slug "${resolvedSlug}" is already in use`);
      }
      resolvedSlug = `${resolvedSlug}-${randomUUID().slice(0, 6)}`;
    }

    const hash = normalizeHash(input.title, input.statement);
    const uniqueTags = Array.from(new Set(input.tags.map((t) => t.trim()).filter(Boolean)));
    const uniqueRoleTags = Array.from(
      new Set(input.roleTags.map((t) => t.trim()).filter(Boolean)),
    );

    // Ensure hidden test cases never leak into public sampleCases JSON
    const publicSamplesFromTestCases = input.testCases
      ? input.testCases
          .filter((tc) => tc.isSample && !tc.isHidden)
          .map((tc) => ({
            input: tc.input,
            output: tc.expectedOutput,
            ...(tc.explanation ? { explanation: tc.explanation } : {}),
          }))
      : null;

    const effectiveSampleCases =
      publicSamplesFromTestCases && publicSamplesFromTestCases.length > 0
        ? publicSamplesFromTestCases
        : input.sampleCases ?? undefined;

    const publishedAt =
      input.verificationStatus === VerificationStatus.VERIFIED
        ? existing?.publishedAt ?? new Date()
        : existing?.publishedAt ?? null;

    const savedId = await this.prisma.$transaction(async (tx) => {
      const baseData = {
        slug: resolvedSlug,
        title: input.title.trim(),
        statement: input.statement.trim(),
        shortPreview:
          input.shortPreview?.trim() ||
          input.statement.replace(/\s+/g, ' ').trim().slice(0, 180),
        format: input.format,
        difficulty: input.difficulty,
        categorySlug: input.categorySlug,
        topicId: primaryTopicId,
        questionLanguage: input.questionLanguage,
        timeEstimateSec: input.timeEstimateSec,
        verificationStatus: input.verificationStatus,
        reviewState: input.reviewState,
        companySlugs: uniqueCompanySlugs,
        tags: uniqueTags,
        roleTags: uniqueRoleTags,
        options:
          input.options !== undefined
            ? (input.options as object | undefined)
            : undefined,
        correctAnswer:
          input.correctAnswer !== undefined
            ? (input.correctAnswer as object | undefined)
            : undefined,
        explanation: input.explanation ?? null,
        imageUrl: input.imageUrl?.trim() || null,
        codeSnippet: input.codeSnippet ?? null,
        inputFormat: input.inputFormat ?? null,
        outputFormat: input.outputFormat ?? null,
        constraintsText: input.constraintsText ?? null,
        starterCode:
          input.starterCode !== undefined
            ? (input.starterCode as object | undefined)
            : undefined,
        sampleCases:
          effectiveSampleCases !== undefined
            ? (effectiveSampleCases as object | undefined)
            : undefined,
        functionSignature: input.functionSignature ?? null,
        timeLimitMs: input.timeLimitMs,
        memoryLimitMb: input.memoryLimitMb,
        executionMode: input.executionMode,
        sqlDialect: input.sqlDialect ?? null,
        sqlSchema: input.sqlSchema ?? null,
        sqlSampleTables:
          input.sqlSampleTables !== undefined
            ? (input.sqlSampleTables as object | undefined)
            : undefined,
        sourceName: input.sourceName?.trim() || null,
        sourceUrl: input.sourceUrl?.trim() || null,
        sourceType: input.sourceType,
        contentType: input.contentType,
        attributionText: input.attributionText ?? null,
        adminNotes: input.adminNotes ?? null,
        isDailyChallenge: input.isDailyChallenge,
        normalizedHash: hash,
        publishedAt,
      };

      const record = existing
        ? await tx.question.update({
            where: { id: existing.id },
            data: baseData,
            select: { id: true },
          })
        : await tx.question.create({
            data: baseData,
            select: { id: true },
          });

      // Sync relational M2M QuestionCompany join table
      await tx.questionCompany.deleteMany({ where: { questionId: record.id } });
      if (matchedCompanies.length > 0) {
        await tx.questionCompany.createMany({
          data: matchedCompanies.map((c) => ({
            questionId: record.id,
            companyId: c.id,
          })),
          skipDuplicates: true,
        });
      }

      // Sync relational M2M QuestionTopic join table
      await tx.questionTopic.deleteMany({ where: { questionId: record.id } });
      await tx.questionTopic.createMany({
        data: uniqueTopicIds.map((topicId) => ({
          questionId: record.id,
          topicId,
        })),
        skipDuplicates: true,
      });

      // Sync coding/SQL test cases when explicitly submitted
      if (input.testCases !== undefined) {
        await tx.codeTestCase.deleteMany({ where: { questionId: record.id } });
        if (input.testCases.length > 0) {
          await tx.codeTestCase.createMany({
            data: input.testCases.map((tc, idx) => ({
              questionId: record.id,
              orderIndex: idx + 1,
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              isSample: tc.isSample,
              isHidden: tc.isHidden,
              weight: tc.weight ?? 1,
              comparisonMode: tc.comparisonMode ?? 'TRIM',
              explanation: tc.explanation ?? null,
            })),
          });
        }
      }

      await tx.adminAuditLog.create({
        data: {
          actorUserId: this.resolveAuditUserId(actor),
          actorLabel: actor.isDevBypass ? 'local-dev-admin' : 'admin',
          action: existing ? 'UPDATE_QUESTION' : 'CREATE_QUESTION',
          entityType: 'Question',
          entityId: record.id,
          metadata: {
            slug: resolvedSlug,
            title: input.title,
            companies: uniqueCompanySlugs,
            topicsCount: uniqueTopicIds.length,
            status: input.verificationStatus,
          },
          ipAddress: actor.ipAddress ?? null,
        },
      });

      return record.id;
    });

    return this.getQuestionById(savedId);
  }

  async publishQuestion(
    id: string,
    publish: boolean,
    actor: AdminActorContext,
  ): Promise<AdminQuestionDetailDto> {
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Question "${id}" not found`);

    await this.prisma.$transaction(async (tx) => {
      await tx.question.update({
        where: { id },
        data: {
          verificationStatus: publish
            ? VerificationStatus.VERIFIED
            : VerificationStatus.DRAFT,
          ...(publish ? { reviewState: 'VERIFIED', publishedAt: existing.publishedAt ?? new Date() } : {}),
        },
      });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: this.resolveAuditUserId(actor),
          actorLabel: actor.isDevBypass ? 'local-dev-admin' : 'admin',
          action: publish ? 'PUBLISH_QUESTION' : 'UNPUBLISH_QUESTION',
          entityType: 'Question',
          entityId: id,
          metadata: { slug: existing.slug },
          ipAddress: actor.ipAddress ?? null,
        },
      });
    });

    return this.getQuestionById(id);
  }

  async duplicateQuestion(
    id: string,
    actor: AdminActorContext,
  ): Promise<AdminQuestionDetailDto> {
    const src = await this.getQuestionById(id);
    const copySlug = `${src.slug}-copy-${randomUUID().slice(0, 5)}`.slice(0, 140);
    return this.upsertQuestion(
      null,
      {
        title: `${src.title} (Copy)`.slice(0, 250),
        slug: copySlug,
        statement: src.statement,
        shortPreview: src.shortPreview ?? undefined,
        format: src.format,
        difficulty: src.difficulty,
        categorySlug: src.categorySlug,
        questionLanguage: src.questionLanguage ?? 'Multi-Language',
        timeEstimateSec: src.timeEstimateSec,
        verificationStatus: VerificationStatus.DRAFT,
        reviewState: 'PENDING_VERIFICATION',
        companySlugs: src.companies.map((c) => c.slug),
        topicIds: src.topics.map((t) => t.id),
        tags: src.tags,
        roleTags: src.roleTags,
        options: src.options,
        correctAnswer: src.correctAnswer,
        explanation: src.explanation,
        imageUrl: src.imageUrl,
        codeSnippet: src.codeSnippet,
        inputFormat: src.inputFormat,
        outputFormat: src.outputFormat,
        constraintsText: src.constraintsText,
        starterCode: src.starterCode,
        sampleCases: src.sampleCases,
        functionSignature: src.functionSignature,
        timeLimitMs: src.timeLimitMs ?? 2000,
        memoryLimitMb: src.memoryLimitMb ?? 256,
        executionMode: (src.executionMode as 'STDIN_STDOUT' | 'FUNCTION_HARNESS') ?? 'STDIN_STDOUT',
        sqlDialect: src.sqlDialect,
        sqlSchema: src.sqlSchema,
        sqlSampleTables: src.sqlSampleTables,
        testCases: src.testCases.map(({ id: _id, ...rest }) => rest),
        sourceName: src.sourceName,
        sourceUrl: src.sourceUrl,
        sourceType: (src.sourceType as AdminUpsertQuestionInput['sourceType']) ?? 'ADMIN_CREATED',
        contentType: src.contentType,
        attributionText: src.attributionText,
        adminNotes: src.adminNotes,
        isDailyChallenge: false,
      },
      actor,
    );
  }

  async deleteQuestion(id: string, actor: AdminActorContext) {
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Question "${id}" not found`);

    await this.prisma.$transaction(async (tx) => {
      await tx.question.delete({ where: { id } });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: this.resolveAuditUserId(actor),
          actorLabel: actor.isDevBypass ? 'local-dev-admin' : 'admin',
          action: 'DELETE_QUESTION',
          entityType: 'Question',
          entityId: id,
          metadata: { slug: existing.slug, title: existing.title },
          ipAddress: actor.ipAddress ?? null,
        },
      });
    });

    return { deleted: true, id, slug: existing.slug };
  }

  async importQuestions(
    payload: {
      format: 'json' | 'csv';
      data: string | Array<Record<string, unknown>>;
      dryRun?: boolean;
    },
    actor: AdminActorContext,
  ): Promise<BulkImportResponseDto> {
    const rawRows: Array<Record<string, unknown>> =
      payload.format === 'csv'
        ? parseCsvRecords(typeof payload.data === 'string' ? payload.data : '')
        : Array.isArray(payload.data)
          ? payload.data
          : JSON.parse(typeof payload.data === 'string' ? payload.data : '[]');

    if (!Array.isArray(rawRows) || rawRows.length === 0) {
      throw new BadRequestException('Import file contains zero rows');
    }

    const [companies, topics, existingQuestions] = await Promise.all([
      this.prisma.company.findMany({ select: { slug: true, name: true, aliases: true } }),
      this.prisma.topic.findMany({ select: { id: true, slug: true, name: true } }),
      this.prisma.question.findMany({ select: { slug: true, normalizedHash: true } }),
    ]);

    const companyLookup = new Map<string, string>();
    for (const c of companies) {
      companyLookup.set(c.slug.toLowerCase(), c.slug);
      companyLookup.set(c.name.toLowerCase(), c.slug);
      for (const a of c.aliases) companyLookup.set(a.toLowerCase(), c.slug);
    }

    const topicLookup = new Map<string, string>();
    for (const t of topics) {
      topicLookup.set(t.id.toLowerCase(), t.id);
      topicLookup.set(t.slug.toLowerCase(), t.id);
      topicLookup.set(t.name.toLowerCase(), t.id);
    }

    const existingSlugs = new Set(existingQuestions.map((q) => q.slug));
    const existingHashes = new Set(existingQuestions.map((q) => q.normalizedHash));

    const results: BulkImportValidationRow[] = [];
    let importedCount = 0;

    for (let i = 0; i < rawRows.length; i++) {
      const r = rawRows[i]!;
      const errors: string[] = [];

      const title = String(r.title ?? '').trim();
      const statement = String(r.statement ?? r.description ?? '').trim();
      const format = String(r.format ?? r.questionType ?? 'MCQ').trim().toUpperCase();
      const difficulty = String(r.difficulty ?? 'INTERMEDIATE').trim().toUpperCase();
      const categorySlug = String(r.categorySlug ?? 'dsa').trim();

      const rawCompanies = Array.isArray(r.companies)
        ? r.companies.map(String)
        : String(r.companies ?? r.companySlugs ?? '')
            .split(/[;|,]/)
            .map((s) => s.trim())
            .filter(Boolean);

      const resolvedCompanies: string[] = [];
      for (const rawCo of rawCompanies) {
        const slug = companyLookup.get(rawCo.toLowerCase());
        if (!slug) errors.push(`Unknown company "${rawCo}"`);
        else if (!resolvedCompanies.includes(slug)) resolvedCompanies.push(slug);
      }

      const rawTopics = Array.isArray(r.topics)
        ? r.topics.map(String)
        : String(r.topics ?? r.topic ?? '')
            .split(/[;|,]/)
            .map((s) => s.trim())
            .filter(Boolean);

      const resolvedTopics: string[] = [];
      for (const rawTop of rawTopics) {
        const tid = topicLookup.get(rawTop.toLowerCase());
        if (!tid) errors.push(`Unknown topic "${rawTop}"`);
        else if (!resolvedTopics.includes(tid)) resolvedTopics.push(tid);
      }

      if (resolvedTopics.length === 0) {
        errors.push('At least one valid topic is required');
      }

      let parsedOptions = r.options;
      if (typeof parsedOptions === 'string' && parsedOptions.trim()) {
        const rawOptionsStr = parsedOptions;
        try {
          parsedOptions = JSON.parse(rawOptionsStr);
        } catch {
          // Support pipe syntax "A:opt1|B:opt2"
          parsedOptions = rawOptionsStr.split('|').map((part: string, idx: number) => {
            const [id, ...rest] = part.split(':');
            return {
              id: rest.length ? id!.trim() : String.fromCharCode(65 + idx),
              text: (rest.length ? rest.join(':') : part).trim(),
            };
          });
        }
      }

      const candidateSlug = r.slug ? slugify(String(r.slug)) : slugify(title);
      const hash = normalizeHash(title, statement);
      const duplicate =
        (candidateSlug && existingSlugs.has(candidateSlug)) || existingHashes.has(hash);
      if (duplicate) {
        errors.push('Duplicate question already exists (matching slug or normalized content)');
      }

      const candidateInput = {
        title,
        slug: candidateSlug || undefined,
        statement,
        format,
        difficulty,
        categorySlug,
        verificationStatus: String(r.status ?? r.verificationStatus ?? 'DRAFT').toUpperCase(),
        reviewState: 'PENDING_VERIFICATION',
        companySlugs: resolvedCompanies,
        topicIds: resolvedTopics,
        tags: Array.isArray(r.tags)
          ? r.tags.map(String)
          : String(r.tags ?? '')
              .split(/[;|,]/)
              .map((s) => s.trim())
              .filter(Boolean),
        options: Array.isArray(parsedOptions) ? parsedOptions : undefined,
        correctAnswer: r.correctAnswer ?? undefined,
        explanation: r.explanation ? String(r.explanation) : undefined,
        sourceName: r.sourceName ? String(r.sourceName) : undefined,
        sourceUrl: r.sourceUrl ? String(r.sourceUrl) : undefined,
        sourceType: String(r.sourceType ?? 'ADMIN_CREATED').toUpperCase(),
        timeEstimateSec: r.timeEstimateSec ? Number(r.timeEstimateSec) : 300,
      };

      const parsed = AdminUpsertQuestionSchema.safeParse(candidateInput);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push(`${issue.path.join('.')}: ${issue.message}`);
        }
      }

      const isValid = errors.length === 0 && parsed.success && !duplicate;
      let normalizedPayload: AdminUpsertQuestionInput | null =
        isValid && parsed.success ? parsed.data : null;

      if (!payload.dryRun && normalizedPayload) {
        try {
          await this.upsertQuestion(null, normalizedPayload, actor);
          importedCount++;
          if (normalizedPayload.slug) existingSlugs.add(normalizedPayload.slug);
          existingHashes.add(hash);
        } catch (err) {
          errors.push(err instanceof Error ? err.message : 'Database write failed');
          normalizedPayload = null;
        }
      }

      results.push({
        rowNumber: i + 1,
        title: title || `Row ${i + 1}`,
        valid: errors.length === 0 && !duplicate,
        duplicate: Boolean(duplicate),
        errors,
        normalizedPayload,
      });
    }

    return {
      dryRun: Boolean(payload.dryRun),
      totalRows: results.length,
      validCount: results.filter((r) => r.valid).length,
      invalidCount: results.filter((r) => !r.valid).length,
      duplicateCount: results.filter((r) => r.duplicate).length,
      importedCount,
      rows: results,
    };
  }

  async listTopics(): Promise<AdminTopicItemDto[]> {
    const [topics, primaryCounts, linkCounts] = await Promise.all([
      this.prisma.topic.findMany({
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        include: {
          parent: { select: { id: true, name: true } },
          _count: { select: { children: true } },
        },
      }),
      this.prisma.question.groupBy({
        by: ['topicId'],
        _count: { _all: true },
      }),
      this.prisma.questionTopic.groupBy({
        by: ['topicId'],
        _count: { _all: true },
      }),
    ]);

    const countMap = new Map<string, number>();
    for (const r of primaryCounts) countMap.set(r.topicId, r._count._all);
    for (const r of linkCounts) {
      countMap.set(r.topicId, Math.max(countMap.get(r.topicId) ?? 0, r._count._all));
    }

    return topics.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      category: t.category,
      description: t.description,
      parentId: t.parentId,
      parentName: t.parent?.name ?? null,
      icon: t.icon,
      isActive: t.isActive,
      displayOrder: t.displayOrder,
      questionsCount: countMap.get(t.id) ?? 0,
      childrenCount: t._count.children,
    }));
  }

  async upsertTopic(
    existingId: string | null,
    input: AdminUpsertTopicInput,
    actor: AdminActorContext,
  ): Promise<AdminTopicItemDto> {
    if (existingId && input.parentId === existingId) {
      throw new BadRequestException('A topic cannot be its own parent');
    }

    const slug = input.slug?.trim() || slugify(input.name);
    const saved = existingId
      ? await this.prisma.topic.update({
          where: { id: existingId },
          data: {
            name: input.name.trim(),
            slug,
            category: input.category.trim(),
            description: input.description ?? null,
            parentId: input.parentId ?? null,
            icon: input.icon ?? null,
            isActive: input.isActive,
            displayOrder: input.displayOrder,
          },
        })
      : await this.prisma.topic.create({
          data: {
            name: input.name.trim(),
            slug,
            category: input.category.trim(),
            description: input.description ?? null,
            parentId: input.parentId ?? null,
            icon: input.icon ?? null,
            isActive: input.isActive,
            displayOrder: input.displayOrder,
          },
        });

    await this.prisma.adminAuditLog.create({
      data: {
        actorUserId: this.resolveAuditUserId(actor),
        actorLabel: actor.isDevBypass ? 'local-dev-admin' : 'admin',
        action: existingId ? 'UPDATE_TOPIC' : 'CREATE_TOPIC',
        entityType: 'Topic',
        entityId: saved.id,
        metadata: { slug: saved.slug, name: saved.name },
        ipAddress: actor.ipAddress ?? null,
      },
    });

    const all = await this.listTopics();
    return all.find((t) => t.id === saved.id)!;
  }

  async deleteTopic(
    id: string,
    reassignToTopicId: string | undefined,
    actor: AdminActorContext,
  ) {
    const existing = await this.prisma.topic.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Topic "${id}" not found`);

    const [primaryUsage, m2mUsage] = await Promise.all([
      this.prisma.question.count({ where: { topicId: id } }),
      this.prisma.questionTopic.count({ where: { topicId: id } }),
    ]);

    if ((primaryUsage > 0 || m2mUsage > 0) && !reassignToTopicId) {
      throw new BadRequestException(
        `Cannot delete topic "${existing.name}" while ${Math.max(primaryUsage, m2mUsage)} question(s) reference it. Select a replacement topic to reassign first.`,
      );
    }

    if (reassignToTopicId === id) {
      throw new BadRequestException('Replacement topic must be different from deleted topic');
    }

    await this.prisma.$transaction(async (tx) => {
      if (reassignToTopicId) {
        const replacement = await tx.topic.findUnique({
          where: { id: reassignToTopicId },
        });
        if (!replacement) {
          throw new BadRequestException('Replacement topic not found');
        }
        await tx.question.updateMany({
          where: { topicId: id },
          data: { topicId: reassignToTopicId },
        });
        const oldLinks = await tx.questionTopic.findMany({ where: { topicId: id } });
        for (const link of oldLinks) {
          await tx.questionTopic.upsert({
            where: {
              questionId_topicId: {
                questionId: link.questionId,
                topicId: reassignToTopicId,
              },
            },
            update: {},
            create: { questionId: link.questionId, topicId: reassignToTopicId },
          });
        }
        await tx.questionTopic.deleteMany({ where: { topicId: id } });
      }

      await tx.topic.delete({ where: { id } });

      await tx.adminAuditLog.create({
        data: {
          actorUserId: this.resolveAuditUserId(actor),
          actorLabel: actor.isDevBypass ? 'local-dev-admin' : 'admin',
          action: 'DELETE_TOPIC',
          entityType: 'Topic',
          entityId: id,
          metadata: {
            deletedName: existing.name,
            reassignedToTopicId: reassignToTopicId ?? null,
          },
          ipAddress: actor.ipAddress ?? null,
        },
      });
    });

    return { deleted: true, id };
  }

  async listTags() {
    const rows = await this.prisma.question.findMany({
      select: { tags: true },
    });
    const counts = new Map<string, number>();
    for (const r of rows) {
      for (const t of r.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }

  async renameTag(fromTag: string, toTag: string, actor: AdminActorContext) {
    const cleanFrom = fromTag.trim();
    const cleanTo = toTag.trim();
    if (!cleanFrom || !cleanTo) {
      throw new BadRequestException('Both source and target tag names are required');
    }

    const matching = await this.prisma.question.findMany({
      where: { tags: { has: cleanFrom } },
      select: { id: true, tags: true },
    });

    await this.prisma.$transaction(async (tx) => {
      for (const q of matching) {
        const updatedTags = Array.from(
          new Set(q.tags.map((t) => (t === cleanFrom ? cleanTo : t))),
        );
        await tx.question.update({
          where: { id: q.id },
          data: { tags: updatedTags },
        });
      }
      await tx.adminAuditLog.create({
        data: {
          actorUserId: this.resolveAuditUserId(actor),
          actorLabel: actor.isDevBypass ? 'local-dev-admin' : 'admin',
          action: 'RENAME_TAG',
          entityType: 'Tag',
          metadata: { from: cleanFrom, to: cleanTo, updatedCount: matching.length },
          ipAddress: actor.ipAddress ?? null,
        },
      });
    });

    return { updatedCount: matching.length, from: cleanFrom, to: cleanTo };
  }

  async listAssessments() {
    return this.prisma.mockTest.findMany({
      orderBy: [{ createdAt: 'desc' }],
      include: {
        company: { select: { id: true, slug: true, name: true, logoUrl: true } },
        _count: { select: { attempts: true } },
      },
    });
  }

  async listAuditLogs(limit = 60) {
    return this.prisma.adminAuditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: Math.min(200, Math.max(1, limit)),
      include: {
        actor: { select: { id: true, username: true, email: true } },
      },
    });
  }

  private mapQuestionListItem(
    row: {
      id: string;
      slug: string;
      title: string;
      shortPreview: string | null;
      format: string;
      difficulty: string;
      categorySlug: string;
      verificationStatus: string;
      reviewState: string;
      sourceType: string;
      solveCount: number;
      companySlugs: string[];
      tags: string[];
      createdAt: Date;
      updatedAt: Date;
      publishedAt: Date | null;
      topic: { id: string; slug: string; name: string };
      companies?: Array<{
        company: { id: string; slug: string; name: string; logoUrl: string | null };
      }>;
      topics?: Array<{
        topic: { id: string; slug: string; name: string };
      }>;
    },
    companyMap: Map<string, { id?: string; slug: string; name: string; logoUrl: string | null }>,
  ): AdminQuestionListItemDto {
    const m2mCompanies = row.companies?.map((c) => c.company) ?? [];
    const mergedCompanies =
      m2mCompanies.length > 0
        ? m2mCompanies
        : row.companySlugs.map((slug) => {
            const found = companyMap.get(slug);
            return {
              id: found?.id ?? slug,
              slug,
              name: found?.name ?? slug.toUpperCase(),
              logoUrl: found?.logoUrl ?? null,
            };
          });

    const m2mTopics = row.topics?.map((t) => t.topic) ?? [];
    const mergedTopics =
      m2mTopics.length > 0
        ? m2mTopics
        : [{ id: row.topic.id, slug: row.topic.slug, name: row.topic.name }];

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortPreview: row.shortPreview,
      format: row.format as QuestionFormat,
      difficulty: row.difficulty as DifficultyLevel,
      categorySlug: row.categorySlug,
      verificationStatus: row.verificationStatus as VerificationStatus,
      reviewState: row.reviewState,
      sourceType: row.sourceType,
      solveCount: row.solveCount,
      companies: mergedCompanies,
      topics: mergedTopics,
      tags: row.tags,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    };
  }
}

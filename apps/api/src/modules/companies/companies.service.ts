import { ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import {
  BUSINESS_MODEL_OPTIONS,
  COMPANY_CATEGORY_DEFINITIONS,
  COMPANY_TYPE_OPTIONS,
  ContentType,
  DifficultyLevel,
  HIRING_TYPE_OPTIONS,
  INDUSTRY_OPTIONS,
  QuestionFormat,
  VerificationStatus,
  type CompanyCardItem,
  type CompanyDetailDto,
  type CompanyExamPattern,
  type CompanyFilterMetadataResponse,
  type CompanyMockTestItem,
  type CompanyModuleProgress,
  type CompanySearchSuggestion,
  type CompanySort,
  type FilterFacetCount,
  type InterviewExperienceItem,
  type PracticeQuestionItem,
  type PracticeStatus,
  type RoadmapStep,
  type SelectionProcessStep,
  type UpsertCompanyInput,
} from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { CompanyLogoService } from './company-logo.service';

export interface CompanyListQuery {
  category?: string;
  companyType?: string;
  businessModel?: string;
  industry?: string;
  hiringType?: string;
  q?: string;
  difficulty?: string;
  sort?: CompanySort;
  page?: number;
  limit?: number;
}

const DEFAULT_ROADMAPS: Record<DifficultyLevel, RoadmapStep[]> = {
  BEGINNER: [
    { phase: 'Days 1–3', title: 'Aptitude & Quantitative Fundamentals', focus: 'Percentages, Time & Work, Ratios, Number System' },
    { phase: 'Days 4–6', title: 'Logical Reasoning & Verbal Fluency', focus: 'Puzzles, Seating Arrangement, Grammar & Comprehension' },
    { phase: 'Days 7–10', title: 'Core Coding Fundamentals', focus: 'Arrays, Strings, Hash Maps, Searching & Sorting' },
    { phase: 'Days 11–13', title: 'Technical & HR Interview Prep', focus: 'OOP, DBMS/SQL, OS basics & STAR behavioral answers' },
    { phase: 'Day 14', title: 'Full Timed Mock Assessment', focus: 'Complete company mock test & error review' },
  ],
  INTERMEDIATE: [
    { phase: 'Days 1–2', title: 'Speed Aptitude & Pattern Drills', focus: 'Timed quantitative and analytical problem sets' },
    { phase: 'Days 3–6', title: 'Intermediate DSA & SQL', focus: 'Trees, DP, Binary Search, Joins & Subqueries' },
    { phase: 'Days 7–9', title: 'System & CS Core Review', focus: 'DBMS indexing, OS concurrency, Networking & OOD' },
    { phase: 'Day 10', title: 'Timed Mock & Interview Simulation', focus: 'Company mock benchmark + interview rubric check' },
  ],
  ADVANCED: [
    { phase: 'Days 1–3', title: 'Advanced Algorithms & Edge Cases', focus: 'Graphs, DP, Complex trees, optimal time/space' },
    { phase: 'Days 4–5', title: 'Architecture & Technical Deep Dive', focus: 'System design scaling, project trade-offs, leadership' },
    { phase: 'Day 6', title: 'Full Mock Assessment', focus: 'Timed assessment verification' },
  ],
};

const MODULE_DEFINITIONS = [
  {
    key: 'aptitude',
    title: 'Aptitude Preparation',
    practiceCategorySlug: 'aptitude',
    topics: ['Quantitative Aptitude', 'Time and Work', 'Profit and Loss', 'Percentages', 'Probability', 'Number System', 'Permutation & Combination'],
    matchCategories: ['aptitude'],
  },
  {
    key: 'reasoning',
    title: 'Logical Reasoning',
    practiceCategorySlug: 'logical-reasoning',
    topics: ['Puzzles', 'Seating Arrangement', 'Blood Relations', 'Coding-Decoding', 'Syllogism', 'Series'],
    matchCategories: ['logical-reasoning'],
  },
  {
    key: 'verbal',
    title: 'Verbal Ability',
    practiceCategorySlug: 'verbal-ability',
    topics: ['Reading Comprehension', 'Grammar', 'Sentence Correction', 'Vocabulary', 'Para Jumbles'],
    matchCategories: ['verbal-ability'],
  },
  {
    key: 'coding',
    title: 'Coding Preparation',
    practiceCategorySlug: 'dsa',
    topics: ['Arrays', 'Strings', 'Searching & Sorting', 'Linked Lists', 'Trees & Graphs', 'Dynamic Programming'],
    matchCategories: ['dsa', 'programming'],
  },
  {
    key: 'technical',
    title: 'Technical Interview',
    practiceCategorySlug: 'cs-fundamentals',
    topics: ['Data Structures', 'Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'System Design'],
    matchCategories: ['cs-fundamentals', 'database-sql', 'system-design', 'technical-interview'],
  },
  {
    key: 'hr',
    title: 'HR Interview',
    practiceCategorySlug: 'technical-interview',
    topics: ['Tell Me About Yourself', 'Strengths & Weaknesses', 'Why This Company?', 'Career Goals', 'Behavioral Questions'],
    matchCategories: ['hr-interview'],
  },
] as const;

@Injectable()
export class CompaniesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly companyLogoService: CompanyLogoService,
    @Optional() private readonly redis?: RedisService,
  ) {}

  private parseCsv(value?: string): string[] {
    if (!value) return [];
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private async invalidateCatalogCache(): Promise<void> {
    try {
      if (!this.redis) return;
      const client = this.redis.getClient();
      if (client.status === 'wait') await client.connect();
      await client.del('companies:filters:v1');
    } catch {
      // Cache invalidation is best-effort
    }
  }

  private async getSolvedQuestionIds(learnerKey: string): Promise<{
    solvedSet: Set<string>;
    attemptedSet: Set<string>;
    bookmarkedSet: Set<string>;
  }> {
    const [attempts, bookmarks] = await Promise.all([
      this.prisma.practiceAttempt.findMany({
        where: { learnerKey },
        select: { questionId: true, isCorrect: true, status: true },
      }),
      this.prisma.questionBookmark.findMany({
        where: { learnerKey },
        select: { questionId: true },
      }),
    ]);

    const solvedSet = new Set<string>();
    const attemptedSet = new Set<string>();
    for (const a of attempts) {
      attemptedSet.add(a.questionId);
      if (a.isCorrect || a.status === 'SOLVED') {
        solvedSet.add(a.questionId);
      }
    }
    return {
      solvedSet,
      attemptedSet,
      bookmarkedSet: new Set(bookmarks.map((b) => b.questionId)),
    };
  }

  async getCategories() {
    const companies = await this.prisma.company.findMany({
      where: { isPublished: true },
      select: {
        category: true,
        industry: true,
        industries: true,
        businessModels: true,
        companyTypes: true,
      },
    });

    return COMPANY_CATEGORY_DEFINITIONS.map((def) => {
      if (def.slug === 'all') {
        return { slug: def.slug, label: def.label, count: companies.length };
      }
      const target = def.slug.toLowerCase();
      const count = companies.filter(
        (c) =>
          c.category.toLowerCase() === target ||
          c.industry.toLowerCase() === target ||
          (c.industries ?? []).some((i) => i.toLowerCase() === target) ||
          (c.businessModels ?? []).some((b) => b.toLowerCase() === target) ||
          (c.companyTypes ?? []).some((t) => t.toLowerCase() === target),
      ).length;
      return { slug: def.slug, label: def.label, count };
    });
  }

  async getFilters(): Promise<CompanyFilterMetadataResponse> {
    const cacheKey = 'companies:filters:v1';
    try {
      if (this.redis) {
        const client = this.redis.getClient();
        if (client.status === 'wait') await client.connect();
        const cached = await client.get(cacheKey);
        if (cached) {
          return JSON.parse(cached) as CompanyFilterMetadataResponse;
        }
      }
    } catch {
      // Fall through cleanly to PostgreSQL
    }

    const companies = await this.prisma.company.findMany({
      where: { isPublished: true },
      select: {
        category: true,
        industry: true,
        companyType: true,
        companyTypes: true,
        businessModels: true,
        industries: true,
        hiringTypes: true,
      },
    });

    const countValues = (
      canonicalOptions: readonly string[],
      extractor: (c: (typeof companies)[number]) => string[],
    ): FilterFacetCount[] => {
      const counts = new Map<string, number>();
      for (const opt of canonicalOptions) {
        counts.set(opt, 0);
      }
      for (const row of companies) {
        const values = new Set(extractor(row).filter(Boolean));
        for (const v of values) {
          counts.set(v, (counts.get(v) ?? 0) + 1);
        }
      }
      return Array.from(counts.entries())
        .filter(([value, count]) => count > 0 || canonicalOptions.includes(value))
        .map(([value, count]) => ({ value, label: value, count }));
    };

    const categories: FilterFacetCount[] = COMPANY_CATEGORY_DEFINITIONS.filter(
      (d) => d.slug !== 'all',
    ).map((def) => {
      const target = def.slug.toLowerCase();
      const count = companies.filter(
        (c) =>
          c.category.toLowerCase() === target ||
          c.industry.toLowerCase() === target ||
          (c.industries ?? []).some((i) => i.toLowerCase() === target),
      ).length;
      return { value: def.slug, label: def.label, count };
    });

    const response: CompanyFilterMetadataResponse = {
      totalCompanies: companies.length,
      categoriesCount: categories.filter((c) => c.count > 0).length,
      categories,
      companyTypes: countValues(COMPANY_TYPE_OPTIONS, (c) =>
        (c.companyTypes ?? []).length ? c.companyTypes : [c.companyType],
      ),
      businessModels: countValues(BUSINESS_MODEL_OPTIONS, (c) => c.businessModels ?? []),
      industries: countValues(INDUSTRY_OPTIONS, (c) =>
        (c.industries ?? []).length ? c.industries : [c.industry],
      ),
      hiringTypes: countValues(HIRING_TYPE_OPTIONS, (c) => c.hiringTypes ?? []),
    };

    try {
      if (this.redis) {
        const client = this.redis.getClient();
        await client.set(cacheKey, JSON.stringify(response), 'EX', 60);
      }
    } catch {
      // Best-effort cache write
    }

    return response;
  }

  async searchSuggestions(
    rawQuery: string,
    limit = 10,
  ): Promise<CompanySearchSuggestion[]> {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return [];
    const cappedLimit = Math.min(25, Math.max(1, Number(limit) || 10));

    const [companies, questions] = await Promise.all([
      this.prisma.company.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          name: true,
          aliases: true,
          category: true,
          industry: true,
          companyType: true,
          industries: true,
          businessModels: true,
          logoUrl: true,
          brandColor: true,
          popularityScore: true,
        },
        orderBy: [{ popularityScore: 'desc' }, { name: 'asc' }],
      }),
      this.prisma.question.findMany({
        where: { verificationStatus: 'VERIFIED' },
        select: { companySlugs: true },
      }),
    ]);

    const qCountMap = new Map<string, number>();
    for (const row of questions) {
      for (const s of row.companySlugs) {
        qCountMap.set(s, (qCountMap.get(s) ?? 0) + 1);
      }
    }

    const matched = companies
      .filter((c) => {
        if (c.name.toLowerCase().includes(q)) return true;
        if ((c.aliases ?? []).some((a) => a.toLowerCase().includes(q))) return true;
        if (c.category.toLowerCase().includes(q)) return true;
        if (c.industry.toLowerCase().includes(q)) return true;
        if ((c.industries ?? []).some((i) => i.toLowerCase().includes(q))) return true;
        if ((c.businessModels ?? []).some((b) => b.toLowerCase().includes(q))) return true;
        return false;
      })
      .sort((a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        const aExact = aName === q ? 3 : aName.startsWith(q) ? 2 : 0;
        const bExact = bName === q ? 3 : bName.startsWith(q) ? 2 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return b.popularityScore - a.popularityScore || aName.localeCompare(bName);
      })
      .slice(0, cappedLimit);

    return matched.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      category: c.category,
      industry: c.industry,
      companyType: c.companyType ?? 'MNC',
      logoUrl: c.logoUrl,
      brandColor: c.brandColor,
      aliases: c.aliases ?? [],
      questionsCount: qCountMap.get(c.slug) ?? 0,
    }));
  }

  async getFeatured(learnerKey = 'guest-default', limit = 12) {
    const res = await this.findAll(learnerKey, {
      sort: 'popular',
      page: 1,
      limit: Math.min(24, Math.max(1, Number(limit) || 12)),
    });
    return res.data;
  }

  async findAll(learnerKey = 'guest-default', query: CompanyListQuery = {}) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(200, Math.max(1, Number(query.limit ?? 20)));
    const search = query.q?.trim().toLowerCase() ?? '';
    const difficulties = this.parseCsv(query.difficulty);
    const companyTypes = this.parseCsv(query.companyType).filter(
      (v) => v !== 'All Companies' && v !== 'all',
    );
    const businessModels = this.parseCsv(query.businessModel);
    const industries = this.parseCsv(query.industry);
    const hiringTypes = this.parseCsv(query.hiringType);

    const andFilters: Array<Record<string, unknown>> = [];
    if (difficulties.length) {
      andFilters.push({ difficulty: { in: difficulties as DifficultyLevel[] } });
    }
    if (companyTypes.length) {
      andFilters.push({
        OR: [
          { companyTypes: { hasSome: companyTypes } },
          { companyType: { in: companyTypes } },
        ],
      });
    }
    if (businessModels.length) {
      andFilters.push({ businessModels: { hasSome: businessModels } });
    }
    if (industries.length) {
      andFilters.push({
        OR: [
          { industries: { hasSome: industries } },
          { industry: { in: industries } },
        ],
      });
    }
    if (hiringTypes.length) {
      andFilters.push({ hiringTypes: { hasSome: hiringTypes } });
    }

    const [totalDirectoryCount, companies, questions, mockTests, experiences, learnerState] =
      await Promise.all([
        this.prisma.company.count({ where: { isPublished: true } }),
        this.prisma.company.findMany({
          where: {
            isPublished: true,
            ...(andFilters.length ? { AND: andFilters } : {}),
          },
          orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        }),
        this.prisma.question.findMany({
          where: { verificationStatus: 'VERIFIED' },
          select: { id: true, companySlugs: true },
        }),
        this.prisma.mockTest.findMany({
          where: { isPublished: true },
          select: { companyId: true },
        }),
        this.prisma.interviewExperience.groupBy({
          by: ['companyId'],
          where: { isPublished: true },
          _count: { _all: true },
        }),
        this.getSolvedQuestionIds(learnerKey),
      ]);

    const expCountMap = new Map(experiences.map((e) => [e.companyId, e._count._all]));

    const cards: Array<
      CompanyCardItem & { popularityScore: number; createdAtMs: number }
    > = companies
      .filter((c) => {
        if (query.category && query.category !== 'all') {
          const catTarget = query.category.toLowerCase();
          const catMatch =
            c.category.toLowerCase() === catTarget ||
            c.industry.toLowerCase() === catTarget ||
            (c.industries ?? []).some((i) => i.toLowerCase() === catTarget) ||
            (c.businessModels ?? []).some((b) => b.toLowerCase() === catTarget) ||
            (c.companyTypes ?? []).some((t) => t.toLowerCase() === catTarget);
          if (!catMatch) return false;
        }
        if (search) {
          return (
            c.name.toLowerCase().includes(search) ||
            c.slug.toLowerCase().includes(search) ||
            (c.aliases ?? []).some((a) => a.toLowerCase().includes(search)) ||
            c.category.toLowerCase().includes(search) ||
            c.industry.toLowerCase().includes(search) ||
            (c.industries ?? []).some((i) => i.toLowerCase().includes(search)) ||
            (c.businessModels ?? []).some((b) => b.toLowerCase().includes(search)) ||
            (c.companyTypes ?? []).some((t) => t.toLowerCase().includes(search)) ||
            (c.tagline ?? '').toLowerCase().includes(search)
          );
        }
        return true;
      })
      .map((row) => {
        const companyQs = questions.filter((q) => q.companySlugs.includes(row.slug));
        const solvedForCompany = companyQs.filter((q) =>
          learnerState.solvedSet.has(q.id),
        ).length;
        const progressPercent = companyQs.length
          ? Math.round((solvedForCompany / companyQs.length) * 100)
          : 0;
        const mockTestsCount = mockTests.filter((m) => m.companyId === row.id).length;

        return {
          id: row.id,
          slug: row.slug,
          name: row.name,
          aliases: row.aliases ?? [],
          category: row.category,
          industry: row.industry,
          companyType: row.companyType ?? 'MNC',
          companyTypes: row.companyTypes ?? [],
          businessModels: row.businessModels ?? [],
          industries: row.industries ?? [],
          hiringTypes: row.hiringTypes ?? [],
          tagline: row.tagline,
          brandColor: row.brandColor,
          logoUrl: row.logoUrl,
          websiteUrl: row.websiteUrl,
          websiteDomain: row.websiteDomain,
          logoSource: row.logoSource,
          logoFormat: row.logoFormat,
          logoVerified: row.logoVerified,
          logoFetchError: row.logoFetchError,
          isPublished: row.isPublished,
          difficulty: row.difficulty as DifficultyLevel,
          questionsCount: companyQs.length,
          mockTestsCount,
          experiencesCount: expCountMap.get(row.id) ?? 0,
          progressPercent,
          contentType: row.contentType as ContentType,
          verificationStatus: row.verificationStatus as VerificationStatus,
          lastVerifiedAt: row.lastVerifiedAt ? row.lastVerifiedAt.toISOString() : null,
          updatedAt: row.updatedAt.toISOString(),
          popularityScore: row.popularityScore,
          createdAtMs: row.createdAt ? row.createdAt.getTime() : row.updatedAt.getTime(),
        };
      });

    const sort = query.sort ?? 'popular';
    cards.sort((a, b) => {
      if (sort === 'az') return a.name.localeCompare(b.name);
      if (sort === 'za') return b.name.localeCompare(a.name);
      if (sort === 'most_questions') {
        return (
          b.questionsCount - a.questionsCount ||
          b.popularityScore - a.popularityScore ||
          a.name.localeCompare(b.name)
        );
      }
      if (sort === 'recent') {
        return b.createdAtMs - a.createdAtMs || b.updatedAt.localeCompare(a.updatedAt);
      }
      return b.popularityScore - a.popularityScore || a.name.localeCompare(b.name);
    });

    const total = cards.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const data: CompanyCardItem[] = cards
      .slice(offset, offset + limit)
      .map(({ popularityScore: _p, createdAtMs: _c, ...card }) => card);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        totalDirectoryCount,
      },
    };
  }

  async findBySlug(
    slug: string,
    learnerKey = 'guest-default',
    practiceKey = learnerKey,
  ): Promise<CompanyDetailDto> {
    let company = await this.prisma.company.findFirst({
      where: { slug, isPublished: true },
    });
    if (!company && slug.toLowerCase() === 'hcl') {
      company = await this.prisma.company.findFirst({
        where: { slug: 'hcltech', isPublished: true },
      });
    }
    if (!company) {
      throw new NotFoundException(`Company "${slug}" not found`);
    }

    const [questions, mockTestRows, experiencesRows, testAttempts, learnerState] =
      await Promise.all([
        this.prisma.question.findMany({
          where: {
            verificationStatus: 'VERIFIED',
            companySlugs: { has: slug },
          },
          select: {
            id: true, serialNumber: true, slug: true, title: true, shortPreview: true,
            format: true, difficulty: true, categorySlug: true, companySlugs: true,
            tags: true, acceptanceRate: true, solveCount: true, averageSolveSec: true, isDailyChallenge: true,
            topic: { select: { name: true, slug: true } },
            topics: { select: { topic: { select: { name: true, slug: true } } } },
          },
          orderBy: [{ serialNumber: 'asc' }, { solveCount: 'desc' }],
        }),
        this.prisma.mockTest.findMany({
          where: { companyId: company.id, isPublished: true },
          orderBy: { createdAt: 'asc' },
        }),
        this.prisma.interviewExperience.findMany({
          where: { companyId: company.id, isPublished: true },
          orderBy: [{ hiringYear: 'desc' }, { createdAt: 'desc' }],
        }),
        this.prisma.companyTestAttempt.findMany({
          where: { learnerKey, status: { in: ['SUBMITTED', 'EXPIRED'] } },
          orderBy: { submittedAt: 'desc' },
        }),
        this.getSolvedQuestionIds(practiceKey),
      ]);

    const mappedQuestions: PracticeQuestionItem[] = questions.map((q) => {
      const userStatus: PracticeStatus = learnerState.solvedSet.has(q.id)
        ? 'SOLVED'
        : learnerState.attemptedSet.has(q.id)
          ? 'ATTEMPTED'
          : 'UNSOLVED';
      return {
        id: q.id,
        serialNumber: q.serialNumber,
        slug: q.slug,
        title: q.title,
        shortPreview: q.shortPreview,
        format: q.format as QuestionFormat,
        difficulty: q.difficulty as DifficultyLevel,
        categorySlug: q.categorySlug,
        topicSlug: q.topic.slug,
        topicName: q.topic.name,
        topics: (q.topics ?? []).map(link => link.topic),
        tags: q.tags,
        companySlugs: q.companySlugs,
        acceptanceRate: q.acceptanceRate,
        solveCount: q.solveCount,
        averageSolveSec: q.averageSolveSec,
        isDailyChallenge: q.isDailyChallenge,
        userStatus,
        isBookmarked: learnerState.bookmarkedSet.has(q.id),
      };
    });

    const modules: CompanyModuleProgress[] = MODULE_DEFINITIONS.map((mod) => {
      const modQuestions = mappedQuestions.filter((q) =>
        (mod.matchCategories as readonly string[]).includes(q.categorySlug),
      );
      const solved = modQuestions.filter((q) => q.userStatus === 'SOLVED').length;
      const available = modQuestions.length;
      return {
        key: mod.key,
        title: mod.title,
        topics: [...mod.topics],
        practiceCategorySlug: mod.practiceCategorySlug,
        availableQuestions: available,
        solvedQuestions: solved,
        completionPercent: available ? Math.round((solved / available) * 100) : 0,
      };
    });

    const latestScoreByTest = new Map<string, { score: number | null; max: number | null }>();
    for (const att of testAttempts) {
      if (!latestScoreByTest.has(att.mockTestId)) {
        latestScoreByTest.set(att.mockTestId, {
          score: att.score,
          max: att.maxScore,
        });
      }
    }

    const mockTests: CompanyMockTestItem[] = mockTestRows.map((mt) => {
      const prev = latestScoreByTest.get(mt.id);
      return {
        id: mt.id,
        slug: mt.slug,
        title: mt.title,
        description: mt.description,
        instructions: mt.instructions,
        durationMinutes: mt.durationMinutes,
        totalQuestions: mt.totalQuestions,
        totalMarks: mt.totalMarks,
        negativeMarking: mt.negativeMarking,
        difficulty: mt.difficulty as DifficultyLevel,
        sections: (mt.sections as Array<{ name: string; questions: number }> | null) ?? [],
        previousScore: prev?.score ?? null,
        previousMaxScore: prev?.max ?? null,
      };
    });

    const interviewExperiences: InterviewExperienceItem[] = experiencesRows.map((exp) => ({
      id: exp.id,
      jobRole: exp.jobRole,
      hiringYear: exp.hiringYear,
      rounds: exp.rounds,
      summary: exp.summary,
      difficultyRating: exp.difficultyRating,
      candidateLabel: exp.candidateLabel,
      isCandidateSubmitted: exp.isCandidateSubmitted,
      createdAt: exp.createdAt.toISOString(),
    }));

    const questionsSolved = mappedQuestions.filter((q) => q.userStatus === 'SOLVED').length;
    const overallPercent = mappedQuestions.length
      ? Math.round((questionsSolved / mappedQuestions.length) * 100)
      : 0;
    const findModPct = (key: string) =>
      modules.find((m) => m.key === key)?.completionPercent ?? 0;
    const nextUnsolved = mappedQuestions.find((q) => q.userStatus !== 'SOLVED');

    const completedTestIds = new Set(
      testAttempts
        .filter((a) => mockTestRows.some((m) => m.id === a.mockTestId))
        .map((a) => a.mockTestId),
    );

    return {
      id: company.id,
      slug: company.slug,
      name: company.name,
      aliases: company.aliases ?? [],
      category: company.category,
      industry: company.industry,
      companyType: company.companyType ?? 'MNC',
      companyTypes: company.companyTypes ?? [],
      businessModels: company.businessModels ?? [],
      industries: company.industries ?? [],
      hiringTypes: company.hiringTypes ?? [],
      tagline: company.tagline,
      brandColor: company.brandColor,
      logoUrl: company.logoUrl,
      websiteUrl: company.websiteUrl,
      websiteDomain: company.websiteDomain,
      logoSource: company.logoSource,
      logoFormat: company.logoFormat,
      logoVerified: company.logoVerified,
      logoFetchError: company.logoFetchError,
      difficulty: company.difficulty as DifficultyLevel,
      questionsCount: mappedQuestions.length,
      mockTestsCount: mockTests.length,
      experiencesCount: interviewExperiences.length,
      progressPercent: overallPercent,
      contentType: company.contentType as ContentType,
      verificationStatus: company.verificationStatus as VerificationStatus,
      lastVerifiedAt: company.lastVerifiedAt ? company.lastVerifiedAt.toISOString() : null,
      updatedAt: company.updatedAt.toISOString(),
      overview: company.overview,
      hiringRoles: company.hiringRoles,
      sourceUrl: company.sourceUrl,
      selectionProcess:
        (company.selectionProcess as SelectionProcessStep[] | null) ?? [],
      examPatterns:
        (company.examPatterns as CompanyExamPattern | null) ?? null,
      modules,
      questions: mappedQuestions,
      mockTests,
      interviewExperiences,
      preparationProgress: {
        overallPercent,
        aptitudePercent: findModPct('aptitude'),
        reasoningPercent: findModPct('reasoning'),
        verbalPercent: findModPct('verbal'),
        codingPercent: findModPct('coding'),
        technicalPercent: findModPct('technical'),
        mockTestsCompleted: completedTestIds.size,
        questionsSolved,
        nextRecommendedSlug: nextUnsolved?.slug ?? mappedQuestions[0]?.slug ?? null,
      },
      roadmapTemplates:
        (company.roadmapTemplates as Record<DifficultyLevel, RoadmapStep[]> | null) ??
        DEFAULT_ROADMAPS,
    };
  }

  async adminUpsertCompany(input: UpsertCompanyInput) {
    const derivedDomain =
      input.websiteDomain ??
      (input.websiteUrl ? this.companyLogoService.normalizeDomain(input.websiteUrl) : undefined);

    const data = {
      slug: input.slug,
      name: input.name,
      aliases: input.aliases,
      category: input.category,
      industry: input.industry,
      companyType: input.companyType,
      companyTypes: input.companyTypes.length ? input.companyTypes : [input.companyType],
      businessModels: input.businessModels,
      industries: input.industries.length ? input.industries : [input.industry],
      hiringTypes: input.hiringTypes,
      tagline: input.tagline ?? null,
      brandColor: input.brandColor ?? null,
      ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
      ...(input.websiteUrl !== undefined ? { websiteUrl: input.websiteUrl } : {}),
      ...(derivedDomain !== undefined ? { websiteDomain: derivedDomain } : {}),
      ...(input.logoSource !== undefined ? { logoSource: input.logoSource } : {}),
      ...(input.logoFormat !== undefined ? { logoFormat: input.logoFormat } : {}),
      ...(input.logoVerified !== undefined ? { logoVerified: input.logoVerified } : {}),
      hiringRoles: input.hiringRoles,
      difficulty: input.difficulty,
      overview: input.overview,
      sourceUrl: input.sourceUrl ?? null,
      contentType: input.contentType,
      verificationStatus: input.verificationStatus,
      isPublished: input.isPublished,
      lastVerifiedAt:
        input.verificationStatus === VerificationStatus.VERIFIED ? new Date() : null,
      ...(input.selectionProcess !== undefined
        ? { selectionProcess: input.selectionProcess as object }
        : {}),
      ...(input.examPatterns !== undefined
        ? { examPatterns: input.examPatterns as object }
        : {}),
      ...(input.roadmapTemplates !== undefined
        ? { roadmapTemplates: input.roadmapTemplates as object }
        : {}),
    };

    const saved = await this.prisma.company.upsert({
      where: { slug: input.slug },
      update: data,
      create: data,
    });

    await this.invalidateCatalogCache();

    if (!saved.logoUrl && (saved.websiteDomain || saved.websiteUrl)) {
      try {
        await this.companyLogoService.fetchAndAttachLogo(saved.slug, {
          domain: saved.websiteDomain ?? undefined,
          verify: true,
        });
        return (await this.prisma.company.findUnique({ where: { id: saved.id } })) ?? saved;
      } catch {
        // fetchAndAttachLogo logs and persists logoFetchError on failure; return saved company cleanly
        return (await this.prisma.company.findUnique({ where: { id: saved.id } })) ?? saved;
      }
    }

    return saved;
  }

  async adminDeleteCompany(slug: string) {
    const existing = await this.prisma.company.findUnique({ where: { slug } });
    if (!existing) {
      throw new NotFoundException(`Company "${slug}" not found`);
    }

    const linkedJob = await this.prisma.jobListing.findFirst({
      where: { companyId: existing.id }, select: { id: true },
    });
    if (linkedJob) {
      throw new ConflictException('This company has job listings. Unpublish the company to keep its job history.');
    }

    const linkedQuestions = await this.prisma.question.findMany({
      where: { companySlugs: { has: slug } },
      select: { id: true, companySlugs: true },
    });

    await this.prisma.$transaction(async (tx) => {
      for (const q of linkedQuestions) {
        await tx.question.update({
          where: { id: q.id },
          data: {
            companySlugs: q.companySlugs.filter((s) => s !== slug),
          },
        });
      }
      // QuestionCompany join rows cascade on delete; Questions themselves remain intact.
      await tx.company.delete({ where: { id: existing.id } });
    });

    await this.invalidateCatalogCache();
    return {
      deleted: true,
      slug,
      preservedQuestionsCount: linkedQuestions.length,
    };
  }
}

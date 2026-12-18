import { Injectable } from '@nestjs/common';
import type {
  CompanySummary,
  DashboardOverview,
  MockTestSummary,
  QuestionPreview,
} from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CareerService } from '../career/career.service';
import { QuestionsService } from '../questions/questions.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly careerService: CareerService,
    private readonly questionsService: QuestionsService,
  ) {}

  async getOverview(): Promise<DashboardOverview> {
    const [
      companiesCount,
      rolesCount,
      questionsCount,
      mockTestsCount,
      companyRows,
      roles,
      questions,
      mockTestRows,
    ] = await Promise.all([
      this.prisma.company.count({ where: { isPublished: true } }),
      this.prisma.jobRole.count(),
      this.prisma.question.count({ where: { verificationStatus: 'VERIFIED' } }),
      this.prisma.mockTest.count({ where: { isPublished: true } }),
      this.prisma.company.findMany({
        where: { isPublished: true },
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        take: 10,
      }),
      this.careerService.findAll(),
      this.questionsService.listVerified(),
      this.prisma.mockTest.findMany({
        where: { isPublished: true },
        include: { company: true },
        orderBy: { createdAt: 'asc' },
        take: 6,
      }),
    ]);

    const companies: CompanySummary[] = companyRows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      tagline: row.tagline,
      brandColor: row.brandColor,
      logoUrl: row.logoUrl,
      websiteUrl: row.websiteUrl,
      logoVerified: row.logoVerified,
      overview: row.overview,
      sourceUrl: row.sourceUrl,
      contentType: row.contentType as CompanySummary['contentType'],
      verificationStatus:
        row.verificationStatus as CompanySummary['verificationStatus'],
      lastVerifiedAt: row.lastVerifiedAt ? row.lastVerifiedAt.toISOString() : null,
    }));

    const questionsByTopic: Record<string, QuestionPreview[]> = {};
    for (const q of questions) {
      const bucket = questionsByTopic[q.topicSlug] ?? [];
      bucket.push(q);
      questionsByTopic[q.topicSlug] = bucket;
    }

    const dailyChallenge = questions.find((q) => q.isDailyChallenge) ?? questions[0] ?? null;

    const mockTests: MockTestSummary[] = mockTestRows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      companyName: row.company?.name ?? null,
      companySlug: row.company?.slug ?? null,
      companyLogoUrl: row.company?.logoUrl ?? null,
      durationMinutes: row.durationMinutes,
      totalQuestions: row.totalQuestions,
      totalMarks: row.totalMarks,
      difficulty: row.difficulty as MockTestSummary['difficulty'],
    }));

    return {
      counts: {
        companiesCount,
        rolesCount,
        questionsCount,
        mockTestsCount,
      },
      companies,
      roles,
      questionsByTopic,
      dailyChallenge,
      mockTests,
    };
  }
}

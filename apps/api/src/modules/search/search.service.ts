import { Injectable } from '@nestjs/common';
import {
  QuestionFormat,
  type GlobalSearchResponse,
  type GlobalSearchResultItem,
} from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchAll(rawQuery: string): Promise<GlobalSearchResponse> {
    const query = rawQuery.trim();
    if (!query) {
      return { query: '', results: [] };
    }

    const lowerQuery = query.toLowerCase();
    const [allPublishedCompanies, topics, questions, mockTests] = await Promise.all([
      this.prisma.company.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          slug: true,
          name: true,
          aliases: true,
          category: true,
          industry: true,
          industries: true,
          businessModels: true,
          logoUrl: true,
          brandColor: true,
          popularityScore: true,
        },
        orderBy: { popularityScore: 'desc' },
      }),
      this.prisma.topic.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { category: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: 4,
      }),
      this.prisma.question.findMany({
        where: {
          verificationStatus: 'VERIFIED',
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { shortPreview: { contains: query, mode: 'insensitive' } },
            { topic: { name: { contains: query, mode: 'insensitive' } } },
          ],
        },
        include: { topic: true },
        take: 6,
        orderBy: { solveCount: 'desc' },
      }),
      this.prisma.mockTest.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: { company: true },
        take: 4,
      }),
    ]);

    const companies = allPublishedCompanies
      .filter((c) => {
        if (c.name.toLowerCase().includes(lowerQuery)) return true;
        if (c.category.toLowerCase().includes(lowerQuery)) return true;
        if (c.industry.toLowerCase().includes(lowerQuery)) return true;
        if (c.aliases.some((a) => a.toLowerCase().includes(lowerQuery))) return true;
        if (c.industries.some((ind) => ind.toLowerCase().includes(lowerQuery))) return true;
        if (c.businessModels.some((bm) => bm.toLowerCase().includes(lowerQuery))) return true;
        return false;
      })
      .sort((a, b) => {
        const aExact = a.name.toLowerCase() === lowerQuery ? 1 : 0;
        const bExact = b.name.toLowerCase() === lowerQuery ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        const aPrefix = a.name.toLowerCase().startsWith(lowerQuery) ? 1 : 0;
        const bPrefix = b.name.toLowerCase().startsWith(lowerQuery) ? 1 : 0;
        if (aPrefix !== bPrefix) return bPrefix - aPrefix;
        return b.popularityScore - a.popularityScore;
      })
      .slice(0, 6);

    const results: GlobalSearchResultItem[] = [
      ...companies.map((c) => ({
        id: `company-${c.id}`,
        type: 'company' as const,
        title: c.name,
        subtitle: `${c.category} · Company Prep`,
        href: `/companies/${c.slug}`,
        logoUrl: c.logoUrl,
        brandColor: c.brandColor,
      })),
      ...questions.map((q) => ({
        id: `question-${q.id}`,
        type:
          q.format === QuestionFormat.CODING
            ? ('coding' as const)
            : ('question' as const),
        title: q.title,
        subtitle: `${q.topic.name} · ${
          q.format === QuestionFormat.CODING ? 'Coding Arena' : q.format
        }`,
        href: `/practice/${q.slug}`,
      })),
      ...topics.map((t) => ({
        id: `topic-${t.id}`,
        type: 'topic' as const,
        title: t.name,
        subtitle: `${t.category} · Practice Topic`,
        href: `/practice?topic=${encodeURIComponent(t.slug)}`,
      })),
      ...mockTests.map((mt) => ({
        id: `mock-${mt.id}`,
        type: 'mock_test' as const,
        title: mt.title,
        subtitle: `${mt.company?.name ?? 'General'} · ${mt.durationMinutes} mins Mock Test`,
        href: `/mock-tests/${mt.slug}`,
      })),
    ];

    return {
      query,
      results: results.slice(0, 12),
    };
  }
}

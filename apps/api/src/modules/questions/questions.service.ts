import { Injectable } from '@nestjs/common';
import type { QuestionPreview } from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listVerified(topicSlug?: string, search?: string): Promise<QuestionPreview[]> {
    const rows = await this.prisma.question.findMany({
      where: {
        verificationStatus: 'VERIFIED',
        ...(topicSlug ? { topic: { slug: topicSlug } } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { shortPreview: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { topic: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortPreview: row.shortPreview,
      format: row.format as QuestionPreview['format'],
      difficulty: row.difficulty as QuestionPreview['difficulty'],
      topicSlug: row.topic.slug,
      topicName: row.topic.name,
      tags: row.tags,
      isDailyChallenge: row.isDailyChallenge,
    }));
  }
}

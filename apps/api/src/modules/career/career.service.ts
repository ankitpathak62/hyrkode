import { Injectable } from '@nestjs/common';
import type { JobRoleSummary } from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class CareerService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(track?: string): Promise<JobRoleSummary[]> {
    const rows = await this.prisma.jobRole.findMany({
      where: track && track !== 'All' ? { track } : undefined,
      orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      track: row.track,
      overview: row.overview,
      skillTags: row.skillTags,
      iconName: row.iconName,
      accentColor: row.accentColor,
    }));
  }
}

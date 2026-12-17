import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ListingInputSchema } from '@prepforge/shared';
import type { AdminAuthenticatedRequest } from '../../common/guards/admin-access.guard';
import type { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { AdminJobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

describe('Jobs API', () => {
  it('rejects invalid ranges, unknown fields, and attempts to create sample listings', () => {
    const job = {
      companyId: 'eeeeeeee-0000-4000-8000-000000000001', title: 'Designer', location: 'Pune',
      type: 'Full-time', mode: 'Hybrid', status: 'ACTIVE', minYears: 0, maxYears: 2,
      minLpa: null, maxLpa: null, skills: ['Figma'], description: 'Design product interfaces.',
      responsibilities: [],
    };
    expect(ListingInputSchema.safeParse(job).success).toBe(true);
    for (const extra of [{ minYears: 3 }, { minLpa: 5 }, { admin: true }, { sample: true }]) {
      expect(ListingInputSchema.safeParse({ ...job, ...extra }).success).toBe(false);
    }
  });

  it('limits public jobs to active, published, non-preview records outside development', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const service = new JobsService({ jobListing: { findMany } } as unknown as PrismaService);
    await service.list(false);
    const args = findMany.mock.calls[0][0];
    expect(args.where).toEqual({ status: 'ACTIVE', company: { isPublished: true }, sample: false });
    expect(args.select).not.toHaveProperty('description');
    expect(args.select).not.toHaveProperty('_count');
  });

  it('does not extend content editor permissions to jobs or applicant details', async () => {
    const controller = new AdminJobsController({} as JobsService);
    for (const role of ['STUDENT', 'MODERATOR', 'QUESTION_EDITOR']) {
      const req = { user: { role } } as AdminAuthenticatedRequest;
      await expect(controller.list(req)).rejects.toThrow(ForbiddenException);
      await expect(controller.review(req, 'job')).rejects.toThrow(ForbiddenException);
    }
  });

  it('does not accept applications for preview or closed jobs', async () => {
    const findFirst = jest.fn().mockResolvedValue(null);
    const service = new JobsService({
      $transaction: (callback: (tx: unknown) => unknown) => callback({ jobListing: { findFirst } }),
    } as unknown as PrismaService);
    await expect(service.apply('user', 'job')).rejects.toThrow(BadRequestException);
    expect(findFirst.mock.calls[0][0].where).toMatchObject({ id: 'job', status: 'ACTIVE', sample: false });
  });
});

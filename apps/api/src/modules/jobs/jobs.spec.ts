import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ListingInputSchema } from '@hyrkode/shared';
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

  const env = process.env;
  beforeEach(() => { process.env = { ...env, NODE_ENV: 'development' }; });
  afterEach(() => { process.env = env; jest.restoreAllMocks(); });

  it('excludes samples from public and admin lists and detail links even in development', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const findFirst = jest.fn().mockResolvedValue(null);
    const service = new JobsService({ jobListing: { findMany, findFirst } } as unknown as PrismaService);
    await service.list(false);
    const args = findMany.mock.calls[0][0];
    expect(args.where).toEqual({ status: 'ACTIVE', company: { isPublished: true }, sample: false });
    expect(args.select).not.toHaveProperty('description');
    expect(args.select).not.toHaveProperty('_count');
    await service.list(true);
    expect(findMany.mock.calls[1][0].where).toEqual({ sample: false });
    await expect(service.details('old-id', false)).rejects.toThrow('no longer available');
    expect(findFirst.mock.calls[0][0].where).toMatchObject({ sample: false, id: 'old-id' });
  });

  it('never substitutes manual records for unavailable or malformed provider data', async () => {
    const service = new JobsService({} as PrismaService);
    const fetch = jest.spyOn(global, 'fetch');
    delete process.env.INDEED_FEED_URL;
    await expect(service.indeed()).resolves.toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
    process.env.INDEED_FEED_URL = 'https://example.invalid/feed';
    fetch.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(Response.json({ jobs: [] }));
    await expect(service.indeed()).resolves.toEqual([]);
    await expect(service.indeed()).resolves.toEqual([]);
  });

  it('uses live fields only for active direct links matched to a published employer', async () => {
    process.env.INDEED_FEED_URL = 'https://example.invalid/feed';
    const row = {
      companyId: 'eeeeeeee-0000-4000-8000-000000000001', title: 'Designer', location: 'Pune',
      type: 'Full-time', mode: 'Hybrid', status: 'ACTIVE', minYears: 0, maxYears: 2,
      minLpa: null, maxLpa: null, skills: ['Figma'], description: 'Design product interfaces.',
      responsibilities: [], indeedUrl: 'https://in.indeed.com/viewjob?jk=1234567890abcdef',
      postedAt: '2025-02-01T10:00:00Z',
    };
    jest.spyOn(global, 'fetch').mockResolvedValue(Response.json([
      row, { ...row, sample: true, title: 'Demo' }, { ...row, status: 'EXPIRED', title: 'Closed' },
      { ...row, indeedUrl: 'https://example.com/jobs' },
    ]));
    const findMany = jest.fn().mockResolvedValue([
      { id: 'one', number: 5, company: { id: row.companyId }, indeedUrl: row.indeedUrl },
      { id: 'two', number: 6, company: { id: 'wrong' }, indeedUrl: row.indeedUrl },
    ]);
    const service = new JobsService({ jobListing: { findMany } } as unknown as PrismaService);
    const live = await service.indeed();
    expect(findMany.mock.calls[0][0].where).toEqual({
      status: 'ACTIVE', sample: false, company: { isPublished: true }, indeedUrl: { in: [row.indeedUrl] },
    });
    expect(live).toHaveLength(1);
    expect(live[0]).toMatchObject({ id: 'one', title: row.title, createdAt: new Date(row.postedAt) });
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

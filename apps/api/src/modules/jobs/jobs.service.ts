import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ListingInputSchema, type ListingInput, type ListingStatus } from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

const company = { id: true, name: true, slug: true, logoUrl: true } as const;
const summary = {
  id: true, number: true, companyId: true, title: true, location: true, mode: true, indeedUrl: true,
  type: true, status: true, createdAt: true, minYears: true, maxYears: true,
  minLpa: true, maxLpa: true, skills: true, sample: true, company: { select: company },
} as const;

@Injectable()
export class JobsService {
  constructor(private readonly db: PrismaService) {}

  private visible(admin: boolean): Prisma.JobListingWhereInput {
    return {
      sample: false,
      ...(admin ? {} : { status: 'ACTIVE', company: { isPublished: true } }),
    };
  }

  // Only a current provider response can supply the content of a public job card.
  // Local records supply identifiers for bookmarks, moderation and company preparation.
  async indeed() {
    const endpoint = process.env.INDEED_FEED_URL?.trim();
    if (!endpoint || !URL.canParse(endpoint)) return [];
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || url.username || url.password) return [];
    const token = process.env.INDEED_FEED_TOKEN?.trim();
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      redirect: 'error', signal: AbortSignal.timeout(6000),
    }).catch(() => null);
    if (!response?.ok) return [];
    const data: unknown = await response.json().catch(() => null);
    if (!Array.isArray(data)) return [];

    const live = new Map<string, ListingInput & { createdAt: Date }>();
    for (const row of data) {
      if (!row || typeof row.postedAt !== 'string') continue;
      const { postedAt, ...listing } = row;
      const createdAt = new Date(postedAt);
      const parsed = ListingInputSchema.safeParse(listing);
      if (!parsed.success || !parsed.data.indeedUrl || parsed.data.status !== 'ACTIVE' ||
          !Number.isFinite(createdAt.getTime()) || createdAt.getTime() > Date.now()) continue;
      live.set(parsed.data.indeedUrl, { ...parsed.data, createdAt });
    }
    if (!live.size) return [];
    const records = await this.db.jobListing.findMany({
      where: { ...this.visible(false), indeedUrl: { in: [...live.keys()] } },
      select: { id: true, number: true, indeedUrl: true, company: { select: { ...company, overview: true } } },
    });
    return records.flatMap(({ indeedUrl, ...record }) => {
      const job = indeedUrl && live.get(indeedUrl);
      return job && job.companyId === record.company.id ? [{ ...record, ...job, sample: false }] : [];
    }).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  list(admin: boolean) {
    return this.db.jobListing.findMany({
      where: this.visible(admin),
      orderBy: [{ createdAt: 'desc' }, { number: 'desc' }],
      select: {
        ...summary,
        ...(admin ? { _count: { select: { applications: true, reports: true } } } : {}),
      },
    }).then(rows => rows.map(({ _count, ...job }) => admin ? { ...job, ..._count } : job));
  }

  async details(id: string, admin: boolean) {
    const result = await this.db.jobListing.findFirst({
      where: { id, ...this.visible(admin) },
      select: {
        ...summary, description: true, responsibilities: true,
        company: { select: { ...company, overview: true } },
      },
    });
    if (!result) throw new NotFoundException('This job is no longer available.');
    return result;
  }

  companies() {
    return this.db.company.findMany({
      where: { isPublished: true }, select: company, orderBy: { name: 'asc' },
    });
  }

  async activity(userId: string) {
    const where = { userId, job: this.visible(false) };
    const select = { jobId: true };
    const [saved, applied, reported] = await this.db.$transaction([
      this.db.savedJob.findMany({ where, select }),
      this.db.jobApplication.findMany({ where, select }),
      this.db.jobReport.findMany({ where, select }),
    ]);
    const ids = (rows: { jobId: string }[]) => rows.map(row => row.jobId);
    return { saved: ids(saved), applied: ids(applied), reported: ids(reported) };
  }

  async save(userId: string, jobId: string, saved: boolean) {
    const key = { userId, jobId };
    if (saved) {
      await this.details(jobId, false);
      await this.db.savedJob.upsert({
        where: { userId_jobId: key }, create: key, update: {},
      });
    } else {
      await this.db.savedJob.deleteMany({ where: key });
    }
    return { saved };
  }

  async apply(userId: string, jobId: string) {
    return this.db.$transaction(async tx => {
      const job = await tx.jobListing.findFirst({
        where: { id: jobId, ...this.visible(false), sample: false, indeedUrl: null },
        select: { id: true },
      });
      if (!job) throw new BadRequestException('This job is not accepting applications.');
      const result = await tx.jobApplication.createMany({
        data: [{ userId, jobId }], skipDuplicates: true,
      });
      if (!result.count) throw new ConflictException('You already applied for this job.');
      return { applied: true };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async report(userId: string, jobId: string, reason: string) {
    await this.details(jobId, false);
    await this.db.jobReport.createMany({
      data: [{ userId, jobId, reason }], skipDuplicates: true,
    });
    return { reported: true };
  }

  async review(id: string, actor: string | null) {
    await this.details(id, true);
    const [applications, reports] = await this.db.$transaction([
      this.db.jobApplication.findMany({
        where: { jobId: id }, orderBy: { createdAt: 'desc' },
        select: { createdAt: true, user: { select: { username: true, email: true } } },
      }),
      this.db.jobReport.findMany({
        where: { jobId: id }, select: { reason: true, createdAt: true },
      }),
      this.db.adminAuditLog.create({ data: this.audit(actor, id, 'JOB_REVIEW') }),
    ]);
    return {
      applications: applications.map(({ user, createdAt }) => ({ ...user, createdAt })),
      reports,
    };
  }

  private audit(actorUserId: string | null, entityId: string, action: string, status?: string) {
    return {
      actorUserId, actorLabel: actorUserId ? 'admin' : 'dev-admin',
      entityType: 'job', entityId, action, metadata: { status: status ?? null },
    };
  }

  async write(actor: string | null, input: ListingInput, id?: string) {
    return this.db.$transaction(async tx => {
      const org = await tx.company.findFirst({
        where: { id: input.companyId, isPublished: true }, select: { id: true },
      });
      if (!org) throw new BadRequestException('Select a published company.');
      if (id) {
        const existing = await tx.jobListing.findFirst({ where: { id, ...this.visible(true) } });
        if (!existing) throw new NotFoundException('Job not found.');
        if (existing.indeedUrl && !input.indeedUrl) {
          throw new BadRequestException('An Indeed listing must keep its direct link.');
        }
      }
      const job = id
        ? await tx.jobListing.update({ where: { id }, data: input })
        : await tx.jobListing.create({ data: input });
      await tx.adminAuditLog.create({
        data: this.audit(actor, job.id, id ? 'JOB_EDIT' : 'JOB_CREATE', job.status),
      });
      return { id: job.id };
    }).catch((error: unknown) => {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This Indeed job is already listed.');
      }
      throw error;
    });
  }

  async importIndeed(actor: string | null, rows: ListingInput[]) {
    return this.db.$transaction(async tx => {
      const ids = [...new Set(rows.map(job => job.companyId))];
      const found = await tx.company.count({ where: { id: { in: ids }, isPublished: true } });
      if (found !== ids.length) throw new BadRequestException('Every job needs a published company.');
      const created = await tx.jobListing.createManyAndReturn({
        data: rows, select: { id: true }, skipDuplicates: true,
      });
      if (created.length) await tx.adminAuditLog.createMany({
        data: created.map(job => this.audit(actor, job.id, 'JOB_IMPORT_INDEED', 'ACTIVE')),
      });
      return { imported: created.length, skipped: rows.length - created.length };
    });
  }

  async moderate(actor: string | null, ids: string[], status: ListingStatus) {
    return this.db.$transaction(async tx => {
      const result = await tx.jobListing.updateMany({
        where: { id: { in: ids }, ...this.visible(true) }, data: { status },
      });
      if (result.count !== ids.length) throw new NotFoundException('Check the selected jobs.');
      await tx.adminAuditLog.createMany({
        data: ids.map(id => this.audit(actor, id, 'JOB_STATUS', status)),
      });
      return result;
    });
  }
}

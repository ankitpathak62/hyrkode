import { z } from 'zod';

export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract', 'Freelance'] as const;
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'] as const;
export const JOB_STATUSES = ['ACTIVE', 'PENDING', 'EXPIRED', 'REJECTED'] as const;
export type ListingStatus = typeof JOB_STATUSES[number];
export const PUBLISH_STATUSES = ['ACTIVE', 'EXPIRED'] as const;

// Rebuild the destination from a single job key. Discard share tokens and redirects.
export function indeedListingUrl(input?: string | null): string | null {
  if (!input || input.length > 4096) return null;
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        !['in.indeed.com', 'www.indeed.com', 'indeed.com'].includes(url.hostname)) return null;
    const key = /^\/(?:m\/)?viewjob\/?$/.test(url.pathname) ? 'jk'
      : /^\/jobs\/?$/.test(url.pathname) ? 'vjk' : null;
    if (!key || url.searchParams.getAll(key).length !== 1) return null;
    const job = url.searchParams.get(key);
    if (!job || !/^[0-9a-f]{16}$/i.test(job)) return null;
    return 'https://in.indeed.com/viewjob?jk=' + job.toLowerCase();
  } catch {
    return null;
  }
}

const indeedUrl = z.string().trim().transform((value, ctx) => {
  const link = indeedListingUrl(value);
  if (link) return link;
  ctx.addIssue({ code: 'custom', message: 'Paste an Indeed job link with a valid jk or vjk job key.' });
  return z.NEVER;
});

const years = z.number().int().min(0).max(60);
const salary = z.number().positive().max(10000).nullable();

export const ListingInputSchema = z.object({
  indeedUrl: indeedUrl.nullish(),
  companyId: z.string().uuid(),
  title: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(100),
  type: z.enum(JOB_TYPES),
  mode: z.enum(WORK_MODES),
  status: z.enum(JOB_STATUSES),
  minYears: years,
  maxYears: years,
  minLpa: salary,
  maxLpa: salary,
  skills: z.array(z.string().trim().min(1).max(60)).min(1).max(25),
  description: z.string().trim().min(10).max(8000),
  responsibilities: z.array(z.string().trim().min(1).max(500)).max(20),
}).strict().refine(row => !row.indeedUrl || row.status === 'ACTIVE' || row.status === 'EXPIRED',
  'Indeed listings must be active or expired.')
  .refine(row => row.minYears <= row.maxYears, 'Check the experience range.')
  .refine(row => (row.minLpa === null && row.maxLpa === null) ||
    (row.minLpa !== null && row.maxLpa !== null && row.minLpa <= row.maxLpa),
  'Enter both salary amounts in increasing order or leave both empty.');

export type ListingInput = z.infer<typeof ListingInputSchema>;

export const IndeedImportSchema = z.array(ListingInputSchema.refine(
  row => !!row.indeedUrl && row.status === 'ACTIVE', 'Each imported job needs an Indeed link and active status.',
)).min(1).max(100);
export interface ListingCompany {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
}

export interface JobSummary extends Omit<ListingInput, 'description' | 'responsibilities'> {
  id: string;
  number: number;
  company: ListingCompany;
  sample: boolean;
  createdAt: string;
}

export interface JobDetails extends JobSummary {
  description: string;
  responsibilities: string[];
  company: ListingCompany & { overview: string };
}

export interface AdminJob extends JobSummary {
  applications: number;
  reports: number;
}

export interface JobActivity {
  saved: string[];
  applied: string[];
  reported: string[];
}

export interface JobReview {
  reports: { reason: string; createdAt: string }[];
  applications: { username: string; email: string; createdAt: string }[];
}

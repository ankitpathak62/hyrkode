import { ListingInputSchema, parseCsvRecords, type ListingCompany } from '@prepforge/shared';

export const fields = ['company', 'title', 'indeedUrl', 'location', 'type', 'mode', 'minYears', 'maxYears',
  'minLpa', 'maxLpa', 'skills', 'description', 'responsibilities'];

const list = (value: unknown) => typeof value === 'string'
  ? value.split('|').map(item => item.trim()).filter(Boolean) : value;
const numeric = (value: unknown) => typeof value === 'string' && value.trim() ? Number(value) : value;
const optionalSalary = (value: unknown) => value == null || value === '' ? null : numeric(value);

export function parseIndeedFile(text: string, companies: ListingCompany[]) {
  const content = text.replace(/^\uFEFF/, '').trim();
  const data: unknown = /^[\[{]/.test(content) ? JSON.parse(content) : parseCsvRecords(content, true);
  if (!Array.isArray(data) || !data.length || data.length > 100) throw new Error('Provide 1–100 jobs in a CSV or JSON array.');
  const directory = new Map(companies.flatMap(c => [c.slug, c.name].map(name => [name.toLowerCase(), c] as const)));
  const rows = data.map((item: unknown, i) => {
    const prefix = 'Job ' + (i + 1) + ' · ';
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(prefix + 'Expected an object.');
    const r = item as Record<string, unknown>;
    const company = directory.get(String(r.company ?? '').trim().toLowerCase());
    if (!company) throw new Error(prefix + 'Use the name or slug of a published company.');
    const result = ListingInputSchema.safeParse({
      companyId: company.id, title: r.title, location: r.location, type: r.type, mode: r.mode,
      status: 'ACTIVE', indeedUrl: r.indeedUrl ?? '', skills: list(r.skills),
      minYears: numeric(r.minYears), maxYears: numeric(r.maxYears),
      minLpa: optionalSalary(r.minLpa), maxLpa: optionalSalary(r.maxLpa),
      description: r.description, responsibilities: list(r.responsibilities ?? []),
    });
    if (!result.success) {
      const issue = result.error.issues[0]!;
      throw new Error(prefix + [issue.path.join(' '), issue.message].filter(Boolean).join(' · '));
    }
    return result.data;
  });
  if (new Blob([JSON.stringify(rows)]).size > 950000) throw new Error('Split this file into smaller batches.');
  return rows;
}

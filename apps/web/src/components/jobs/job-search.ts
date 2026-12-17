import { PUBLISH_STATUSES, JOB_TYPES, WORK_MODES, type JobSummary } from '@prepforge/shared';

export const statusNames = { ACTIVE: 'Active', PENDING: 'Draft', EXPIRED: 'Expired', REJECTED: 'Archived' };
export const jobCode = (job: JobSummary) => '#JOB-' + String(job.number).padStart(5, '0');
export const salary = (job: JobSummary) => job.minLpa === null ? null :
  '₹' + job.minLpa + (job.maxLpa !== job.minLpa ? ' – ' + job.maxLpa : '') + ' LPA';
export const years = (job: JobSummary) => job.minYears + (job.maxYears !== job.minYears ? ' – ' + job.maxYears : '') +
  (job.maxYears === 1 ? ' year' : ' years');
const age = (job: JobSummary) => Math.max(0, Math.floor((Date.now() - Date.parse(job.createdAt)) / 86400000));
export const posted = (job: JobSummary) => age(job) ? age(job) + (age(job) === 1 ? ' day ago' : ' days ago') : 'today';
export const jobUrl = (id: string) => '/jobs?job=' + encodeURIComponent(id);

export function indeedSearch(query = '', location = '') {
  const url = new URL('https://in.indeed.com/jobs');
  if (query.trim()) url.searchParams.set('q', query.trim().slice(0, 120));
  if (location.trim()) url.searchParams.set('l', location.trim().slice(0, 100));
  return url.toString();
}

type Match = (job: JobSummary) => boolean;
type Option = { label: string; match: Match };
export type Group = { key: string; label: string; options: Option[]; open?: boolean; all?: string };
const option = (label: string, match: Match) => ({ label, match });
const unique = (array: string[]) => Array.from(new Set(array)).sort();

export function filterGroups(rows: JobSummary[], admin = false): Group[] {
  const groups: Group[] = [
    { key: 'type', label: 'Job Type', open: !admin,
      options: JOB_TYPES.map(type => option(type, job => job.type === type)) },
    { key: 'experience', label: 'Experience', open: !admin, options: [
      option('Fresher', job => job.minYears === 0),
      option('0 – 1 year', job => job.minYears < 1),
      option('1 – 3 years', job => job.minYears < 3 && job.maxYears >= 1),
      option('3 – 5 years', job => job.minYears < 5 && job.maxYears >= 3),
      option('5+ years', job => job.maxYears >= 5),
    ] },
  ];
  groups.unshift({ key: 'source', label: 'Job Source', all: 'All Sources', open: true, options: [
    option('Indeed', job => !!job.indeedUrl),
    option('PrepForge', job => !job.indeedUrl && !job.sample),
    ...(rows.some(job => job.sample) ? [option('Sample', job => job.sample)] : []),
  ] });
  if (admin) {
    groups.unshift(
      { key: 'status', label: 'Status', all: 'All Status', open: true,
        options: PUBLISH_STATUSES.map(status => option(statusNames[status], job => job.status === status)) },
    );
  } else {
    groups.push({ key: 'salary', label: 'Salary', options: [5, 10, 15, 20, 25].map(min =>
      option('₹' + min + '+ LPA', job => (job.maxLpa ?? 0) >= min)) });
  }
  groups.push(
    { key: 'location', label: 'Location', options: unique(rows.map(row => row.location))
      .map(location => option(location, job => job.location === location)) },
    { key: 'company', label: 'Company', options: unique(rows.map(row => row.company.name))
      .map(name => option(name, job => job.company.name === name)) },
  );
  if (!admin) groups.push(
    { key: 'skill', label: 'Skills', options: unique(rows.flatMap(row => row.skills))
      .map(skill => option(skill, job => job.skills.includes(skill))) },
    { key: 'mode', label: 'Work Mode', options: WORK_MODES.map(mode => option(mode, job => job.mode === mode)) },
  );
  groups.push({ key: 'posted', label: 'Posted Date', options: [1, 3, 7, 14, 30].map(days =>
    option(days === 1 ? 'Past 24 hours' : 'Past ' + days + ' days', job => age(job) < days)) });
  return groups;
}

export function filterJobs<T extends JobSummary>(rows: T[], groups: Group[], params: URLSearchParams) {
  const q = params.get('q')?.trim().toLowerCase() ?? '';
  const where = params.get('where')?.trim().toLowerCase() ?? '';
  const terms = q.split(/\s+/).filter(Boolean);
  const filters = groups.map(group => {
    const selected = params.getAll(group.key);
    return group.options.filter(item => selected.includes(item.label));
  }).filter(group => group.length);

  const results = rows.filter(job => {
    const text = [job.title, job.company.name, job.type, job.indeedUrl ? 'indeed' : '', ...job.skills, jobCode(job),
      job.minYears === 0 ? 'fresher' : '', job.type === 'Internship' ? 'internship' : ''].join(' ').toLowerCase();
    return terms.every(term => text.includes(term)) &&
      (job.location + ' ' + job.mode).toLowerCase().includes(where) &&
      filters.every(group => group.some(item => item.match(job)));
  });

  // Keep live openings ahead of local development fixtures.
  results.sort((a, b) => Number(a.sample) - Number(b.sample));
  switch (params.get('sort')) {
    case 'salary': return results.sort((a, b) => (b.maxLpa ?? 0) - (a.maxLpa ?? 0));
    case 'recent': return results.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    default: return q ? results.sort((a, b) =>
      Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q))) : results;
  }
}

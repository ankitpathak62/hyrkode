import type { JobSummary } from '@prepforge/shared';
import { describe, expect, it } from 'vitest';
import { filterGroups, filterJobs, indeedSearch, salary } from './job-search';

const base: JobSummary = {
  id: 'id-1', companyId: 'c1', number: 1, sample: false,
  title: 'Web Developer', skills: ['React', 'JavaScript'], location: 'Noida, UP',
  type: 'Full-time', mode: 'Hybrid', status: 'ACTIVE', minYears: 0, maxYears: 2,
  minLpa: 6, maxLpa: 10, createdAt: new Date().toISOString(),
  company: { id: 'c1', slug: 'acme', name: 'Acme', logoUrl: null },
};
const other: JobSummary = {
  ...base, id: 'id-2', number: 2, title: 'Developer Intern', type: 'Internship',
  skills: ['React', 'Python'], location: 'Delhi', mode: 'Remote', status: 'PENDING',
  minLpa: null, maxLpa: null,
};
const jobs = [base, other];
const search = (query: string) => filterJobs(jobs, filterGroups(jobs, true), new URLSearchParams(query));

describe('Job search', () => {
  it('combines title, company, skills, location and filter groups', () => {
    expect(search('q=Acme+react&where=noida&experience=Fresher')).toEqual([base]);
    expect(search('q=react&type=Full-time&type=Internship')).toHaveLength(2);
    expect(search('status=Pending&where=remote')).toEqual([other]);
    expect(search('q=java&status=Rejected')).toHaveLength(0);
    expect(search('q=job-00002')).toEqual([other]);
    expect(search('source=Indeed+(External)')).toHaveLength(0);
  });
  it('keeps missing salaries undisclosed and orders them last', () => {
    expect(salary(other)).toBeNull();
    expect(filterJobs([other, base], [], new URLSearchParams('sort=salary'))).toEqual(jobs);
  });
  it('keeps external searches on the intended host and encodes inputs', () => {
    const url = new URL(indeedSearch('C++ & .NET', 'Noida&redirect=https://example.org'));
    expect(url.origin + url.pathname).toBe('https://in.indeed.com/jobs');
    expect(url.searchParams.get('q')).toBe('C++ & .NET');
    expect(url.searchParams.has('redirect')).toBe(false);
  });
});

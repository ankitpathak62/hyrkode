import { indeedListingUrl, type JobSummary } from '@hyrkode/shared';
import { parseIndeedFile, fields } from './admin/indeed-import';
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
  skills: ['React', 'Python'], location: 'Delhi', mode: 'Remote', status: 'EXPIRED',
  minLpa: null, maxLpa: null,
};
const jobs = [base, other];
const search = (query: string) => filterJobs(jobs, filterGroups(jobs, true), new URLSearchParams(query));

describe('Job search', () => {
  it('combines title, company, skills, location and filter groups', () => {
    expect(search('q=Acme+react&where=noida&experience=Fresher')).toEqual([base]);
    expect(search('q=react&type=Full-time&type=Internship')).toHaveLength(2);
    expect(search('status=Expired&where=remote')).toEqual([other]);
    expect(search('q=java&status=Expired')).toHaveLength(0);
    expect(search('q=job-00002')).toEqual([other]);
    expect(search('source=Indeed')).toHaveLength(0);
  });
  it('filters by source along with location, work mode and skill', () => {
    const row = { ...base, indeedUrl: 'https://in.indeed.com/viewjob?jk=0123456789abcdef' };
    expect(filterGroups([row]).some(group => group.key === 'source')).toBe(false);
    const data = [...jobs, row];
    expect(filterJobs(data, filterGroups(data), new URLSearchParams('source=Indeed&where=Noida&mode=Hybrid&skill=React'))).toEqual([row]);
    expect(filterJobs(data, filterGroups(data, true), new URLSearchParams('source=Indeed&type=Internship'))).toEqual([]);
  });
  it('accepts job links only and strips redirects and tracking', () => {
    const link = 'https://in.indeed.com/viewjob?jk=0123456789abcdef';
    expect(indeedListingUrl('https://in.indeed.com/jobs?q=java&vjk=0123456789abcdef')).toBe(link);
    expect(indeedListingUrl(link + '&from=share&url=https://example.org')).toBe(link);
    for (const bad of [link.replace('https', 'http'), link.replace('.com', '.com.invalid'),
      link.replace('.com', '.com@invalid.com'), link + '&jk=123', 'javascript:alert(1)', indeedSearch('java')]) {
      expect(indeedListingUrl(bad)).toBeNull();
    }
  });
  it('previews valid CSV and JSON, and rejects missing companies and malformed links', () => {
    const companies = [{ ...base.company, id: 'eeeeeeee-0000-4000-8000-000000000001' }];
    const csv = fields.join(',') + '\nAcme,Developer,https://in.indeed.com/viewjob?jk=0123456789abcdef,"Noida, UP",Full-time,Hybrid,0,2,,,React|SQL,Develop web applications.,';
    const parsed = parseIndeedFile(csv, companies);
    expect(parsed[0]).toMatchObject({ skills: ['React','SQL'], status: 'ACTIVE', location: 'Noida, UP' });
    expect(parseIndeedFile(JSON.stringify([{ ...parsed[0], company: 'acme' }]), companies)).toEqual(parsed);
    expect(() => parseIndeedFile(csv, [])).toThrow(/company/);
    expect(() => parseIndeedFile(csv.replace('indeed.com','example.com'), companies)).toThrow(/Indeed/);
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

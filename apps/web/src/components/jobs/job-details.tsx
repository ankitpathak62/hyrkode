'use client';

import { indeedListingUrl, type JobDetails, type JobSummary } from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight, Bookmark, BriefcaseBusiness, ClipboardCheck, Code2, ExternalLink,
  Flag, MapPin, Share2, Wallet, X,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { ListMessage, Logo } from './job-controls';
import { indeedSearch, jobUrl, posted, salary, years } from './job-search';

export function Meta({ job }: { job: JobSummary }) {
  return <div className="jp-meta">
    <span><MapPin />{job.location}</span>
    <span><BriefcaseBusiness />{job.type}</span>
    <span><ClipboardCheck />{years(job)}</span>
  </div>;
}

export function Tags({ values }: { values: string[] }) {
  return <div className="jp-tags">{values.map(value => <span key={value}>{value}</span>)}</div>;
}

export function SaveButton({ job, saved, save }: { job: JobSummary; saved: boolean; save: () => void }) {
  return <button onClick={save} className="job-icon" aria-pressed={saved}
    aria-label={(saved ? 'Unsave ' : 'Save ') + job.title}>
    <Bookmark fill={saved ? 'currentColor' : 'none'} />
  </button>;
}

export function RoleDescription({ job }: { job: JobDetails }) {
  return <div className="jp-description">
    <h3>About the Role</h3>
    <p>{job.description}</p>
    {!!job.responsibilities.length && <>
      <h3>Responsibilities</h3>
      <ul>{job.responsibilities.map((task, i) => <li key={i}>{task}</li>)}</ul>
    </>}
    <h3>Required Skills</h3>
    <Tags values={job.skills} />
  </div>;
}

const tabs = ['Job Details', 'Company', 'Preparation', 'Similar Jobs'];

export function DetailPanel({ job, rows, saved, applied, reported, select, save, share, apply, report, close }: {
  job: JobSummary; rows: JobSummary[]; saved: boolean; applied: boolean; reported: boolean;
  select: (id: string) => void; save: () => void; share: () => void; apply: () => void; report: () => void; close: () => void;
}) {
  const hub = '/companies/' + encodeURIComponent(job.company.slug);
  const interview = '/ai-interview?' + new URLSearchParams({ company: job.company.name, role: job.title });
  const [tab, setTab] = useState(0);
  const query = useQuery({
    queryKey: ['job-details', job.id],
    queryFn: ({ signal }) => apiFetch<{ data: JobDetails }>('/jobs/' + job.id, { signal }),
  });
  const details = query.data?.data;
  const indeed = indeedListingUrl(job.indeedUrl);
  const similar = rows.filter(row => row.id !== job.id)
    .map(row => ({ row, score: row.skills.filter(s => job.skills.includes(s)).length + Number(row.location === job.location) }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 6);

  return <section className="jp-detail job-panel" aria-label="Selected job">
    <button className="jp-back" onClick={close}><X size={17} /> Back to jobs</button>
    <div className="jp-detail-top">
      <Logo company={job.company} />
      <div className="jp-identity">
        <h2>{job.title} <a href={jobUrl(job.id)} target="_blank" rel="noopener noreferrer" aria-label="Open job in new tab"><ExternalLink /></a></h2>
        <p>{job.company.name}{indeed && <small className="jp-source">Indeed</small>}{job.sample && <small className="job-sample"> · Sample job</small>}</p>
      </div>
      <SaveButton job={job} saved={saved} save={save} />
      <button className="job-icon" aria-label="Share job" onClick={share}><Share2 /></button>
    </div>
    <Meta job={job} />
    <div className="job-row jp-pay">
      <strong>{salary(job) && <Wallet />}{salary(job) ?? job.mode}</strong>
      <span>Posted {posted(job)}</span>
    </div>
    <div className="jp-tabs" aria-label="Job information">
      {tabs.map((title, i) => <button key={title} aria-pressed={tab === i} onClick={() => setTab(i)}>{title}</button>)}
    </div>
    <div className="jp-detail-body" key={tab}>
      {tab < 2 && !details && <ListMessage loading={query.isPending} error={query.isError} retry={() => query.refetch()} />}
      {tab === 0 && details && <RoleDescription job={details} />}
      {tab === 1 && details && <div className="jp-description">
        <h3>{details.company.name}</h3><p>{details.company.overview}</p>
        <h3>Work mode</h3><p>{job.mode} · {job.location}</p>
        <Link href={hub}>Open company preparation <ArrowUpRight size={16} /></Link>
      </div>}
      {tab === 2 && <div className="jp-description">
        <h3>Prepare for {job.company.name}</h3>
        <Tags values={job.skills} />
        <div className="jp-prep-links">
          <Link href={hub + '?prep=questions'}>Practice interview questions <ArrowUpRight size={16} /></Link>
          <Link href={hub + '?prep=coding'}>Solve coding problems <ArrowUpRight size={16} /></Link>
          <Link href={hub + '?prep=mock-tests'}>Take a mock test <ArrowUpRight size={16} /></Link>
          <Link href={interview}>Mock interview for this role <ArrowUpRight size={16} /></Link>
        </div>
      </div>}
      {tab === 3 && (similar.length ? similar.map(({ row }) =>
        <button key={row.id} className="jp-related" onClick={() => select(row.id)}>
          <Logo company={row.company} /><span><strong>{row.title}</strong><br />{row.company.name} · {row.location}</span>
        </button>) : <p>No other jobs match these skills or location.</p>)}
    </div>
    <div className="jp-detail-actions">
      <button className="job-btn" onClick={() => setTab(2)}><Code2 />Prepare for this Job</button>
      {indeed ? <a className="job-btn primary" href={indeed} target="_blank" rel="noopener noreferrer">
        <ExternalLink />Apply on Indeed <ArrowUpRight /></a> :
        job.sample || job.indeedUrl ? <a className="job-btn primary" href={indeedSearch(job.title, job.location)} target="_blank" rel="noopener noreferrer">
        <ExternalLink />Find on Indeed <ArrowUpRight /></a> :
        <button className="job-btn primary" disabled={applied || !details} onClick={apply}><BriefcaseBusiness />{applied ? 'Applied' : 'Apply Now'}</button>}
    </div>
    {!job.sample && <button className="jp-report" disabled={reported} onClick={report}><Flag size={14} />{reported ? 'Reported' : 'Report job'}</button>}
  </section>;
}

'use client';

import type { JobActivity, JobSummary } from '@prepforge/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowUpRight, Bookmark, Building2, ChevronDown, CircleX, ExternalLink, ListFilter,
  MapPin, Search, SquareTerminal, Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { apiFetch } from '@/lib/api-client';
import { Dialog, Filters, ListMessage, Logo, useJobParams, type JobParams } from './job-controls';
import { DetailPanel, Meta, SaveButton, Tags } from './job-details';
import { filterGroups, filterJobs, indeedSearch, jobUrl, posted, salary } from './job-search';

function JobSearch({ state, rows }: { state: JobParams; rows: JobSummary[] }) {
  const [q, setQ] = useState(state.params.get('q') ?? '');
  const [where, setWhere] = useState(state.params.get('where') ?? '');
  return <form className="jp-search job-panel" role="search" aria-label="Search jobs" onSubmit={event => {
    event.preventDefault();
    state.refine({ q: q.trim(), where: where.trim() });
  }}>
    <div className="jp-input">
      <Search />
      <input aria-label="Job title, skill or company" placeholder="Job title, skill or company" maxLength={120}
        value={q} onChange={e => setQ(e.target.value)} list="job-suggestions" />
      <datalist id="job-suggestions">{[...new Set(rows.flatMap(r => [r.title, r.company.name, ...r.skills]))].map(s => <option key={s}>{s}</option>)}</datalist>
      {q && <button type="button" aria-label="Clear job search" onClick={() => { setQ(''); state.refine({ q: null }); }}><CircleX /></button>}
    </div>
    <div className="jp-input">
      <MapPin />
      <input aria-label="Job location" placeholder="City, state or remote" maxLength={100} value={where}
        onChange={e => setWhere(e.target.value)} list="job-locations" />
      <datalist id="job-locations">{[...new Set(rows.map(r => r.location))].map(s => <option key={s}>{s}</option>)}</datalist>
      {where && <button type="button" aria-label="Clear location" onClick={() => { setWhere(''); state.refine({ where: null }); }}><CircleX /></button>}
    </div>
    <button className="job-btn primary"><Search />Search Jobs</button>
    <button type="button" className="jp-saved" aria-pressed={state.params.has('saved')}
      onClick={() => state.refine({ saved: state.params.has('saved') ? null : '1' })}>
      <Bookmark size={18} fill={state.params.has('saved') ? 'currentColor' : 'none'} />Saved Jobs
    </button>
  </form>;
}

export function JobsPortal() {
  const state = useJobParams();
  const { params, change, refine, reset } = state;
  const { user } = useAuth();
  const client = useQueryClient();
  const [dialog, setDialog] = useState<'filters' | 'apply' | 'report' | 'login' | 'share' | null>(null);
  const [notice, setNotice] = useState('');
  const [reason, setReason] = useState('');
  const [guest, setGuest] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const query = useQuery({
    queryKey: ['jobs'],
    queryFn: ({ signal }) => apiFetch<{ data: JobSummary[] }>('/jobs', { signal }),
    refetchOnMount: 'always',
  });
  const activity = useQuery({
    queryKey: ['jobs-me', user?.id],
    queryFn: ({ signal }) => apiFetch<{ data: JobActivity }>('/jobs/me', { signal }),
    enabled: !!user,
  });
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem('pf-job-saves') ?? '[]');
      if (Array.isArray(stored)) setGuest(stored.filter(id => typeof id === 'string'));
    } catch { setNotice('Browser storage is unavailable.'); }
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const saved = user ? activity.data?.data.saved ?? [] : guest;
  const rows = query.data?.data ?? [];
  const groups = filterGroups(rows);
  const results = filterJobs(params.has('saved') ? rows.filter(job => saved.includes(job.id)) : rows, groups, params);
  const id = params.get('job');
  const chosen = rows.find(job => job.id === id) ?? results[0];
  const q = params.get('q') ?? '';
  const where = params.get('where') ?? '';
  const filters = groups.flatMap(g => params.getAll(g.key));
  const page = Math.max(1, Math.min(Math.ceil(results.length / 20), Number.parseInt(params.get('page') ?? '1') || 1));
  const visible = results.slice((page - 1) * 20, page * 20);
  const current = id && chosen?.id === id ? chosen : visible[0];
  const selection = current?.id;
  const sample = rows.some(row => row.sample);
  const shareUrl = selection && typeof window !== 'undefined' ? window.location.origin + jobUrl(selection) : '';

  const select = (job: string) => change({ job });
  const close = () => { setDialog(null); setReason(''); action.reset(); };
  const action = useMutation({
    mutationFn: ({ job, kind }: { job: string; kind: 'save' | 'apply' | 'report' }) =>
      apiFetch('/jobs/' + job + '/' + kind, {
        method: kind === 'save' ? 'PUT' : 'POST',
        body: JSON.stringify(kind === 'save' ? { saved: !saved.includes(job) } : kind === 'apply' ? { consent: true } : { reason }),
      }),
    onSuccess: async (_, { kind }) => {
      await client.invalidateQueries({ queryKey: ['jobs-me'] });
      if (kind !== 'save') {
        close();
        setNotice(kind === 'apply' ? 'Application submitted to PrepForge.' : 'Reported for review.');
      }
    },
    onError: (err, { kind }) => { if (kind === 'save') setNotice(err.message); },
  });

  function save(job: string) {
    if (user) {
      if (!action.isPending && activity.isSuccess) action.mutate({ job, kind: 'save' });
      else if (activity.isError) setNotice('Couldn’t load saved jobs. Please refresh.');
      return;
    }
    const next = saved.includes(job) ? saved.filter(item => item !== job) : [...saved, job];
    setGuest(next);
    try {
      localStorage.setItem('pf-job-saves', JSON.stringify(next));
      if (next.includes(job)) setNotice('Job saved on this device.');
    } catch { setNotice('Saved for this visit only.'); }
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice('Job link copied.');
    } catch { setDialog('share'); }
  }

  const filterProps = { groups, rows, state };
  const searchKey = JSON.stringify([q, where]);
  const listKey = JSON.stringify([searchKey, filters, params.get('sort'), page, params.get('saved')]);
  useEffect(() => { if (list.current) list.current.scrollTop = 0; }, [listKey]);

  return <main className={'job-ui jp' + (id && current?.id === id ? ' jp-has-job' : '')}>
    <section className="jp-banner">
      <div className="jp-intro">
        <h1>Find Your Next <span>Job</span> or <span>Internship</span></h1>
        <p>{rows.some(job => job.indeedUrl) ? 'Filter openings here and complete your application directly on Indeed.' :
          sample ? 'Explore sample jobs and internships, or search live openings on Indeed.' :
          'Discover opportunities, prepare for interviews and find your next role.'}</p>
      </div>
      <div className="jp-stat"><SquareTerminal /><div><b>{query.data ? rows.length : '–'}</b>Tech Jobs</div></div>
      <div className="jp-stat"><Building2 /><div><b>{query.data ? new Set(rows.map(r => r.companyId)).size : '–'}</b>Companies</div></div>
      <a className="jp-stat" href={indeedSearch(q, where)} target="_blank" rel="noopener noreferrer">
        <Zap /><div><b>Indeed</b>External search</div>
      </a>
      <a className="jp-indeed" aria-label="Find jobs on Indeed (opens in new tab)" href={indeedSearch(q, where)} target="_blank" rel="noopener noreferrer" />
      <div className="jp-art" aria-hidden="true" />
    </section>
    <JobSearch state={state} rows={rows} key={searchKey} />
    <div className="jp-grid">
      <aside className="job-panel jp-filters"><Filters {...filterProps} /></aside>
      <section className="jp-list">
        <div className="job-row jp-list-head">
          <button className="job-btn job-filter-toggle" onClick={() => setDialog('filters')}><ListFilter />Filters{filters.length ? ' (' + filters.length + ')' : ''}</button>
          <h2 aria-live="polite">{query.data ? results.length + ' ' : ''}{params.has('saved') ? 'saved ' : ''}{q ? q + ' ' : ''}{results.length === 1 ? 'job' : 'jobs'}{where && ' in ' + where}</h2>
          <label><span>Sort by:</span>
            <select aria-label="Sort jobs" value={params.get('sort') ?? ''} onChange={e => refine({ sort: e.target.value })}>
              <option value="">Most Relevant</option>
              <option value="recent">Most Recent</option>
              <option value="salary">Highest Salary</option>
            </select><ChevronDown size={17} />
          </label>
        </div>
        <div ref={list} className="jp-cards">
          {id && query.data && chosen?.id !== id && <p role="alert">That listing is no longer available.</p>}
          {!query.data ? <ListMessage loading={query.isPending} error={query.isError} retry={() => query.refetch()} /> :
            !results.length ? <ListMessage>
              <strong>{params.has('saved') ? 'No saved jobs here' : 'No matching jobs'}</strong>
              <p>{params.has('saved') ? 'Bookmark a job to keep it here.' : 'Try another title, location or filter.'}</p>
              <a className="job-btn primary" href={indeedSearch(q, where)} target="_blank" rel="noopener noreferrer">Find Jobs on Indeed <ArrowUpRight /></a>
              <button className="job-btn" onClick={reset}>View all jobs</button>
            </ListMessage> : visible.map(job => (
              <article key={job.id} className={'job-panel jp-card' + (current?.id === job.id ? ' selected' : '')}>
                <Logo company={job.company} />
                <div className="jp-info">
                  <h3><button className="jp-pick" aria-pressed={current?.id === job.id} onClick={() => select(job.id)}>{job.title}</button>{' '}
                    <a href={jobUrl(job.id)} aria-label={'Open ' + job.title + ' in new tab'} target="_blank" rel="noopener noreferrer"><ExternalLink /></a>
                  </h3>
                  <p>{job.company.name}{job.indeedUrl && <small className="jp-source">Indeed</small>}{job.sample && <small>Sample</small>}</p>
                  <Meta job={job} />
                  <Tags values={job.skills.slice(0, 4)} />
                </div>
                <div className="jp-comp"><strong>{salary(job)}</strong><span>{posted(job)}</span></div>
                <SaveButton job={job} saved={saved.includes(job.id)} save={() => save(job.id)} />
              </article>
            ))}
          {results.length > 20 && <div className="job-row">
            <button className="job-btn" disabled={page === 1} onClick={() => refine({ page: String(page - 1) })}>Previous</button>
            {page} / {Math.ceil(results.length / 20)}
            <button className="job-btn" disabled={page * 20 >= results.length} onClick={() => refine({ page: String(page + 1) })}>Next</button>
          </div>}
        </div>
      </section>
      {current ? <DetailPanel key={current.id} job={current} rows={rows} select={select}
        saved={saved.includes(current.id)} save={() => save(current.id)} share={share}
        applied={activity.data?.data.applied.includes(current.id) ?? false}
        reported={activity.data?.data.reported.includes(current.id) ?? false}
        apply={() => setDialog(user ? 'apply' : 'login')} report={() => setDialog(user ? 'report' : 'login')}
        close={() => change({ job: null })} /> :
        <div className="jp-no-detail job-panel"><ListMessage loading={query.isPending}>
          <strong>Explore more opportunities</strong>
          <a className="job-btn primary" href={indeedSearch(q, where)} target="_blank" rel="noopener noreferrer">Find Jobs on Indeed <ArrowUpRight /></a>
        </ListMessage></div>}
    </div>
    {dialog === 'filters' && <Dialog title="Filters" close={close}><Filters {...filterProps} done={close} /></Dialog>}
    {dialog === 'share' && <Dialog title="Share this job" close={close}><input className="job-field" aria-label="Job link" readOnly value={shareUrl} onFocus={e => e.target.select()} /></Dialog>}
    {dialog === 'login' && current && <Dialog title="Log in to continue" close={close}>
      <p>Use your PrepForge account to apply or report a job.</p>
      <Link className="job-btn primary" href={'/login?next=' + encodeURIComponent(jobUrl(current.id))}>Log in</Link>
    </Dialog>}
    {(dialog === 'apply' || dialog === 'report') && current && (dialog !== 'apply' || !current.indeedUrl) &&
      <Dialog title={dialog === 'report' ? 'Report job' : 'Apply for ' + current.title} close={close}>
        {dialog === 'apply' ? <p>Submit your PrepForge username and email to PrepForge administrators for this role at {current.company.name}?</p> :
          <textarea maxLength={500} placeholder="Describe the problem with this listing" aria-label="Reason" value={reason} onChange={e => setReason(e.target.value)} />}
        {action.error && <p className="job-error" role="alert">{action.error.message}</p>}
        <button disabled={action.isPending || (dialog === 'report' && reason.trim().length < 5)} className="job-btn primary"
          onClick={() => action.mutate({ job: current.id, kind: dialog })}>{dialog === 'report' ? 'Send report' : 'Submit application'}</button>
      </Dialog>}
    {notice && <div role="status" className="job-notice">{notice}</div>}
  </main>;
}

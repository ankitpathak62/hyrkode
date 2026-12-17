'use client';

import type { AdminJob, ListingStatus } from '@prepforge/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BriefcaseBusiness, ChevronRight, Clock, Layers, Link2, ListFilter, Play, Plus, Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { Dialog, Filters, useJobParams } from '../job-controls';
import { filterGroups, filterJobs, statusNames } from '../job-search';
import { JobEditor, type EditorMode } from './job-editor';
import { JobTable } from './job-table';
import { JobsNavigation, ProviderDialog, viewNames, type AdminView } from './jobs-navigation';

function Trend({ jobs }: { jobs: readonly AdminJob[] }) {
  const counts = Array.from({ length: 14 }, (_, index) => jobs.filter(job =>
    Date.parse(job.createdAt) <= Date.now() - (13 - index) * 86400000).length);
  const max = Math.max(1, counts[13]!);
  const points = counts.map((count, i) => i * 8 + ',' + (25 - 23 * count / max)).join(' ');
  return <svg className="jm-trend" viewBox="0 0 104 28" aria-label="Postings created by date over the last 14 days">
    <polygon points={'0,28 ' + points + ' 104,28'} fill="currentColor" opacity=".07" />
    <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>;
}

function Stats({ jobs, ready, show }: { jobs: AdminJob[]; ready: boolean; show: (v: AdminView) => void }) {
  const cards = [
    { key: 'all', name: 'Total Jobs', icon: BriefcaseBusiness, rows: jobs },
    { key: 'active', name: 'Active Jobs', icon: Play, rows: jobs.filter(row => row.status === 'ACTIVE') },
    { key: 'pending', name: 'Pending Approval', icon: Clock, rows: jobs.filter(row => row.status === 'PENDING') },
    { key: 'applications', name: 'Applications', icon: Users, rows: [], total: jobs.reduce((sum, row) => sum + row.applications, 0) },
    { key: 'indeed', name: 'From Indeed', icon: null, rows: [] },
    { key: 'internal', name: 'Internal Jobs', icon: Layers, rows: jobs },
  ] as const;
  return <section className="jm-stats" aria-label="Job statistics">
    {cards.map(card => {
      const Icon = card.icon;
      const total = 'total' in card ? card.total : card.rows.length;
      return <button key={card.key} className={'job-panel jm-stat jm-' + card.key} onClick={() => show(card.key)}>
        {Icon ? <span><Icon /></span> : <i className="jm-wordmark" />}
        <div>{card.name}<strong>{ready ? total.toLocaleString() : '–'}</strong></div>
        {ready && card.rows.length > 0 && <Trend jobs={card.rows} />}
      </button>;
    })}
  </section>;
}

export function JobsAdmin() {
  const state = useJobParams();
  const client = useQueryClient();
  const [drawer, setDrawer] = useState<'filters' | 'import' | 'providers' | null>(null);
  const [mode, setMode] = useState<EditorMode | null>(null);
  const [confirmation, setConfirmation] = useState<{ ids: string[]; status: ListingStatus } | null>(null);
  const [message, setMessage] = useState('');
  const query = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: ({ signal }) => apiFetch<{ data: AdminJob[]; local: boolean }>('/admin/jobs', { signal }),
    retry: false, gcTime: 0, refetchOnMount: 'always',
  });
  const jobs = query.data?.data ?? [];
  const groups = filterGroups(jobs, true);
  const requested = state.params.get('view') ?? 'all';
  const view = Object.hasOwn(viewNames, requested) ? requested as AdminView : 'all';
  const sections = {
    all: jobs, internal: jobs, indeed: [],
    pending: jobs.filter(j => j.status === 'PENDING'), active: jobs.filter(j => j.status === 'ACTIVE'),
    expired: jobs.filter(j => j.status === 'EXPIRED'), reported: jobs.filter(j => j.reports > 0),
    applications: jobs.filter(j => j.applications > 0),
  };
  const rows = filterJobs(sections[view], groups, state.params);
  const show = (next: AdminView) => {
    const params = new URLSearchParams();
    if (next !== 'all') params.set('view', next);
    window.history.pushState(null, '', '/admin/jobs' + (params.size ? '?' + params : ''));
  };
  const tabs = ['all', 'internal', 'indeed', 'pending', 'expired'] as const;
  const external = view === 'indeed' || state.params.get('source') === 'Indeed (External)';
  const review = view === 'applications' || view === 'reported';
  const filterProps = { rows: jobs, groups, state };
  const done = (note: string) => {
    setMode(null);
    setConfirmation(null);
    setMessage(note);
    void client.invalidateQueries({ queryKey: ['admin-jobs'] });
    void client.invalidateQueries({ queryKey: ['jobs'] });
    void client.invalidateQueries({ queryKey: ['job-details'] });
  };
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);
  const moderation = useMutation({
    mutationFn: (data: NonNullable<typeof confirmation>) =>
      apiFetch('/admin/jobs/status', { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => done('Job status updated.'),
  });

  return <JobsNavigation state={state} view={view} show={show} pending={sections.pending.length}
    reported={sections.reported.length} local={!!query.data?.local} providers={() => setDrawer('providers')}>
    <nav className="jm-crumb" aria-label="Breadcrumb">
      <Link href="/admin">Admin</Link><ChevronRight /><button onClick={() => show('all')}>Jobs</button>
      <ChevronRight /><strong>{viewNames[view]}</strong>
    </nav>
    <div className="job-row jm-head">
      <div className="jm-heading">
        <BriefcaseBusiness />
        <div><h1>Jobs Management</h1><p>Create, review, approve and manage job listings.</p></div>
      </div>
      <div className="jm-buttons">
        <button className="job-btn" onClick={() => setDrawer('providers')}><Link2 />Job Providers</button>
        <button className="job-btn" onClick={() => setDrawer('import')}><Link2 />Import from <i className="jm-wordmark" role="img" aria-label="Indeed" /></button>
        <button className="job-btn primary" disabled={!query.data} onClick={() => setMode({ type: 'new' })}><Plus />Create Job</button>
      </div>
    </div>
    <Stats jobs={jobs} ready={!!query.data} show={show} />
    <div className="jm-tabs">
      {tabs.map(key => <button key={key} aria-pressed={view === key} onClick={() => show(key)}>
        {key === 'pending' ? 'Pending' : key === 'expired' ? 'Expired' : viewNames[key]} ({query.data ? sections[key].length : '–'})
      </button>)}
      {(['active', 'reported', 'applications'] as const).map(key => key === view && <button key={key} aria-pressed="true">{viewNames[key]} ({sections[key].length})</button>)}
    </div>
    <div className="jm-grid">
      <aside className="job-panel jm-filter"><Filters {...filterProps} /></aside>
      <button className="job-btn job-filter-toggle" onClick={() => setDrawer('filters')}><ListFilter />Filters</button>
      <JobTable rows={rows} state={state} loading={query.isPending} error={query.isError} fetching={query.isFetching}
        refresh={() => query.refetch()} edit={setMode} external={external} review={review}
        moderate={(ids, status) => { moderation.reset(); setConfirmation({ ids, status }); }} />
    </div>
    {mode && <JobEditor mode={mode} key={mode.type} close={() => setMode(null)} open={setMode} done={done} />}
    {confirmation && <Dialog title="Change job status" close={() => setConfirmation(null)}>
      <p>Set {confirmation.ids.length} selected {confirmation.ids.length === 1 ? 'job' : 'jobs'} to {statusNames[confirmation.status]}?</p>
      {moderation.error && <p role="alert" className="job-error">{moderation.error.message}</p>}
      <div className="job-row">
        <button className="job-btn" onClick={() => setConfirmation(null)}>Cancel</button>
        <button className="job-btn primary" disabled={moderation.isPending} onClick={() => moderation.mutate(confirmation)}>Confirm</button>
      </div>
    </Dialog>}
    {drawer === 'filters' ? <Dialog title="Filters" close={() => setDrawer(null)}>
      <Filters {...filterProps} done={() => setDrawer(null)} />
    </Dialog> : drawer && <ProviderDialog importing={drawer === 'import'} close={() => setDrawer(null)} />}
    {message && <div className="job-notice" role="status">{message}</div>}
  </JobsNavigation>;
}

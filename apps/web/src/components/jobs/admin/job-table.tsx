'use client';

import { PUBLISH_STATUSES, type AdminJob, type ListingStatus } from '@prepforge/shared';
import {
  ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download,
  Ellipsis, Eye, MapPin, Pencil, RefreshCw, Search,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Dialog, ListMessage, Logo, type JobParams } from '../job-controls';
import { jobCode, posted, statusNames } from '../job-search';
import type { EditorMode } from './job-editor';

export function exportJobs(rows: AdminJob[]) {
  const records = [
    ['Job ID', 'Title', 'Company', 'Type', 'Location', 'Applications', 'Status', 'Posted', 'Sample', 'Indeed URL'],
    ...rows.map(job => [jobCode(job), job.title, job.company.name, job.type, job.location,
      String(job.applications), statusNames[job.status], job.createdAt, String(job.sample), job.indeedUrl ?? '']),
  ];
  const escape = (value: string) => {
    const text = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const blob = new Blob(['\ufeff' + records.map(row => row.map(escape).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'prepforge-jobs.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

const pageSize = 5;

export function JobTable({ rows, state, loading, error, fetching, refresh, edit, moderate, external, review }: {
  rows: AdminJob[]; state: JobParams; loading: boolean; error: boolean; fetching: boolean;
  refresh: () => void; edit: (mode: EditorMode) => void; moderate: (ids: string[], status: ListingStatus) => void;
  external: boolean; review: boolean;
}) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.max(1, Math.min(pages, Number.parseInt(state.params.get('page') ?? '1') || 1));
  const start = (page - 1) * pageSize;
  const visible = rows.slice(start, start + pageSize);
  const [ids, setIds] = useState<string[]>([]);
  const [menu, setMenu] = useState<AdminJob | 'bulk' | null>(null);
  const selected = visible.filter(r => ids.includes(r.id));
  const checked = !!visible.length && selected.length === visible.length;
  const key = state.params.toString();
  useEffect(() => { setIds([]); }, [key, fetching]);
  const move = (n: number) => state.change({ page: String(n) });
  const numbers = Array.from({ length: pages }, (_, i) => i + 1)
    .filter(n => n === 1 || n === pages || Math.abs(n - page) <= 1 || n <= 3 && page === 1 || n >= pages - 2 && page === pages);
  const open = (id: string, type: 'preview' | 'edit' | 'review') => edit({ type, id });

  return <section className="jm-list job-panel" aria-label="Job listings">
    <div className="jm-toolbar">
      <label><Search size={19} />
        <input type="search" aria-label="Search job listings" placeholder="Search by job title, company, or job ID..."
          value={state.params.get('q') ?? ''} maxLength={120} onChange={e => state.refine({ q: e.target.value }, true)} />
      </label>
      <button className="job-btn" disabled={!rows.length} onClick={() => exportJobs(selected.length ? selected : rows)}><Download />Export</button>
      <button className="job-btn" onClick={() => setMenu('bulk')}>Bulk Actions{selected.length ? ' (' + selected.length + ')' : ''}<ChevronDown /></button>
      <button className="job-btn" onClick={refresh} disabled={fetching} aria-label="Refresh jobs"><RefreshCw className={fetching ? 'animate-spin' : ''} /></button>
    </div>
    {loading || error ? <ListMessage loading={loading} error={error} retry={refresh} /> :
      !rows.length ? <ListMessage><strong>{external ? 'No matching Indeed jobs' : 'No jobs found'}</strong>
        <p>{external ? 'Check your filters, add a direct link or import a CSV or JSON file.' : 'Try resetting the filters or changing your search.'}</p>
        <button className="job-btn" onClick={state.reset}>View all jobs</button>
      </ListMessage> :
      <>
        <table className="jm-table">
          <thead><tr>
            <th><input type="checkbox" aria-label="Select all jobs on this page" checked={checked}
              ref={el => { if (el) el.indeterminate = !!selected.length && !checked; }}
              onChange={() => setIds(checked ? [] : visible.map(r => r.id))} /></th>
            {['Job Title', 'Company', 'Source', 'Type', 'Location', 'Applications', 'Status', 'Posted', 'Actions'].map(title => <th key={title}>{title}</th>)}
          </tr></thead>
          <tbody>{visible.map(job => <tr key={job.id} className={ids.includes(job.id) ? 'is-selected' : ''}>
            <td><input type="checkbox" aria-label={'Select ' + job.title} checked={ids.includes(job.id)}
              onChange={e => setIds(e.target.checked ? [...ids, job.id] : ids.filter(id => id !== job.id))} /></td>
            <td><button onClick={() => open(job.id, review ? 'review' : 'preview')} className="jm-title">
              {job.title}<small>{jobCode(job)}{job.sample && ' · Sample'}</small>
            </button></td>
            <td><div className="jm-company"><Logo company={job.company} />{job.company.slug !== 'indeed' && job.company.name}</div></td>
            <td><span className={'jm-source' + (job.indeedUrl ? ' jm-external' : '')}>{job.indeedUrl ? 'Indeed' : job.sample ? 'Sample' : 'Internal'}</span></td>
            <td>{job.type}</td>
            <td><div className="jm-location" title={job.location}><MapPin size={15} />{job.location.replace('Uttar Pradesh', 'UP').replace('Karnataka', 'KA').replace('Telangana', 'TG')}</div></td>
            <td>{job.indeedUrl && !job.applications ? <span title="Candidates apply on Indeed">External</span> : <button className="jm-count" aria-label={'Review applications for ' + job.title} onClick={() => open(job.id, 'review')}>{job.applications.toLocaleString()}</button>}</td>
            <td><span className={'jm-status ' + job.status}>{statusNames[job.status]}</span></td>
            <td>{posted(job)}</td>
            <td><div className="jm-actions">
              <button aria-label={'Preview ' + job.title} onClick={() => open(job.id, 'preview')}><Eye /></button>
              <button aria-label={'Edit ' + job.title} onClick={() => open(job.id, 'edit')}><Pencil /></button>
              <button aria-label={'Actions for ' + job.title} onClick={() => setMenu(job)}><Ellipsis /></button>
            </div></td>
          </tr>)}</tbody>
        </table>
        <footer className="job-row jm-paging">
          <span>Showing {start + 1} – {start + visible.length} of {rows.length.toLocaleString()} jobs</span>
          <nav aria-label="Job pages">
            <button disabled={page === 1} aria-label="First page" onClick={() => move(1)}><ChevronsLeft /></button>
            <button disabled={page === 1} aria-label="Previous page" onClick={() => move(page - 1)}><ChevronLeft /></button>
            {numbers.map((n, index) => <span key={n}>
              {n - (numbers[index - 1] ?? 0) > 1 && '…'}
              <button aria-current={n === page ? 'page' : undefined} onClick={() => move(n)}>{n}</button>
            </span>)}
            <button disabled={page === pages} aria-label="Next page" onClick={() => move(page + 1)}><ChevronRight /></button>
            <button disabled={page === pages} aria-label="Last page" onClick={() => move(pages)}><ChevronsRight /></button>
          </nav>
        </footer>
      </>}
    {menu && <Dialog title={menu === 'bulk' ? 'Bulk Actions' : menu.title} close={() => setMenu(null)}>
      {menu === 'bulk' && !selected.length ? <p>Select one or more jobs on this page to update their status together.</p> :
        <div className="jm-stack">
          {menu !== 'bulk' && <button className="job-btn" onClick={() => { open(menu.id, 'review'); setMenu(null); }}>Applications &amp; reports</button>}
          {PUBLISH_STATUSES.map(status => <button key={status} className="job-btn" disabled={menu !== 'bulk' && menu.status === status}
            onClick={() => { moderate(menu === 'bulk' ? selected.map(r => r.id) : [menu.id], status); setMenu(null); }}>
            {status === 'ACTIVE' ? 'Publish job' : 'Mark as ' + statusNames[status]}
          </button>)}
        </div>}
    </Dialog>}
  </section>;
}

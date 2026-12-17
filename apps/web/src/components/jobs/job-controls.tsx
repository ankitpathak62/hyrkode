'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronDown, ListFilter, X } from 'lucide-react';
import type { JobSummary, ListingCompany } from '@prepforge/shared';
import { CompanyBadge } from '@/components/companies/company-badge';
import type { Group } from './job-search';

export function useJobParams() {
  const search = useSearchParams();
  const params = new URLSearchParams(search.toString());

  function change(values: Record<string, string | string[] | null>, replace = false) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      next.delete(key);
      if (Array.isArray(value)) value.forEach(item => next.append(key, item));
      else if (value) next.set(key, value);
    }
    const url = window.location.pathname + (next.size ? '?' + next : '');
    if (replace) window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
  }
  const refine = (values: Parameters<typeof change>[0], replace = false) =>
    change({ job: null, page: null, ...values }, replace);
  return { params, change, refine, reset: () => window.history.pushState(null, '', window.location.pathname) };
}

export type JobParams = ReturnType<typeof useJobParams>;

export function Logo({ company }: { company: ListingCompany }) {
  return <span className={'job-logo job-logo-' + company.slug}>
    {company.slug === 'google' ? <span role="img" aria-label="Google logo" className="job-g" /> :
      company.slug === 'microsoft' ? <span role="img" aria-label="Microsoft logo" className="job-ms" /> :
      company.slug === 'amazon' ? <span role="img" aria-label="Amazon logo" className="job-am">a</span> :
      <CompanyBadge name={company.name} logoUrl={company.logoUrl} className="h-full w-full border-0 p-0 shadow-none" />}
  </span>;
}

export function Dialog({ title, close, children, wide = false }: {
  title: string; close: () => void; children: ReactNode; wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={'job-dialog' + (wide ? ' is-wide' : '')} aria-label={title}
    onCancel={close} onClick={event => { if (event.target === ref.current) close(); }}>
    <div>
      <div className="job-row job-dialog-head">
        <h2>{title}</h2>
        <button type="button" className="job-icon" onClick={close} aria-label="Close"><X /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function Filters({ groups, rows, state, done }: {
  groups: Group[]; rows: JobSummary[]; state: JobParams; done?: () => void;
}) {
  const { params, refine, reset } = state;
  const count = groups.flatMap(group => params.getAll(group.key)).length;
  return <div className="job-filters">
    <div className="job-row job-filter-head">
      <h2><ListFilter size={20} />Filters{count ? ' (' + count + ')' : ''}</h2>
      <button onClick={reset}>Reset</button>
    </div>
    {groups.map(group => {
      const selected = params.getAll(group.key);
      return <details key={group.key} open={group.open || selected.length > 0}>
        <summary>{group.label}<ChevronDown size={17} /></summary>
        <div>
          {group.all && <label>
            <input type="checkbox" checked={!selected.length} onChange={() => refine({ [group.key]: null })} />
            {group.all}
          </label>}
          {!group.options.length && <span>No options available</span>}
          {group.options.map(item => {
            const checked = selected.includes(item.label);
            const matches = rows.filter(item.match).length;
            return <label key={item.label}>
              <input type="checkbox" checked={checked} onChange={() => refine({
                [group.key]: checked ? selected.filter(l => l !== item.label) : [...selected, item.label],
              })} />
              <span>{item.label} <small>({matches.toLocaleString()})</small></span>
            </label>;
          })}
        </div>
      </details>;
    })}
    {done && <button className="job-btn primary" onClick={done}>Show results</button>}
  </div>;
}

export function ListMessage({ loading, error, retry, children }: {
  loading?: boolean; error?: boolean; retry?: () => void; children?: ReactNode;
}) {
  if (loading) return <div className="job-loader" role="status" aria-label="Loading jobs"><i /><i /><i /></div>;
  return <div className="job-message" role="status">{error ? <>
    <strong>Couldn’t load jobs</strong>
    <p>Check your connection and access to the PrepForge API.</p>
    <button className="job-btn" onClick={retry}>Try again</button>
  </> : children}</div>;
}

'use client';

import { ArrowUpRight, BriefcaseBusiness, MapPin, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { indeedSearch } from './job-search';

const partner = process.env.NEXT_PUBLIC_INDEED_PARTNER_APP_ID?.trim();
const placement = process.env.NEXT_PUBLIC_INDEED_PLACEMENT_ID?.trim();

// Indeed initializes the placement at script load. A new search uses a full form navigation.
function PublisherResults({ title, location }: { title: string; location: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty'>('loading');

  useEffect(() => {
    const node = root.current!;
    const script = document.createElement('script');
    const timeout = setTimeout(() => setStatus('empty'), 10000);
    const loaded = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail?.type !== 'load') return;
      clearTimeout(timeout);
      setStatus(detail.payload?.success === true ? 'ready' : 'empty');
    };
    node.addEventListener('indeed-plugin-event', loaded);
    script.src = 'https://plugins.indeed.com/publisher-plugin/main.js';
    script.crossOrigin = 'anonymous';
    script.onerror = () => setStatus('empty');
    document.head.appendChild(script);
    return () => {
      clearTimeout(timeout);
      node.removeEventListener('indeed-plugin-event', loaded);
      script.onerror = null;
      script.remove();
    };
  }, []);

  return <div className="jp-publisher">
    {status === 'loading' && <p role="status">Searching Indeed…</p>}
    {status === 'empty' && <p role="status">No listings to display here. Try your search on Indeed.</p>}
    {status === 'ready' && <h2>Matching jobs on Indeed</h2>}
    <div ref={root} data-indeed-plugin-type="job-search" data-indeed-partner-app-id={partner}
      data-indeed-placement-id={placement} data-indeed-search-what={title || undefined}
      data-indeed-search-where={location || undefined} />
  </div>;
}

export function IndeedSearch({ q, where, unavailable }: { q: string; where: string; unavailable: boolean }) {
  const [title, setTitle] = useState(q);
  const [location, setLocation] = useState(where);
  const [embedded, setEmbedded] = useState(false);
  useEffect(() => {
    setEmbedded(Boolean(partner && placement && window.location.protocol === 'https:'));
  }, []);

  return <main className="job-ui jp jp-search-only">
    <section className="jp-banner">
      <div className="jp-intro">
        <h1>Find Your Next <span>Job</span> or <span>Internship</span></h1>
        <p>Search by role, skill or company and apply directly on Indeed.</p>
      </div>
      <div className="jp-art" aria-hidden="true" />
    </section>
    <section className="jp-finder job-panel">
      <div className="jp-finder-heading">
        <span><BriefcaseBusiness /></span>
        <div><h2>Search Indeed</h2>
          <p>{unavailable ? 'This job is no longer available here.' : embedded ?
            'Enter a job title or location to find openings.' : 'Search results open on Indeed in a new tab.'}</p>
        </div>
      </div>
      <form role="search" aria-label="Search jobs" action={embedded ? '/jobs' : indeedSearch()} method="get"
        target={embedded ? '_self' : '_blank'} rel="noopener noreferrer">
        <label>What
          <span className="jp-input"><Search />
            <input name="q" value={title} onChange={e => setTitle(e.target.value)} maxLength={120}
              aria-label="Job title, skill or company" placeholder="Job title, skill or company" />
          </span>
        </label>
        <label>Where
          <span className="jp-input"><MapPin />
            <input name={embedded ? 'where' : 'l'} value={location} onChange={e => setLocation(e.target.value)}
              maxLength={100} aria-label="Job location" placeholder="City, state or remote" />
          </span>
        </label>
        <button className="job-btn primary" disabled={embedded && !title.trim() && !location.trim()}>
          {embedded ? <>Search jobs <Search /></> : <>Search on Indeed <ArrowUpRight /></>}
        </button>
      </form>
      {embedded && <a className="jp-open-indeed" target="_blank" rel="noopener noreferrer" href={indeedSearch(title, location)}>
        Open search on Indeed <ArrowUpRight size={16} />
      </a>}
    </section>
    {embedded && (q.trim() || where.trim()) && <PublisherResults key={JSON.stringify([q,where])} title={q.trim()} location={where.trim()} />}
  </main>;
}

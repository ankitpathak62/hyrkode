'use client';

import type { PracticeProgressSummary } from '@hyrkode/shared';
import { Check, ChevronLeft, ChevronRight, Flame, Search, Target } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { PracticeFacet } from './practice-filters';

function Calendar({ progress }: { progress: PracticeProgressSummary }) {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const solved = new Set(progress.solvedDays);
  const today = now.toISOString().slice(0, 10);
  const label = start.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  return <section className="pr-panel">
    <div className="pr-heading">
      <h2 aria-live="polite">{label}</h2>
      <div>
        <button aria-label="Previous month" onClick={() => setOffset(offset - 1)}><ChevronLeft /></button>
        <button aria-label="Next month" disabled={!offset} onClick={() => setOffset(offset + 1)}><ChevronRight /></button>
      </div>
    </div>
    <div className="pr-calendar" aria-label="Solved days in UTC">
      {['S','M','T','W','T','F','S'].map((day,i) => <b key={i}>{day}</b>)}
      {Array.from({ length: days }, (_, i) => {
        const key = new Date(Date.UTC(year, month, i + 1)).toISOString().slice(0,10);
        return <time key={key} dateTime={key} style={!i ? { gridColumnStart: start.getUTCDay()+1 } : undefined}
          title={key + (solved.has(key) ? ' · Solved' : '')} data-solved={solved.has(key)}
          aria-current={today === key ? 'date' : undefined} data-future={key > today}>{i+1}</time>;
      })}
    </div>
    <div className="pr-streak">
      <Flame size={17} fill="currentColor"/><b>{progress.dailyStreak} day streak</b>
      <span title="Days with a correct answer this month (UTC)">
        {[...solved].filter(key => key.startsWith(start.toISOString().slice(0,7))).length} active days
      </span>
    </div>
  </section>;
}

function Companies({ companies, active, onToggle }: {
  companies: PracticeFacet[]; active: string[]; onToggle: (slug: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const matches = companies.filter(c => c.name.toLowerCase().includes(search.trim().toLowerCase()));
  const start = page * 5;
  return <section className="pr-panel">
    <div className="pr-heading">
      <h2>Top companies</h2>
      <div>
        <button aria-label="Previous companies" disabled={!page} onClick={() => setPage(page-1)}><ChevronLeft /></button>
        <button aria-label="Next companies" disabled={start + 5 >= matches.length} onClick={() => setPage(page+1)}><ChevronRight /></button>
      </div>
    </div>
    <label className="pr-search">
      <Search /><input aria-label="Search companies" type="search" placeholder="Find a company" value={search}
        onChange={e => { setPage(0); setSearch(e.target.value); }} />
    </label>
    {!matches.length && <p className="pr-note">No matching companies</p>}
    {matches.slice(start, start + 5).map(c => <button className="pr-company" key={c.slug}
      onClick={() => onToggle(c.slug)} aria-pressed={active.includes(c.slug)}>
      <CompanyBadge name={c.name} logoUrl={c.logoUrl} size="xs" className="!w-8 !h-8"/>
      <span>{c.name}</span>
      {active.includes(c.slug) && <Check size={14} />}
      <b title={c.count + ' questions'}>{c.count}<span className="sr-only"> questions</span></b>
    </button>)}
  </section>;
}

export function PracticeProgressSidebar({ progress, loading, companies, active, onToggle }: {
  progress?: PracticeProgressSummary;
  loading: boolean;
  companies: PracticeFacet[];
  active: string[];
  onToggle: (slug: string) => void;
}) {
  return <div className="pr-progress">
    {loading ? <Skeleton className="h-72 rounded-xl" /> : progress ? <>
      <Calendar progress={progress} />
      <section className="pr-panel">
        <div className="pr-heading">
          <h2><Target size={17} />Weekly goal</h2>
          <b>{progress.weeklySolvedCount}/{progress.weeklyGoalTarget}</b>
        </div>
        <progress max={progress.weeklyGoalTarget} value={progress.weeklySolvedCount} aria-label="Weekly goal"/>
        <div className="pr-levels">
          {(['beginner','intermediate','advanced'] as const).map((level,i) => {
            const group = progress.byDifficulty[level];
            return <div key={level}>
              <span data-difficulty={level.toUpperCase()}>{['Easy','Medium','Hard'][i]}</span>
              <b>{group.solved}<small>/{group.total}</small></b>
            </div>;
          })}
        </div>
        {progress.overallAccuracy != null && <p className="pr-note">Accuracy · {progress.overallAccuracy}%</p>}
      </section>
    </> : <p className="pr-note">Progress unavailable</p>}
    {!!companies.length && <Companies companies={companies} active={active} onToggle={onToggle}/>}
    {!!progress?.recommended.length && <section className="pr-panel">
      <h2>Recommended for you</h2>
      {progress.recommended.map(q => <Link key={q.slug} className="pr-recommend" prefetch={false}
        href={'/practice/' + q.slug}><span>{q.title}</span><ChevronRight size={15}/></Link>)}
    </section>}
  </div>;
}

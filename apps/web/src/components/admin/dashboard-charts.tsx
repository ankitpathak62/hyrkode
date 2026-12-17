'use client';

import type { AdminDashboardDto } from '@prepforge/shared';
import { ArrowRight, Building2, CheckCheck, Clock3, FilePenLine, Files, FolderTree, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { FORMAT_LABELS } from '@/components/practice/practice-constants';

type Charts = AdminDashboardDto['charts'];
const number = (value: number) => value.toLocaleString('en-IN');
const questions = '/admin/questions';

export function DashboardMetrics({ stats }: { stats: AdminDashboardDto['stats'] }) {
  const cards = [
    { label: 'Total Questions', count: stats.totalQuestions, icon: Files, href: questions, tone: 'total' },
    { label: 'Published', count: stats.publishedQuestions, icon: CheckCheck, href: questions + '?status=VERIFIED', tone: 'green' },
    { label: 'Drafts', count: stats.draftQuestions, icon: FilePenLine, href: questions + '?status=DRAFT', tone: 'blue' },
    { label: 'Pending Review', count: stats.pendingReview, icon: Clock3, href: questions + '?status=PENDING_REVIEW', tone: 'orange' },
    { label: 'Companies', count: stats.totalCompanies, icon: Building2, href: '/admin/companies', tone: 'violet' },
    { label: 'Topics', count: stats.totalTopics, icon: FolderTree, href: '/admin/topics', tone: 'cyan' },
  ];
  return <section aria-label="Platform statistics" className="pf-metrics">
    {cards.map(({ label, count, icon: Icon, href, tone }) => (
      <Link href={href} key={label} className={'pf-box pf-metric pf-tone-' + tone}>
        <div><span>{label}</span><strong>{number(count)}</strong></div>
        <i><Icon size={21} /></i>
      </Link>
    ))}
  </section>;
}

function Axis({ max }: { max: number }) {
  const ticks = Math.min(5, max);
  return <div className="pf-axis" aria-hidden="true">
    {Array.from({ length: ticks + 1 }, (_, i) => <div key={i}><span>{number(max - i * max / ticks)}</span></div>)}
  </div>;
}

export function DistributionChart({ charts, today }: { charts: Charts; today: number }) {
  const [activity, setActivity] = useState(false);
  const points = activity
    ? charts.overTime.map(row => ({ label: row.date.slice(5).replace('-', '/'), count: row.count, href: '', key: row.date }))
    : charts.byType.map(row => ({
      label: FORMAT_LABELS[row.key as keyof typeof FORMAT_LABELS] ?? row.name, count: row.count,
      href: questions + '?format=' + encodeURIComponent(row.key), key: row.key,
    }));
  const peak = Math.max(0, ...points.map(row => row.count));
  const max = peak < 5 ? peak : Math.ceil(peak / 5) * 5;

  return <section className="pf-box pf-distribution">
    <div className="pf-box-head">
      <h2>{activity ? 'Questions Added' : 'Questions by Type'}</h2>
      <div className="pf-switch" aria-label="Chart view" role="group">
        <button aria-pressed={!activity} onClick={() => setActivity(false)}>By type</button>
        <button aria-pressed={activity} onClick={() => setActivity(true)}>Last 14 days</button>
      </div>
    </div>
    {peak === 0 ? <div className="pf-empty">
      <CalendarDays size={27} />
      <p>{activity ? 'No questions added in the last 14 days.' : 'No questions yet.'}</p>
      <Link href="/admin/questions/new">Add a question <ArrowRight size={15} /></Link>
    </div> : <div className={'pf-plot' + (activity ? ' pf-days' : '')}>
      <Axis max={max} />
      <div className="pf-bars">
        {points.map(row => {
          const bar = <>
            <span className="pf-bar" style={{ '--length': row.count / max * 100 + '%' } as CSSProperties}>
              {row.count > 0 && <strong>{number(row.count)}</strong>}
            </span>
            <span className="pf-bar-label">{row.label}</span>
          </>;
          const label = row.label + ' · ' + row.count + (row.count === 1 ? ' question' : ' questions');
          return row.href ? <Link href={row.href} key={row.key} aria-label={label} title={label}>{bar}</Link> :
            <div key={row.key} title={label}>{bar}</div>;
        })}
      </div>
    </div>}
    {activity && <p className="pf-today">{number(today)} added today · UTC</p>}
  </section>;
}

export function DifficultyChart({ rows }: { rows: Charts['byDifficulty'] }) {
  const total = rows.reduce((sum, item) => sum + item.count, 0);
  const [focus, setFocus] = useState<string | null>(null);
  const selected = rows.find(row => row.key === focus);
  const colors: Record<string, string> = { BEGINNER: '#14b88a', INTERMEDIATE: '#ffae32', ADVANCED: '#f15b77' };
  const portions = rows.map((row, index) => {
    const start = rows.slice(0, index).reduce((sum, item) => sum + item.count, 0);
    return { ...row, start: total ? start / total * 100 : 0, size: total ? row.count / total * 100 : 0 };
  });
  return <section className="pf-box pf-difficulty">
    <div className="pf-box-head"><h2>Questions by Difficulty</h2></div>
    <div className="pf-breakdown">
      <div className="pf-ring" aria-hidden="true">
        <svg viewBox="0 0 112 112" fill="none" strokeWidth="13">
          {!total && <circle cx="56" cy="56" r="48" stroke="var(--pf-border)" />}
          {portions.map(({ key, size, start }) => {
            const gap = size === 100 ? 0 : Math.min(.85, size * .12);
            return size > 0 && <circle key={key} cx="56" cy="56" r="48" pathLength="100"
              stroke={colors[key]} strokeDasharray={size - gap + ' ' + (100 - size + gap)}
              strokeDashoffset={-start - gap / 2} opacity={!focus || focus === key ? 1 : .26} />;
          })}
        </svg>
        <div><strong>{number(selected?.count ?? total)}</strong><span>{selected?.name ?? 'Questions'}</span></div>
      </div>
      <div className="pf-legend">
        {portions.map(row => (
          <Link href={questions + '?difficulty=' + row.key} key={row.key}
            onMouseEnter={() => setFocus(row.key)} onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus(row.key)} onBlur={() => setFocus(null)}>
            <i style={{ background: colors[row.key] }} />{row.name}
            <strong>{number(row.count)}</strong><small>{Math.round(row.size)}%</small>
          </Link>
        ))}
      </div>
    </div>
  </section>;
}

export function TopCompanies({ rows }: { rows: Charts['byCompany'] }) {
  const [all, setAll] = useState(false);
  const highest = Math.max(1, ...rows.map(row => row.count));
  return <section className="pf-box pf-companies">
    <div className="pf-box-head">
      <h2>Top Companies</h2>
      {rows.length > 5 && <button className="pf-more" onClick={() => setAll(!all)} aria-expanded={all}>
        {all ? 'Show fewer' : 'Top ' + rows.length}<ArrowRight size={15} />
      </button>}
    </div>
    {rows.length ? <div className="pf-company-list">
      {(all ? rows : rows.slice(0, 5)).map(row => (
        <Link key={row.slug} className="pf-company-row" href={questions + '?company=' + encodeURIComponent(row.slug)}
          aria-label={row.name + ' · ' + row.count + ' questions'}>
          <CompanyBadge name={row.name} size="xs" logoUrl={row.logoUrl} className="h-8 w-12 rounded-md border-0 shadow-none" />
          <span>{row.name}</span>
          <div><i style={{ width: 100 * row.count / highest + '%' }} /></div>
          <strong>{number(row.count)}</strong>
        </Link>
      ))}
    </div> : <p className="pf-empty">No company-tagged questions yet.</p>}
  </section>;
}

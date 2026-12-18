import type { PracticeQuestionItem } from '@hyrkode/shared';
import { ArrowRight, Bookmark, CalendarDays, CheckCircle2, Layers } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

function CodeArt() {
  return <svg aria-hidden="true" viewBox="0 0 150 140">
    <defs>
      <linearGradient id="tile" x2="1" y2="1">
        <stop stopColor="#b7f5ff"/><stop offset=".5" stopColor="#618bff"/><stop offset="1" stopColor="#2e35b5"/>
      </linearGradient>
      <linearGradient id="edge">
        <stop stopColor="#74cfff"/><stop offset=".52" stopColor="#4850ff"/><stop offset="1" stopColor="#161cad"/>
      </linearGradient>
    </defs>
    {[36,18,0].map((y,i) => <g key={y} transform={`translate(0 ${y})`} opacity={.5 + i * .25}>
      <path d="M20 52v10q0 4 7 8l45 23q7 4 14 0l45-23q7-4 7-8V52" fill="url(#edge)" stroke="#a1d4ff"/>
      <path d="M26 46l46-23q7-4 14 0l46 23q12 6 0 12L86 82q-7 4-14 0L26 58q-12-6 0-12Z"
        stroke="#d0f4ff" strokeWidth="1.6" fill="url(#tile)"/>
    </g>)}
    <path d="M64 43 47 52l17 8m31-17 17 9-17 8M88 38 70 66" fill="none" stroke="white"
      strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
    <path fill="#bcfcff" d="m20 18 3 8 8 3-8 3-3 8-3-8-8-3 8-3zm100-12 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm7 95 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>
  </svg>;
}

function CityArt() {
  return <svg aria-hidden="true" viewBox="0 0 150 140">
    <defs>
      <pattern id="windows" width="10" height="12" patternUnits="userSpaceOnUse">
        <rect height="6" width="5" fill="#fff4d4" rx="1"/>
      </pattern>
      <linearGradient id="glass" x2="0" y2="1"><stop stopColor="#ffae47"/><stop offset="1" stopColor="#ff7542"/></linearGradient>
    </defs>
    <circle cx="89" cy="75" r="55" fill="#fff4cf"/>
    <path stroke="#e38b37" fill="none" strokeWidth="2" d="M26 36q6-2 11 4 2-7 9-7m64-12q5-2 9 3 3-6 8-6"/>
    <path fill="#fabe63" d="M0 130 150 90v50H0Z"/>
    {[[23,80,60],[91,64,86],[56,27,104],[108,91,60]].map(([x,y,h],i) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M0 0 28-8l18 7-28 9Z" fill="#fff8d8"/>
        <g transform="skewY(23)"><rect width="18" height={h} fill="#ffcc75"/></g>
        <g transform="translate(18 8) skewY(-18)">
          <rect width="28" height={h} fill={i===2 ? 'url(#glass)' : '#ed8641'}/>
          <rect x="4" y="6" width="22" height={Number(h)-15} fill="url(#windows)"/>
        </g>
      </g>)}
    <path fill="#ffba50" d="m0 140 65-25 33 10 52-15v30Z"/>
    <path fill="#ffe399" d="m25 140 48-21 9 3-41 18Zm58 0 67-22v6l-49 16Z"/>
  </svg>;
}

function SavedArt() {
  return <svg aria-hidden="true" viewBox="0 0 150 140">
    <defs>
      <linearGradient id="paper" x2=".6" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#99ffe2"/></linearGradient>
      <linearGradient id="ribbon" x2=".2" y2="1"><stop stopColor="#2ddfbf"/><stop offset="1" stopColor="#009f83"/></linearGradient>
    </defs>
    <circle cx="84" cy="73" r="54" fill="#71f1bc" opacity=".3"/>
    <g transform="rotate(22 80 75)">
      <rect x="51" y="24" width="72" height="98" rx="10" fill="#43c9a4" stroke="#a2f9d4"/>
    </g>
    <g transform="rotate(-12 76 71)">
      <rect x="36" y="22" width="75" height="100" rx="10" fill="#189e93"/>
      <rect x="32" y="18" width="75" height="100" rx="10" fill="url(#paper)" stroke="#fff" strokeWidth="2"/>
      <path d="M70 17h25v48L82 55 70 65Z" fill="url(#ribbon)"/>
      <path d="M45 41h14M45 51h8M45 79h48M45 89h48M45 99h27" stroke="#62bda9" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <path fill="#baffa3" d="m119 84 4 12 12 4-12 4-4 12-4-12-12-4 12-4zM14 28l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>
  </svg>;
}

export function PracticeHighlights({ daily, completedToday, saved, onSaved }: {
  daily?: PracticeQuestionItem | null;
  completedToday?: boolean;
  saved: boolean;
  onSaved: () => void;
}) {
  const dailySolved = daily
    ? (completedToday ?? daily.dailyChallengeCompleted ?? daily.userStatus === 'SOLVED')
    : false;
  return <section className="pr-highlights no-scrollbar" aria-label="Practice shortcuts">
    {daily ? <Link href={'/practice/' + daily.slug} className="pr-feature pr-today">
      <span>
        {dailySolved ? <CheckCircle2 aria-hidden="true" /> : <CalendarDays aria-hidden="true" />}
        {daily.isDailyChallenge ? (dailySolved ? 'Daily challenge · Solved' : 'Daily challenge') : 'Featured problem'}
      </span>
      <strong title={daily.title}>{daily.title}</strong>
      <small>{dailySolved ? 'Review' : 'Solve now'} <ArrowRight /></small>
      <CodeArt />
    </Link> : daily === null ? <Link href="/coding" className="pr-feature pr-today">
      <span><CalendarDays />Coding</span><strong>Coding Arena</strong><small>Explore <ArrowRight /></small><CodeArt />
    </Link> : <Skeleton className="h-full rounded-xl" />}
    <Link href="/companies" className="pr-feature pr-sets">
      <span><Layers />Interview prep</span>
      <strong>Company sets</strong>
      <small>Browse companies <ArrowRight /></small>
      <CityArt />
    </Link>
    <button className="pr-feature pr-saved" onClick={onSaved} aria-pressed={saved}>
      <span><Bookmark />My collection</span>
      <strong>Saved problems</strong>
      <small>{saved ? 'Show all' : 'View list'} <ArrowRight /></small>
      <SavedArt />
    </button>
  </section>;
}

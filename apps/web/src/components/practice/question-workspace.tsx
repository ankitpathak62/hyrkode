'use client';

import type { PracticeQuestionDetail } from '@hyrkode/shared';
import {
  Bookmark, BookOpen, Braces, FileText, List, Lock, Maximize, Minimize, UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BrandLogo } from '@/components/brand/brand-logo';
import { CodingWorkspace } from '@/components/coding/coding-workspace';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { QuestionMetrics } from './question-metrics';
import { WorkspaceSplitter } from './workspace-splitter';
import './question-workspace.css';

interface Props {
  question: PracticeQuestionDetail;
  problem: ReactNode;
  children: ReactNode;
  answer: ReactNode;
  solveTime: () => number | undefined;
  bookmarkPending: boolean;
  onBookmark: () => void;
}

export function QuestionWorkspace({ question, problem, answer, solveTime, bookmarkPending, onBookmark, children }: Props) {
  const { user } = useAuth();
  const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null);
  const [leftWidth, setLeftWidth] = useState(46);
  const [focus, setFocus] = useState(false);
  const [editorial, setEditorial] = useState(false);
  const [mobileAnswer, setMobileAnswer] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const [expandError, setExpandError] = useState(false);
  const root = useRef<HTMLElement>(null);
  const coding = question.format === 'CODING';
  const label = coding ? 'Code' : question.format === 'SQL_QUERY' ? 'SQL' : 'Answer';
  const bookmarkLabel = question.isBookmarked ? 'Remove bookmark' : 'Bookmark';
  const fullscreenLabel = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';

  useEffect(() => {
    setCanExpand(Boolean(document.fullscreenEnabled));
    const sync = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  async function toggleFullscreen() {
    try {
      setExpandError(false);
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.current?.requestFullscreen();
    } catch {
      setExpandError(true);
    }
  }

  return <main className="ws" ref={root} data-view={mobileAnswer ? 'answer' : 'problem'} data-focus={focus}>
    <header className="ws-bar">
      <div className="ws-left">
        <Link href="/" aria-label="Hyrkode home"><BrandLogo iconOnly size="sm" /></Link>
        <Link className="ws-list" href="/practice" title="Back to Practice Questions"><List />Problem List</Link>
      </div>
      <div className="ws-actions" ref={setToolbar} />
      <div className="ws-tools">
        <button title={bookmarkLabel} aria-label={bookmarkLabel} aria-pressed={question.isBookmarked}
          onClick={onBookmark} disabled={bookmarkPending}>
          <Bookmark fill={question.isBookmarked ? 'currentColor' : 'none'} />
        </button>
        <ThemeToggle />
        {canExpand && <button onClick={toggleFullscreen} aria-label={fullscreenLabel} title={fullscreenLabel}>
          {fullscreen ? <Minimize /> : <Maximize />}
        </button>}
        <Link className="ws-account" href={user ? '/profile' : '/login?next=' + encodeURIComponent('/practice/' + question.slug)}
          aria-label={user ? 'My profile' : 'Login'}>
          <UserRound /><span>{user?.username || 'Login'}</span>
        </Link>
      </div>
    </header>
    {expandError && <p className="ws-error" role="alert">Your browser blocked fullscreen. You can still use the workspace here.</p>}
    <div className="ws-mobile">
      <button aria-pressed={!mobileAnswer} onClick={() => setMobileAnswer(false)}><FileText />Problem</button>
      <button aria-pressed={mobileAnswer} onClick={() => setMobileAnswer(true)}><Braces />{label}</button>
    </div>
    <div className="ws-body" style={{ gridTemplateColumns: leftWidth + '% 10px minmax(0,1fr)' }}>
      <section className="ws-description ws-panel" aria-label="Problem">
        <div className="ws-strip">
          <button aria-pressed={!editorial} onClick={() => setEditorial(false)}><FileText />Description</button>
          {coding && <button aria-pressed={editorial} onClick={() => setEditorial(true)}><BookOpen />Editorial</button>}
        </div>
        <div className="ws-reading" hidden={editorial}>{problem}</div>
        {editorial && <div className="ws-reading ws-editorial">
          {question.explanation ? <><h2>Editorial</h2><p>{question.explanation}</p></>
            : <div><Lock /><h2>Editorial locked</h2><p>Submit a solution to see the explanation, if available.</p></div>}
        </div>}
        {coding && <footer><QuestionMetrics question={question} /></footer>}
      </section>
      <WorkspaceSplitter value={leftWidth} onChange={setLeftWidth} />
      <section className={coding ? 'ws-answer' : 'ws-answer ws-panel ws-form'} aria-label={label}>
        {coding ? <CodingWorkspace question={question} slug={question.slug} solveTime={solveTime}
          layout={{ toolbar, focus, toggleFocus: () => setFocus(!focus) }} /> : answer}
      </section>
    </div>
    {children}
  </main>;
}

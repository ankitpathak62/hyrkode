'use client';

import type { PracticeQuestionDetail } from '@hyrkode/shared';
import { Building2, CalendarDays, ChevronDown, CircleCheck, Tags } from 'lucide-react';
import Link from 'next/link';
import { useRef } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { Badge } from '@/components/ui/badge';
import { DIFFICULTY_LABELS } from './practice-constants';
import './coding-problem.css';

export function CodingProblem({ question: q }: { question: PracticeQuestionDetail }) {
  const topics = useRef<HTMLDetailsElement>(null);
  const companies = useRef<HTMLDetailsElement>(null);
  const show = (el: HTMLDetailsElement | null) => {
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: 'center' });
    el.querySelector('summary')?.focus({ preventScroll: true });
  };
  const [constraints, complexity] = (q.constraintsText ?? '').split(/Expected Complexity:\s*/i);
  const examples = q.sampleCases ?? [];
  const problem = examples.length ? q.statement.split(/\n\n\*\*Example:\*\*\s*\n/)[0] : q.statement;
  const topicTags = q.topics?.length ? q.topics : [{ slug: q.topicSlug, name: q.topicName }];
  const companyTags = q.companySlugs.map(slug =>
    q.companies?.find(c => c.slug === slug) ?? { slug, name: slug.split('-').join(' '), logoUrl: null },
  );
  const level = q.difficulty === 'BEGINNER' ? 'success' : q.difficulty === 'INTERMEDIATE' ? 'warning' : 'danger';
  const groups = [
    { ref: companies, items: companyTags, label: 'Company Tags', key: 'companies' },
    { ref: topics, items: topicTags, label: 'Topic Tags', key: 'topics' },
  ];
  return <article className="coding-problem">
    <h1>{q.serialNumber != null ? `${q.serialNumber}. ` : ''}{q.title}</h1>
    <div className="problem-meta">
      <Badge variant={level}>{DIFFICULTY_LABELS[q.difficulty]}</Badge>
      <button onClick={() => show(topics.current)}><Tags />Topics</button>
      {!!companyTags.length && <button onClick={() => show(companies.current)}><Building2 />Companies</button>}
      {q.isDailyChallenge && (
        <Badge variant="default">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Problem of the Day
        </Badge>
      )}
      {q.userStatus === 'SOLVED' && <Badge variant="success"><CircleCheck />Solved</Badge>}
      {q.sourceName && <span className="problem-source">{q.sourceName}</span>}
    </div>
    {q.attributionText && q.attributionText !== q.sourceName && <p className="text-xs text-[var(--muted-foreground)]">{q.attributionText}</p>}
    <div className="problem-text">
      {problem?.split('\n').filter(Boolean).map((line, i) =>
        <p key={i}>{line.split('`').map((part, k) => k % 2 ? <code key={k}>{part}</code> : part)}</p>)}
    </div>
    {q.codeSnippet && <pre>{q.codeSnippet}</pre>}
    {!!examples.length && <section>
      <h2>Examples</h2>
      {examples.map((example, i) => <div className="problem-example" key={i}>
        <h3>Example {i + 1}</h3>
        <p><b>Input</b> <code>{example.input}</code></p>
        <p><b>Output</b> <code>{example.output}</code></p>
        {example.explanation && <p><b>Explanation</b> {example.explanation}</p>}
      </div>)}
    </section>}
    {constraints?.trim() && <section>
      <h2>Constraints</h2>
      <ul>{constraints.trim().split('\n').filter(Boolean).map((line, i) =>
        <li key={i}><code>{line.replace(/^\s*[•-]\s+/, '')}</code></li>)}</ul>
    </section>}
    {complexity && <details open>
      <summary>Expected Complexities <ChevronDown /></summary>
      {complexity.split(/,\s*(?=(?:Auxiliary )?Space\b)/).map(part => <p key={part}>{part}</p>)}
    </details>}
    {groups.map(group => group.items.length > 0 && <details open ref={group.ref} key={group.key}>
      <summary>{group.label}<ChevronDown /></summary>
      <div className="problem-tags">
        {group.items.map(item => <Link key={item.slug} href={'/practice?' + group.key + '=' + encodeURIComponent(item.slug)} className="inline-flex items-center gap-2">
          {'logoUrl' in item && typeof item.logoUrl === 'string' && <CompanyBadge name={item.name} logoUrl={item.logoUrl} size="xs" />}
          {item.name}
        </Link>)}
      </div>
    </details>)}
    {(q.inputFormat || q.outputFormat) && <details>
      <summary>Input &amp; output format<ChevronDown /></summary>
      {q.inputFormat && <p>{q.inputFormat}</p>}
      {q.outputFormat && <p>{q.outputFormat}</p>}
    </details>}
  </article>;
}

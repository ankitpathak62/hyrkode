'use client';

import type { AdminQuestionListItemDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, FileText, Search, X, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api-client';

export type AdminDestination = { href: string; label: string; icon: LucideIcon };

export function AdminSearch({ pages }: { pages: AdminDestination[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  const [highlight, setHighlight] = useState(0);

  function open() {
    if (document.querySelector('dialog[open], [role="dialog"]')) return;
    setText('');
    setTerm('');
    setHighlight(0);
    dialog.current?.showModal();
    field.current?.focus();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 220);
    return () => clearTimeout(timer);
  }, [text]);

  const questions = useQuery({
    queryKey: ['admin-search', term],
    queryFn: ({ signal }) => apiFetch<{ data: AdminQuestionListItemDto[] }>(
      '/admin/questions?limit=6&q=' + encodeURIComponent(term), { signal },
    ),
    enabled: term.length >= 2 && term === text.trim(),
    retry: false,
  });

  const results = pages.filter(p => p.label.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 6);
  if (term === text.trim() && term.length >= 2 && questions.data) {
    results.push(...questions.data.data.map(q => ({
      href: '/admin/questions/' + q.id + '/edit', label: q.title, icon: FileText,
    })));
  }

  function move(index: number) {
    if (!results.length) return;
    const next = (index + results.length) % results.length;
    setHighlight(next);
    document.getElementById('admin-result-' + next)?.scrollIntoView({ block: 'nearest' });
  }

  return <>
    <button type="button" className="pf-search-trigger" onClick={open} aria-label="Search admin">
      <Search size={18} /><span>Search questions and admin pages</span><kbd>Ctrl K</kbd>
    </button>
    <dialog ref={dialog} aria-label="Search admin" className="pf-command" onClose={() => setText('')}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div>
        <div className="pf-command-input">
          <Search size={20} />
          <input ref={field} placeholder="Search questions and admin pages" maxLength={120}
            aria-label="Search questions and admin pages" autoComplete="off" value={text}
            onChange={e => { setText(e.target.value); setHighlight(0); }}
            onKeyDown={e => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                move(highlight + (e.key === 'ArrowDown' ? 1 : -1));
              } else if (e.key === 'Enter' && results[highlight]) {
                dialog.current?.close();
                router.push(results[highlight].href);
              }
            }} />
          <button type="button" className="pf-icon-btn" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={19} /></button>
        </div>
        <div className="pf-command-results">
          <p>{text ? 'Search results' : 'Quick links'}</p>
          {results.map(({ href, label, icon: Icon }, i) => <Link key={href} id={'admin-result-' + i} href={href}
            className={i === highlight ? 'is-focused' : undefined} onClick={() => dialog.current?.close()}>
            <Icon size={17} />{label}<ArrowUpRight size={15} />
          </Link>)}
          {questions.isError && <p role="alert">Question search is unavailable.</p>}
          {!results.length && !questions.isError && <p role="status">{text.trim().length < 2 ? 'Enter at least two characters.' :
            questions.isFetching || text.trim() !== term ? 'Searching…' : 'No matching pages or questions.'}</p>}
        </div>
      </div>
    </dialog>
  </>;
}

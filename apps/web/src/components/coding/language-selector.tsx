'use client';

import type { CodeLanguageConfigDto, CodeLanguageKey } from '@prepforge/shared';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const LANGUAGE_BADGES: Record<CodeLanguageKey, string> = {
  c: 'C',
  cpp: 'C++',
  java: 'JV',
  python: 'PY',
  javascript: 'JS',
  typescript: 'TS',
  csharp: 'C#',
  go: 'GO',
  php: 'PHP',
  rust: 'RS',
};

interface LanguageSelectorProps {
  languages: CodeLanguageConfigDto[];
  value: CodeLanguageKey;
  onChange: (next: CodeLanguageKey) => void;
  disabled?: boolean;
}

export function LanguageSelector({
  languages,
  value,
  onChange,
  disabled = false,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => languages.find((item) => item.key === value) ?? languages[0],
    [languages, value],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (item) =>
        item.displayName.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        item.compilerVersion.toLowerCase().includes(q),
    );
  }, [languages, search]);

  useEffect(() => {
    if (!open) return;
    setHighlightedIdx(0);
    const timer = setTimeout(() => searchInputRef.current?.focus(), 10);
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const handleSelect = (item: CodeLanguageConfigDto) => {
    if (!item.isEnabled) return;
    onChange(item.key);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select programming language"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-9 min-w-[165px] max-w-[260px] items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--primary)]/50 focus-visible:outline-2 focus-visible:outline-[var(--ring)] disabled:opacity-50"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-5 min-w-[24px] shrink-0 items-center justify-center rounded bg-blue-50 px-1 font-mono text-[10px] font-bold text-[var(--primary)] dark:bg-blue-950/60">
            {selected ? LANGUAGE_BADGES[selected.key] : 'CODE'}
          </span>
          <span className="truncate font-semibold">
            {selected?.displayName ?? value}
          </span>
          {selected ? (
            <span className="hidden truncate text-[10px] text-[var(--muted-foreground)] sm:inline">
              {selected.compilerVersion}
            </span>
          ) : null}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Programming languages"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              setOpen(false);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setHighlightedIdx((prev) =>
                filtered.length ? (prev + 1) % filtered.length : 0,
              );
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setHighlightedIdx((prev) =>
                filtered.length
                  ? (prev - 1 + filtered.length) % filtered.length
                  : 0,
              );
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const target = filtered[highlightedIdx];
              if (target) handleSelect(target);
            }
          }}
          className="absolute right-0 z-50 mt-1.5 w-72 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-xl sm:w-80"
        >
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setHighlightedIdx(0);
              }}
              placeholder="Search 10 languages..."
              aria-label="Search programming languages"
              className="h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-8 pr-2.5 text-xs outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="max-h-72 space-y-0.5 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-[var(--muted-foreground)]">
                No matching language found.
              </p>
            ) : (
              filtered.map((item, idx) => {
                const isSelected = item.key === value;
                const isHighlighted = idx === highlightedIdx;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={!item.isEnabled}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition',
                      isSelected
                        ? 'bg-[var(--secondary)] text-[var(--primary)]'
                        : isHighlighted
                          ? 'bg-[var(--muted)]'
                          : 'hover:bg-[var(--muted)]',
                      !item.isEnabled && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex h-6 w-7 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--background)] font-mono text-[10px] font-bold">
                        {LANGUAGE_BADGES[item.key]}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-semibold">
                          {item.displayName}
                        </div>
                        <div className="truncate text-[10px] text-[var(--muted-foreground)]">
                          {item.compilerVersion}
                        </div>
                      </div>
                    </div>
                    {isSelected ? (
                      <Check
                        className="h-4 w-4 shrink-0 text-[var(--primary)]"
                        aria-hidden="true"
                      />
                    ) : !item.isEnabled ? (
                      <span className="text-[10px] font-medium text-[var(--danger)]">
                        Offline
                      </span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

'use client';

import type { GlobalSearchResponse, GlobalSearchResultItem } from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  Building2,
  ClipboardCheck,
  Code2,
  FileQuestion,
  Hash,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const TYPE_ICONS: Record<GlobalSearchResultItem['type'], typeof Search> = {
  question: FileQuestion,
  coding: Code2,
  company: Building2,
  topic: Hash,
  mock_test: ClipboardCheck,
};

export function GlobalSearchBar({ className, compact, onSelect }: {
  className?: string;
  compact?: boolean;
  onSelect?: () => void;
}) {
  const listId = useId();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [value, setValue] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(value.trim());
      setActiveIndex(-1);
    }, 220);
    return () => clearTimeout(t);
  }, [value]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        if (!inputRef.current?.getClientRects().length) return;
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const searchQuery = useQuery({
    queryKey: ['global-search', debounced],
    queryFn: () =>
      apiFetch<{ data: GlobalSearchResponse }>(
        `/search?q=${encodeURIComponent(debounced)}`,
      ),
    enabled: debounced.length >= 1,
  });

  const results = searchQuery.data?.data.results ?? [];

  const handleSelect = (item: GlobalSearchResultItem) => {
    setOpen(false);
    setValue('');
    onSelect?.();
    router.push(item.href);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && event.key !== 'Escape') {
      setOpen(true);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : -1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length ? (prev <= 0 ? results.length - 1 : prev - 1) : -1,
      );
    } else if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      event.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (event.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className={cn('relative min-w-0', compact && 'max-md:static', className)}>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted-foreground)]"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={compact ? 'Search' : 'Search questions, companies, topics...'}
          aria-label="Search questions, companies, topics, coding problems, and mock tests"
          aria-expanded={open && debounced.length >= 1}
          aria-controls={listId}
          role="combobox"
          autoComplete="off"
          className="h-10 w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] pl-9 pr-8 placeholder-shown:pr-2 sm:placeholder-shown:pr-14 text-xs [&::-webkit-search-cancel-button]:hidden text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--border-hover)] focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20"
        />

        {value ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setValue('');
              setDebounced('');
              inputRef.current?.focus();
            }}
            className="absolute right-0 inline-flex h-9 w-9 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2 hidden rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline-block">
            Ctrl+K
          </kbd>
        )}
      </div>

      {open && debounced.length >= 1 ? (
        <div
          id={listId}
          role="listbox"
          className={cn(
            'absolute inset-x-0 top-11 z-50 max-h-[min(46dvh,20rem)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-lg',
            compact && 'max-md:inset-x-3 max-md:top-full',
          )}
        >
          {searchQuery.isLoading ? (
            <p className="px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
              Searching…
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
              No results found for &ldquo;{debounced}&rdquo;.
            </p>
          ) : (
            results.map((item, idx) => {
              const Icon = TYPE_ICONS[item.type] ?? Search;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  onClick={() => handleSelect(item)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors duration-150 cursor-pointer',
                    idx === activeIndex
                      ? 'bg-[var(--surface-elevated)] text-[var(--primary)]'
                      : 'hover:bg-[var(--surface-hover)]',
                  )}
                >
                  {item.type === 'company' ? (
                    <CompanyBadge
                      name={item.title}
                      brandColor={item.brandColor}
                      logoUrl={item.logoUrl}
                      size="xs"
                    />
                  ) : (
                    <Icon className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.title}</p>
                    <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}

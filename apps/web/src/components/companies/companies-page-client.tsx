'use client';

import {
  DifficultyLevel,
  type CompanyCardItem,
  type CompanyFilterMetadataResponse,
  type CompanySearchSuggestion,
  type CompanySort,
} from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Layers,
  MessageSquare,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DIFFICULTY_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { CompanyBadge } from './company-badge';

interface CategoryCount {
  slug: string;
  label: string;
  count: number;
}

interface CompaniesListResponse {
  data: CompanyCardItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    totalDirectoryCount?: number;
  };
}

const DIFFICULTY_BADGE_VARIANT = {
  BEGINNER: 'success',
  INTERMEDIATE: 'warning',
  ADVANCED: 'danger',
} as const;

const PAGE_LIMIT = 24;

function MultiFilterDropdown({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: Array<{ value: string; label: string; count: number }>;
  selected: string[];
  onToggle: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition cursor-pointer whitespace-nowrap',
          selected.length > 0
            ? 'border-[var(--primary)] bg-[var(--secondary)] text-[var(--primary)]'
            : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]',
        )}
      >
        <span>{label}</span>
        {selected.length > 0 ? (
          <span className="rounded-full bg-[var(--primary)] px-1.5 py-0.5 text-[10px] font-bold text-white">
            {selected.length}
          </span>
        ) : null}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
      </button>

      {open ? (
        <div className="absolute left-0 top-11 z-40 max-h-72 w-72 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-lg">
          {options.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[var(--muted-foreground)]">
              Loading options…
            </p>
          ) : (
            options.map((opt) => {
              const checked = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onToggle(opt.value)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer',
                    checked
                      ? 'bg-[var(--secondary)] font-semibold text-[var(--primary)]'
                      : 'hover:bg-[var(--muted)]',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                        checked
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : 'border-[var(--border)] bg-[var(--background)]',
                      )}
                    >
                      {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                    </span>
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-[var(--muted-foreground)]">
                    {opt.count}
                  </span>
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}

export function CompaniesPageClient() {
  const router = useRouter();
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const [category, setCategory] = useState('all');
  const [companyTypes, setCompanyTypes] = useState<string[]>([]);
  const [businessModels, setBusinessModels] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [hiringTypes, setHiringTypes] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [activeSuggestIdx, setActiveSuggestIdx] = useState(-1);

  const [sort, setSort] = useState<CompanySort>('popular');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAGE_LIMIT);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
      setActiveSuggestIdx(-1);
    }, 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const categoriesQuery = useQuery({
    queryKey: ['company-categories'],
    queryFn: () => apiFetch<{ data: CategoryCount[] }>('/companies/categories'),
  });

  const filtersQuery = useQuery({
    queryKey: ['company-filters-meta'],
    queryFn: () => apiFetch<{ data: CompanyFilterMetadataResponse }>('/companies/filters'),
  });

  const suggestionsQuery = useQuery({
    queryKey: ['company-search-suggestions', debouncedSearch],
    queryFn: () =>
      apiFetch<{ data: CompanySearchSuggestion[] }>(
        `/companies/search?q=${encodeURIComponent(debouncedSearch)}&limit=8`,
      ),
    enabled: debouncedSearch.length >= 1,
  });

  const params = new URLSearchParams();
  params.set('category', category);
  if (debouncedSearch) params.set('q', debouncedSearch);
  if (companyTypes.length) params.set('companyType', companyTypes.join(','));
  if (businessModels.length) params.set('businessModel', businessModels.join(','));
  if (industries.length) params.set('industry', industries.join(','));
  if (hiringTypes.length) params.set('hiringType', hiringTypes.join(','));
  if (selectedDifficulties.length) params.set('difficulty', selectedDifficulties.join(','));
  params.set('sort', sort);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const companiesQuery = useQuery({
    queryKey: ['companies-list', params.toString()],
    queryFn: () => apiFetch<CompaniesListResponse>(`/companies?${params.toString()}`),
  });

  const categories = Array.isArray(categoriesQuery.data?.data)
    ? categoriesQuery.data.data
    : [];
  const filterMeta = filtersQuery.data?.data;
  const companies = Array.isArray(companiesQuery.data?.data)
    ? companiesQuery.data.data
    : [];
  const meta = companiesQuery.data?.meta;
  const suggestions = Array.isArray(suggestionsQuery.data?.data)
    ? suggestionsQuery.data.data
    : [];

  const totalDirectoryCount =
    filterMeta?.totalCompanies ??
    meta?.totalDirectoryCount ??
    categories.find((c) => c.slug === 'all')?.count ??
    meta?.total ??
    companies.length;

  const matchingCount = meta?.total ?? companies.length;
  const categoriesCount =
    filterMeta?.categoriesCount ??
    Math.max(0, categories.filter((c) => c.slug !== 'all' && c.count > 0).length);

  const toggleFromList = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
    setPage(1);
    setLimit(PAGE_LIMIT);
  };

  const clearAllFilters = () => {
    setCategory('all');
    setCompanyTypes([]);
    setBusinessModels([]);
    setIndustries([]);
    setHiringTypes([]);
    setSelectedDifficulties([]);
    setSearchInput('');
    setDebouncedSearch('');
    setSort('popular');
    setPage(1);
    setLimit(PAGE_LIMIT);
    setSuggestOpen(false);
  };

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (category !== 'all') {
    activeChips.push({
      key: `cat-${category}`,
      label: `Category: ${category}`,
      onRemove: () => {
        setCategory('all');
        setPage(1);
      },
    });
  }
  if (debouncedSearch) {
    activeChips.push({
      key: 'search-q',
      label: `Search: "${debouncedSearch}"`,
      onRemove: () => {
        setSearchInput('');
        setDebouncedSearch('');
        setPage(1);
      },
    });
  }
  for (const val of companyTypes) {
    activeChips.push({
      key: `ct-${val}`,
      label: `Type: ${val}`,
      onRemove: () => toggleFromList(setCompanyTypes, val),
    });
  }
  for (const val of businessModels) {
    activeChips.push({
      key: `bm-${val}`,
      label: `Model: ${val}`,
      onRemove: () => toggleFromList(setBusinessModels, val),
    });
  }
  for (const val of industries) {
    activeChips.push({
      key: `ind-${val}`,
      label: `Industry: ${val}`,
      onRemove: () => toggleFromList(setIndustries, val),
    });
  }
  for (const val of hiringTypes) {
    activeChips.push({
      key: `hire-${val}`,
      label: `Hiring: ${val}`,
      onRemove: () => toggleFromList(setHiringTypes, val),
    });
  }
  for (const val of selectedDifficulties) {
    activeChips.push({
      key: `diff-${val}`,
      label: `Difficulty: ${DIFFICULTY_LABELS[val as DifficultyLevel] ?? val}`,
      onRemove: () => toggleFromList(setSelectedDifficulties, val),
    });
  }

  const hasActiveFilters = activeChips.length > 0;
  const mobileActiveCount =
    companyTypes.length +
    businessModels.length +
    industries.length +
    hiringTypes.length +
    selectedDifficulties.length +
    (category !== 'all' ? 1 : 0);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestOpen && e.key !== 'Escape') {
      setSuggestOpen(true);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestIdx((prev) =>
        suggestions.length ? (prev + 1) % suggestions.length : -1,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestIdx((prev) =>
        suggestions.length ? (prev <= 0 ? suggestions.length - 1 : prev - 1) : -1,
      );
    } else if (e.key === 'Enter' && activeSuggestIdx >= 0 && suggestions[activeSuggestIdx]) {
      e.preventDefault();
      const chosen = suggestions[activeSuggestIdx];
      setSuggestOpen(false);
      router.push(`/companies/${chosen.slug}`);
    } else if (e.key === 'Escape') {
      setSuggestOpen(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header + Directory Summary Metrics */}
      <section className="space-y-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Company Preparation
            </h1>
            <p className="max-w-3xl text-sm text-[var(--muted-foreground)]">
              Explore top companies and prepare for their placement processes with
              company-specific questions, mock tests and interview resources.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-center shadow-2xs">
              <p className="inline-flex items-center justify-center gap-1 text-[11px] font-medium text-[var(--muted-foreground)]">
                <Building2 className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>Total Companies</span>
              </p>
              <p className="mt-0.5 text-lg font-bold">{totalDirectoryCount}</p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-center shadow-2xs">
              <p className="text-[11px] font-medium text-[var(--muted-foreground)]">
                Matching Companies
              </p>
              <p className="mt-0.5 text-lg font-bold text-[var(--primary)]">
                {matchingCount}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-center shadow-2xs">
              <p className="inline-flex items-center justify-center gap-1 text-[11px] font-medium text-[var(--muted-foreground)]">
                <Layers className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Categories</span>
              </p>
              <p className="mt-0.5 text-lg font-bold">{categoriesCount}</p>
            </div>
          </div>
        </div>

        {/* Search Input with Live Autocomplete Suggestions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div ref={searchBoxRef} className="relative flex-1 sm:max-w-xl">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onFocus={() => {
                if (debouncedSearch.length >= 1) setSuggestOpen(true);
              }}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSuggestOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search companies by name, industry or category..."
              aria-label="Search companies by name, industry or category"
              aria-expanded={suggestOpen && debouncedSearch.length >= 1}
              role="combobox"
              aria-controls="company-search-suggestions"
              className="pl-9 pr-9"
            />
            {searchInput ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                  setSuggestOpen(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}

            {suggestOpen && debouncedSearch.length >= 1 ? (
              <div
                id="company-search-suggestions"
                role="listbox"
                className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-lg"
              >
                {suggestionsQuery.isLoading ? (
                  <p className="px-3 py-3 text-center text-xs text-[var(--muted-foreground)]">
                    Searching all {totalDirectoryCount} companies…
                  </p>
                ) : suggestions.length === 0 ? (
                  <p className="px-3 py-3 text-center text-xs text-[var(--muted-foreground)]">
                    No matching companies for &ldquo;{debouncedSearch}&rdquo;.
                  </p>
                ) : (
                  suggestions.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={idx === activeSuggestIdx}
                      onClick={() => {
                        setSuggestOpen(false);
                        router.push(`/companies/${item.slug}`);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer',
                        idx === activeSuggestIdx
                          ? 'bg-[var(--secondary)] text-[var(--primary)]'
                          : 'hover:bg-[var(--muted)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CompanyBadge
                          name={item.name}
                          brandColor={item.brandColor}
                          logoUrl={item.logoUrl}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{item.name}</p>
                          <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                            {item.industry} · {item.companyType}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-medium text-[var(--muted-foreground)]">
                        {item.questionsCount > 0 ? `${item.questionsCount} Qs` : 'View →'}
                      </span>
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFilterOpen(true)}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>
                Filters{mobileActiveCount ? ` (${mobileActiveCount})` : ''}
              </span>
            </Button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="company-sort"
                className="text-xs font-medium text-[var(--muted-foreground)]"
              >
                Sort:
              </label>
              <select
                id="company-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as CompanySort);
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-medium text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
              >
                <option value="popular">Most Popular</option>
                <option value="az">A to Z</option>
                <option value="za">Z to A</option>
                <option value="most_questions">Most Questions</option>
                <option value="recent">Recently Added</option>
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Multi-Select Smart Filter Toolbar */}
        <div
          aria-label="Desktop Company Filters"
          className="hidden flex-wrap items-center gap-2 lg:flex"
        >
          <select
            aria-label="Category filter"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
              setLimit(PAGE_LIMIT);
            }}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium text-[var(--foreground)]"
          >
            <option value="all">Category: All Companies</option>
            {categories
              .filter((c) => c.slug !== 'all')
              .map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.label} ({cat.count})
                </option>
              ))}
          </select>

          <MultiFilterDropdown
            label="Company Type"
            options={filterMeta?.companyTypes ?? []}
            selected={companyTypes}
            onToggle={(v) => toggleFromList(setCompanyTypes, v)}
          />

          <MultiFilterDropdown
            label="Business Model"
            options={filterMeta?.businessModels ?? []}
            selected={businessModels}
            onToggle={(v) => toggleFromList(setBusinessModels, v)}
          />

          <MultiFilterDropdown
            label="Industry"
            options={filterMeta?.industries ?? []}
            selected={industries}
            onToggle={(v) => toggleFromList(setIndustries, v)}
          />

          <MultiFilterDropdown
            label="Hiring & Prep"
            options={filterMeta?.hiringTypes ?? []}
            selected={hiringTypes}
            onToggle={(v) => toggleFromList(setHiringTypes, v)}
          />

          <MultiFilterDropdown
            label="Difficulty"
            options={[
              { value: DifficultyLevel.BEGINNER, label: 'Easy', count: 0 },
              { value: DifficultyLevel.INTERMEDIATE, label: 'Medium', count: 0 },
              { value: DifficultyLevel.ADVANCED, label: 'Hard', count: 0 },
            ]}
            selected={selectedDifficulties}
            onToggle={(v) => toggleFromList(setSelectedDifficulties, v)}
          />

          {hasActiveFilters ? (
            <Button size="sm" variant="ghost" onClick={clearAllFilters}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </Button>
          ) : null}
        </div>

        {/* Removable Active Filter Chips */}
        {activeChips.length > 0 ? (
          <div
            aria-label="Active Filters"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--primary)]/30 bg-[var(--secondary)] px-3 py-1 text-xs font-medium text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="shrink-0 text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
            >
              Clear All
            </button>
          </div>
        ) : null}
      </section>

      {/* Primary Category Tabs Strip */}
      <section aria-label="Company Categories">
        <div
          role="tablist"
          aria-label="Company categories"
          className="flex gap-2 overflow-x-auto pb-2"
        >
          {categoriesQuery.isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-36 shrink-0 rounded-xl" />
              ))
            : categories.map((cat) => {
                const active = category === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategory(cat.slug);
                      setPage(1);
                      setLimit(PAGE_LIMIT);
                    }}
                    className={cn(
                      'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]',
                    )}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px]',
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
                      )}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
        </div>
      </section>

      {/* Company Listing Grid */}
      {companiesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full rounded-xl" />
          ))}
        </div>
      ) : companiesQuery.isError ? (
        <Card className="p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[var(--danger)]" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold">Unable to load companies</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void companiesQuery.refetch()}
            className="mt-4"
          >
            Retry
          </Button>
        </Card>
      ) : companies.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold">No companies matched your filters or search query</p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Try removing one of the active filter groups or resetting filters.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={clearAllFilters}
            className="mt-4"
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {companies.map((company) => (
              <Card
                key={company.id}
                className="flex flex-col justify-between transition hover:border-[var(--primary)] hover:shadow-md"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <CompanyBadge
                        name={company.name}
                        brandColor={company.brandColor}
                        logoUrl={company.logoUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <CardTitle className="text-base [overflow-wrap:anywhere]">
                          {company.name}
                        </CardTitle>
                        <p className="truncate text-xs text-[var(--muted-foreground)]">
                          {company.industry}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {company.companyType ? (
                      <Badge variant="outline" className="text-[10px]">
                        {company.companyType}
                      </Badge>
                    ) : null}
                    <Badge
                      variant={DIFFICULTY_BADGE_VARIANT[company.difficulty]}
                      className="text-[10px]"
                    >
                      {DIFFICULTY_LABELS[company.difficulty]}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3.5">
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {company.tagline ?? `${company.category} · ${company.industry}`}
                  </p>

                  {company.questionsCount > 0 || company.mockTestsCount > 0 || company.experiencesCount > 0 ? (
                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)]/70 p-2 text-center text-xs">
                      <div>
                        <div className="flex items-center justify-center gap-1 font-bold">
                          <BookOpen className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                          <span>{company.questionsCount}</span>
                        </div>
                        <span className="text-[10px] text-[var(--muted-foreground)]">
                          Questions
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 font-bold">
                          <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>{company.mockTestsCount}</span>
                        </div>
                        <span className="text-[10px] text-[var(--muted-foreground)]">
                          Mock Tests
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 font-bold">
                          <MessageSquare className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          <span>{company.experiencesCount}</span>
                        </div>
                        <span className="text-[10px] text-[var(--muted-foreground)]">
                          Stories
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--background)]/40 px-3 py-2 text-[11px] text-[var(--muted-foreground)]">
                      {company.category} · Practice sets coming soon
                    </div>
                  )}

                  {company.questionsCount > 0 ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--muted-foreground)]">
                          Preparation Progress
                        </span>
                        <span className="font-semibold">{company.progressPercent}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                        <div
                          className="h-full rounded-full bg-[var(--primary)] transition-all"
                          style={{ width: `${company.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  ) : null}

                  <Link href={`/companies/${company.slug}`} className="block">
                    <Button variant="outline" className="w-full justify-between">
                      <span>View Preparation</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination & Load More Controls */}
          {meta && meta.total > 0 ? (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-5 sm:flex-row">
              <p className="text-xs text-[var(--muted-foreground)]">
                Showing page <span className="font-semibold text-[var(--foreground)]">{meta.page}</span> of{' '}
                <span className="font-semibold text-[var(--foreground)]">{meta.totalPages}</span> ({meta.total}{' '}
                matching companies)
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={meta.page <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </Button>

                {companies.length < meta.total && meta.page === 1 ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLimit((prev) => Math.min(meta.total, prev + PAGE_LIMIT))}
                  >
                    Load More ({meta.total - companies.length} left)
                  </Button>
                ) : null}

                <Button
                  size="sm"
                  variant="outline"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(meta.totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* Mobile Bottom Sheet / Modal Filter Drawer */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Companies"
        description="Combine company types, business models, industries, and hiring tracks."
      >
        <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
          <div className="space-y-1.5">
            <label htmlFor="mob-cat" className="text-xs font-semibold">
              Category
            </label>
            <select
              id="mob-cat"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
            >
              <option value="all">All Companies</option>
              {categories
                .filter((c) => c.slug !== 'all')
                .map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.label} ({cat.count})
                  </option>
                ))}
            </select>
          </div>

          {[
            {
              title: 'Company Type',
              options: filterMeta?.companyTypes ?? [],
              selected: companyTypes,
              setter: setCompanyTypes,
            },
            {
              title: 'Business Model',
              options: filterMeta?.businessModels ?? [],
              selected: businessModels,
              setter: setBusinessModels,
            },
            {
              title: 'Industry',
              options: filterMeta?.industries ?? [],
              selected: industries,
              setter: setIndustries,
            },
            {
              title: 'Hiring & Preparation Focus',
              options: filterMeta?.hiringTypes ?? [],
              selected: hiringTypes,
              setter: setHiringTypes,
            },
          ].map((group) => (
            <div key={group.title} className="space-y-2">
              <p className="text-xs font-semibold">{group.title}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.options.map((opt) => {
                  const active = group.selected.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleFromList(group.setter, opt.value)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer',
                        active
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : 'border-[var(--border)] bg-[var(--background)]',
                      )}
                    >
                      {opt.label} ({opt.count})
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                clearAllFilters();
                setMobileFilterOpen(false);
              }}
              className="flex-1"
            >
              Clear All
            </Button>
            <Button onClick={() => setMobileFilterOpen(false)} className="flex-1">
              Show {matchingCount} Companies
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

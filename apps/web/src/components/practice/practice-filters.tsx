'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { SlidersHorizontal } from 'lucide-react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  COMPANY_FILTER_OPTIONS,
  DIFFICULTY_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  STATUS_FILTER_OPTIONS,
  TOPIC_FILTER_OPTIONS,
  type PracticeFilterState,
} from './practice-constants';

export type PracticeFacet = { name: string; slug: string; count: number; logoUrl?: string | null };

export function usePracticeFilters() {
  return useQuery({
    queryKey: ['practice-filters'],
    queryFn: () => apiFetch<{ data: { topics: PracticeFacet[]; companies: PracticeFacet[] } }>('/practice/filters'),
    staleTime: 60000,
  });
}

function FilterGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: ReadonlyArray<{ value?: string; slug?: string; label: string; logoUrl?: string | null }>;
  selected: string[];
  onToggle: (val: string) => void;
}) {
  const [search, setSearch] = useState('');
  const visible = options.filter(opt => opt.label.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <fieldset className="space-y-2 border-b border-[var(--border)] pb-4 last:border-b-0 last:pb-0">
      <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        {title}
      </legend>
      {options.length > 12 && <input type="search" aria-label={'Search ' + title} value={search}
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-2 text-xs"
        onChange={e => setSearch(e.target.value)} placeholder={'Search ' + title.toLowerCase()} />}
      <div className="max-h-52 space-y-1.5 overflow-y-auto pt-1">
        {!visible.length && <p className="text-xs">No matches</p>}
        {visible.map((opt) => {
          const val = opt.value ?? opt.slug ?? '';
          const checked = selected.includes(val);
          return (
            <label
              key={val}
              className="flex max-sm:min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm text-[var(--foreground)] transition hover:bg-[var(--muted)]"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(val)}
                className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
              />
              {opt.logoUrl && <CompanyBadge name={opt.label} logoUrl={opt.logoUrl} size="xs" />}
              <span className="text-xs font-medium">{opt.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function PracticeFiltersPanel({
  draft,
  onChangeDraft,
  onApply,
  onClear,
  inDrawer = false,
}: {
  draft: PracticeFilterState;
  onChangeDraft: (next: PracticeFilterState) => void;
  onApply: () => void;
  onClear: () => void;
  inDrawer?: boolean;
}) {
  const filters = usePracticeFilters();
  const toOption = ({ name, slug, count, logoUrl }: PracticeFacet) => ({ logoUrl, label: name + ' (' + count + ')', slug });
  const toggleItem = (key: keyof PracticeFilterState, val: string) => {
    const current = draft[key];
    const next = current.includes(val)
      ? current.filter((v) => v !== val)
      : [...current, val];
    onChangeDraft({ ...draft, [key]: next });
  };

  const activeCount =
    draft.difficulty.length +
    draft.topics.length +
    draft.types.length +
    draft.companies.length +
    draft.status.length;

  const content = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm font-bold">
            Filters {activeCount > 0 ? `(${activeCount})` : ''}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
        >
          Clear All
        </button>
      </div>

      <div className="max-h-[min(56dvh,calc(100dvh-230px))] space-y-4 overflow-y-auto pr-1">
        <FilterGroup
          title="Difficulty"
          options={DIFFICULTY_OPTIONS}
          selected={draft.difficulty}
          onToggle={(v) => toggleItem('difficulty', v)}
        />
        <FilterGroup
          title="Topics"
          options={filters.data?.data?.topics?.map(toOption) ?? TOPIC_FILTER_OPTIONS}
          selected={draft.topics}
          onToggle={(v) => toggleItem('topics', v)}
        />
        <FilterGroup
          title="Question Type"
          options={QUESTION_TYPE_OPTIONS}
          selected={draft.types}
          onToggle={(v) => toggleItem('types', v)}
        />
        <FilterGroup
          title="Company"
          options={filters.data?.data?.companies?.map(toOption) ?? COMPANY_FILTER_OPTIONS}
          selected={draft.companies}
          onToggle={(v) => toggleItem('companies', v)}
        />
        <FilterGroup
          title="Status"
          options={STATUS_FILTER_OPTIONS}
          selected={draft.status}
          onToggle={(v) => toggleItem('status', v)}
        />
      </div>

      <div className="flex gap-2 border-t border-[var(--border)] pt-3">
        <Button variant="outline" size="sm" onClick={onClear} className="flex-1">
          Clear All
        </Button>
        <Button size="sm" onClick={onApply} className="flex-1">
          Apply Filters
        </Button>
      </div>
    </div>
  );

  if (inDrawer) return content;

  return <Card className="p-4">{content}</Card>;
}

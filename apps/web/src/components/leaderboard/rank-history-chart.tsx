'use client';

import type {
  LeaderboardHistoryPointDto,
  LeaderboardHistoryRange,
} from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

export function RankHistoryChart() {
  const [range, setRange] = useState<LeaderboardHistoryRange>('30d');
  const [metric, setMetric] = useState<'xp' | 'rank' | 'solvedCount'>('xp');

  const query = useQuery({
    queryKey: ['leaderboard-history', range],
    queryFn: () =>
      apiFetch<{ data: LeaderboardHistoryPointDto[] }>(
        `/leaderboard/history?range=${range}`,
      ),
  });

  const points = query.data?.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base">Rank History &amp; Performance</CardTitle>
          <p className="text-xs text-[var(--muted-foreground)]">
            Verified XP, solved problems, and rank snapshots over time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-[var(--border)] p-0.5 text-xs">
            {(
              [
                { key: 'xp', label: 'XP' },
                { key: 'solvedCount', label: 'Solved' },
                { key: 'rank', label: 'Rank' },
              ] as const
            ).map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetric(m.key)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium cursor-pointer',
                  metric === m.key
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--muted-foreground)]',
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-[var(--border)] p-0.5 text-xs">
            {(
              [
                { key: '7d', label: '7 Days' },
                { key: '30d', label: '30 Days' },
                { key: '90d', label: '90 Days' },
              ] as const
            ).map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium cursor-pointer',
                  range === r.key
                    ? 'bg-[var(--secondary)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--muted-foreground)]',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {query.isLoading ? (
          <Skeleton className="h-56 w-full rounded-xl" />
        ) : points.length === 0 ? (
          <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)]">
            Solve a practice question or complete a mock test to record your daily rank history.
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="periodKey" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  reversed={metric === 'rank'}
                  allowDecimals={false}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="#2563EB"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

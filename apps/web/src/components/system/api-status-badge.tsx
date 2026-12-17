'use client';

import type { HealthCheckResponse } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { apiFetch } from '@/lib/api-client';

export function ApiStatusBadge() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['api-health'],
    queryFn: () => apiFetch<HealthCheckResponse>('/health'),
    refetchInterval: 30_000,
  });

  if (isLoading) {
    return (
      <Badge variant="outline">
        <Activity className="h-3 w-3 animate-pulse" aria-hidden="true" />
        <span>Checking backend…</span>
      </Badge>
    );
  }

  if (isError || !data) {
    return (
      <Badge variant="danger">
        <Activity className="h-3 w-3" aria-hidden="true" />
        <span>API unreachable</span>
      </Badge>
    );
  }

  const isHealthy =
    data.status === 'ok' &&
    data.dependencies.postgres === 'up' &&
    data.dependencies.redis === 'up';

  return (
    <Badge variant={isHealthy ? 'success' : 'warning'}>
      <Activity className="h-3 w-3" aria-hidden="true" />
      <span>
        API {data.status.toUpperCase()} · PG {data.dependencies.postgres} · Redis{' '}
        {data.dependencies.redis}
      </span>
    </Badge>
  );
}

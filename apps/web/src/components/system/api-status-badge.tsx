'use client';

import type { HealthCheckResponse } from '@hyrkode/shared';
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
        <span>Checking status…</span>
      </Badge>
    );
  }

  if (isError || !data) {
    return (
      <Badge
        variant="danger"
        title="Backend service is not currently reachable"
      >
        <Activity className="h-3 w-3" aria-hidden="true" />
        <span>Service offline</span>
      </Badge>
    );
  }

  const isHealthy =
    data.status === 'ok' &&
    data.dependencies.postgres === 'up' &&
    data.dependencies.redis === 'up';

  const devDetails =
    process.env.NODE_ENV === 'development'
      ? `API ${data.status} · DB ${data.dependencies.postgres} · Cache ${data.dependencies.redis}`
      : undefined;

  return (
    <Badge
      variant={isHealthy ? 'success' : 'warning'}
      title={devDetails}
    >
      <Activity className="h-3 w-3" aria-hidden="true" />
      <span>{isHealthy ? 'Platform live' : 'Partial availability'}</span>
    </Badge>
  );
}

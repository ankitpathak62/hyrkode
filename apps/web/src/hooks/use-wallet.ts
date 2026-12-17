'use client';

import type { UserWalletSummaryDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { apiFetch } from '@/lib/api-client';

export function useWallet() {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ['wallet-summary'],
    queryFn: () => apiFetch<{ data: UserWalletSummaryDto }>('/wallet'),
    enabled: isAuthenticated,
    staleTime: 15_000,
  });

  return {
    wallet: isAuthenticated ? (query.data?.data ?? null) : null,
    isLoading: isAuthenticated && query.isLoading,
    refetch: query.refetch,
  };
}

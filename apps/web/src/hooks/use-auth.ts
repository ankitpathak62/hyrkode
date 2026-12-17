'use client';

import type { AuthUserDto } from '@prepforge/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api-client';

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const meQuery = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => apiFetch<{ data: AuthUserDto }>('/auth/me'),
    retry: false,
    staleTime: 60_000,
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiFetch<{ data: { loggedOut: boolean } }>('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      queryClient.setQueryData(['auth-me'], null);
      void queryClient.invalidateQueries({ queryKey: ['auth-me'] });
      router.push('/');
    },
  });

  const candidate = meQuery.data?.data;
  const user = candidate && typeof candidate.id === 'string' ? candidate : null;

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading: meQuery.isLoading,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}

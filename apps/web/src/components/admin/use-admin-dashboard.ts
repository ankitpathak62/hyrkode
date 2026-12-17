import type { AdminDashboardDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

export function useAdminDashboard(refresh = false) {
  return useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async ({ signal }) => {
      const response = await apiFetch<{ data: AdminDashboardDto }>('/admin/dashboard', { signal });
      if (!response.data?.stats || !response.data.charts || !response.data.recentQuestions) {
        throw new Error('Incomplete dashboard response');
      }
      return response;
    },
    retry: false,
    refetchInterval: refresh ? 60_000 : false,
  });
}

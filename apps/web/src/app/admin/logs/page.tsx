'use client';

import { useQuery } from '@tanstack/react-query';
import { History } from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

interface AuditLogItem {
  id: string;
  actorLabel: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { username: string; email: string } | null;
}

export default function AdminAuditLogsPage() {
  const logsQuery = useQuery({
    queryKey: ['admin-logs'],
    queryFn: () => apiFetch<{ data: AuditLogItem[] }>('/admin/logs?limit=80'),
  });

  const logs = logsQuery.data?.data ?? [];

  return (
    <AdminShell
      title="Admin Activity Logs"
      subtitle="Immutable audit trail of question, topic, company, wallet, and leaderboard changes"
    >
      {logsQuery.isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : logs.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          No administrative activity recorded yet.
        </Card>
      ) : (
        <div className="space-y-2.5">
          {logs.map((log) => (
            <Card key={log.id} className="flex flex-col justify-between gap-2 p-3.5 text-xs sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <History className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span className="font-bold">{log.action}</span>
                  <Badge variant="outline">{log.entityType}</Badge>
                  <span className="text-[var(--muted-foreground)]">
                    by {log.actor?.username ?? log.actorLabel}
                  </span>
                </div>
                {log.metadata ? (
                  <p className="font-mono text-[11px] text-[var(--muted-foreground)]">
                    {JSON.stringify(log.metadata)}
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 text-[11px] text-[var(--muted-foreground)]">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </Card>
          ))}
        </div>
      )}
    </AdminShell>
  );
}

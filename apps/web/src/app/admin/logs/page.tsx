'use client';

import { AdminOverview, AdminFilter, AdminMessage } from '@/components/admin/admin-overview';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { History } from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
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

  const [search, setSearch] = useState('');
  const logs = logsQuery.data?.data ?? [];
  const matches = logs.filter(log => [log.action.replaceAll('_', ' '), log.entityId, log.action, log.entityType,
    log.actor?.username ?? log.actorLabel].join(' ').toLowerCase().includes(search.trim().toLowerCase()));

  return <AdminShell title="Activity Logs" subtitle="Review the latest 80 admin actions and inspect details for each change."
    actions={<button className="pf-action" disabled={logsQuery.isFetching} onClick={() => logsQuery.refetch()}>
      <History size={16} />Refresh
    </button>}>
    <div className="space-y-6">
      <AdminOverview ready={!!logsQuery.data} items={[
        ['Recent actions', logs.length, 'History'],
        ['Today', logs.filter(log => new Date(log.createdAt).toDateString() === new Date().toDateString()).length, 'Clock'],
        ['Admins', new Set(logs.map(log => log.actor?.username ?? log.actorLabel)).size, 'Users'],
        ['Entity types', new Set(logs.map(log => log.entityType)).size, 'Layers'],
      ]} />
      <AdminFilter label="Activity" count={matches.length} value={search} change={setSearch} />
      {logsQuery.isError || !matches.length ? <AdminMessage loading={logsQuery.isLoading} error={logsQuery.isError}
        retry={logsQuery.refetch} empty={search ? undefined : 'No administrative activity recorded yet.'} /> :
        <Card className="pf-events">
          {matches.map(log => <details key={log.id}>
            <summary>
              <span><History size={18} /></span>
              <div><strong>{log.action.toLowerCase().replaceAll('_', ' ')}</strong>
                <p>{log.actor?.username ?? log.actorLabel}</p></div>
              <Badge>{log.entityType}</Badge>
              <time dateTime={log.createdAt}>{new Date(log.createdAt).toLocaleString()}</time>
            </summary>
            <div>
              <p>{log.action} · {log.entityId ?? log.entityType}</p>
              {log.metadata != null && <pre>{JSON.stringify(log.metadata, null, 2)}</pre>}
            </div>
          </details>)}
        </Card>}
    </div>
  </AdminShell>;
}

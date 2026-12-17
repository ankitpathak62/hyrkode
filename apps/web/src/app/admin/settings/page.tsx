'use client';

import { Lock, ShieldAlert, ShieldCheck, Server, KeyRound, RefreshCw } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { ReviewSettings } from '@/components/admin/review-settings';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminMessage } from '@/components/admin/admin-overview';
import { useAdminDashboard } from '@/components/admin/use-admin-dashboard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminSettingsPage() {
  const client = useQueryClient();
  const query = useAdminDashboard();
  const cfg = query.data?.data.config;

  return <AdminShell title="Settings & Security" subtitle="Check the current admin access policy and deployment settings."
    actions={<button className="pf-action" onClick={() => {
      void query.refetch();
      void client.invalidateQueries({ queryKey: ['interview-status'] });
      void client.invalidateQueries({ queryKey: ['question-sources'] });
    }} disabled={query.isFetching}>
      <RefreshCw size={16} />Refresh
    </button>}>
    {!cfg || query.isError ? <AdminMessage loading={query.isLoading} error={query.isError} retry={query.refetch} /> :
      <div className="space-y-5">
        <div className={'pf-security ' + (cfg.devBypassActive ? 'is-open' : '')}>
          {cfg.devBypassActive ? <ShieldAlert /> : <ShieldCheck />}
          <div><h2>{cfg.devBypassActive ? 'Password-free access is active' : 'Admin access is protected'}</h2>
          <p>{cfg.devBypassActive ? 'Use this mode only for local development. Enable authentication before deployment.' :
            'Administrators must sign in and have an authorized role.'}</p></div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Card>
            <CardHeader><CardTitle>Access settings</CardTitle></CardHeader>
            <CardContent className="pf-settings">
              <div><Server size={19} /><div>Environment<p>NODE_ENV</p></div><Badge>{cfg.environment}</Badge></div>
              <div><KeyRound size={19} /><div>Authentication<p>ADMIN_AUTH_ENABLED</p></div>
                <Badge variant={cfg.adminAuthEnabled ? 'success' : 'warning'}>{String(cfg.adminAuthEnabled)}</Badge></div>
              <div><Lock size={19} /><div>Development bypass</div>
                <Badge variant={cfg.devBypassActive ? 'warning' : 'success'}>{cfg.devBypassActive ? 'Active' : 'Off'}</Badge></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Production configuration</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p>Set these values in the API environment before deployment.</p>
              <pre className="pf-env">NODE_ENV=production{'\n'}ADMIN_AUTH_ENABLED=true</pre>
              <p className="text-[var(--pf-quiet)]">The API checks authentication and admin roles on protected pages. These settings are read-only here.</p>
            </CardContent>
          </Card>
        </div>
        <ReviewSettings />
      </div>}
  </AdminShell>;
}

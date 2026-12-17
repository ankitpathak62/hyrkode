'use client';

import type { AdminDashboardDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiFetch } from '@/lib/api-client';

export default function AdminSettingsPage() {
  const dashQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiFetch<{ data: AdminDashboardDto }>('/admin/dashboard'),
  });

  const cfg = dashQuery.data?.data.config;

  return (
    <AdminShell
      title="Admin Settings & Access Security"
      subtitle="Environment guards and authentication policy status"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {cfg?.devBypassActive ? (
                <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              )}
              <span>Admin Access Mode</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">NODE_ENV: {cfg?.environment ?? 'development'}</Badge>
              <Badge variant={cfg?.adminAuthEnabled ? 'success' : 'warning'}>
                ADMIN_AUTH_ENABLED: {cfg?.adminAuthEnabled ? 'true (JWT + Role Enforced)' : 'false (Dev-Only Open Access)'}
              </Badge>
            </div>
            <p className="leading-relaxed text-[var(--muted-foreground)]">
              Password-free admin access is governed by <code className="font-mono">ADMIN_AUTH_ENABLED=false</code> and is blocked at startup if <code className="font-mono">NODE_ENV=production</code>. Both <code className="font-mono">JwtAuthGuard</code> and <code className="font-mono">AdminRoleGuard</code> remain wired inside <code className="font-mono">AdminAccessGuard</code> for seamless activation in staging and production.
            </p>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 p-3 font-mono text-[11px]">
              <Lock className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
              <span>Production deployment requirement: NODE_ENV=production + ADMIN_AUTH_ENABLED=true</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}

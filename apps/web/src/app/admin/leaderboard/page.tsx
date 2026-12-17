'use client';

import { AdminOverview } from '@/components/admin/admin-overview';

import type { RankTierDto, XpRewardRulesDto } from '@hyrkode/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { apiFetch } from '@/lib/api-client';

interface AdminOverviewData {
  rankedUsersCount: number;
  totalTransactionsCount: number;
  flaggedUsers: Array<{ userId: string; flagReason: string | null; user: { username: string } }>;
  tiers: RankTierDto[];
  rewardRules: XpRewardRulesDto;
}

function AdminLeaderboardConsole() {
  const queryClient = useQueryClient();
  const [rules, setRules] = useState<XpRewardRulesDto | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const overviewQuery = useQuery({
    queryKey: ['admin-leaderboard-overview'],
    queryFn: () =>
      apiFetch<{ data: AdminOverviewData }>('/admin/leaderboard/overview'),
    retry: false,
  });

  useEffect(() => {
    if (overviewQuery.data?.data.rewardRules) {
      setRules(overviewQuery.data.data.rewardRules);
    }
  }, [overviewQuery.data]);

  const updateRulesMutation = useMutation({
    mutationFn: (payload: XpRewardRulesDto) =>
      apiFetch('/admin/leaderboard/rewards', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setStatusMessage('XP reward rules updated and logged in audit trail.');
      void queryClient.invalidateQueries({ queryKey: ['admin-leaderboard-overview'] });
      void queryClient.invalidateQueries({ queryKey: ['leaderboard-ranks'] });
    },
  });

  if (overviewQuery.isError) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger)]">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          <span>Administrator privileges required to access Leaderboard Management.</span>
        </div>
      </Card>
    );
  }

  const data = overviewQuery.data?.data;

  return (
    <div className="space-y-6">
      <AdminOverview ready={!!data} items={[
        ['Ranked users', data?.rankedUsersCount, 'Users'],
        ['XP transactions', data?.totalTransactionsCount, 'ChartNoAxesColumn'],
        ['Rank tiers', data?.tiers.length, 'Trophy'],
        ['Flagged accounts', data?.flaggedUsers.length, 'Shield'],
      ]} />

      {rules ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
              <span>Configure XP Reward Rules</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(
                [
                  ['dailyChallenge', 'Daily Challenge XP'],
                  ['easyQuestion', 'Easy Question XP'],
                  ['mediumQuestion', 'Medium Question XP'],
                  ['hardQuestion', 'Hard Question XP'],
                  ['mockTestComplete', 'Mock Test XP'],
                  ['weeklyGoalComplete', 'Weekly Goal XP'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <Label htmlFor={`xp-${key}`}>{label}</Label>
                  <Input
                    id={`xp-${key}`}
                    type="number"
                    min={0}
                    max={500}
                    value={rules[key]}
                    onChange={(e) =>
                      setRules({ ...rules, [key]: Number(e.target.value) })
                    }
                  />
                </div>
              ))}
            </div>
            {updateRulesMutation.isError && <p role="alert" className="text-[var(--danger)]">Couldn’t save XP rules. Try again.</p>}
            {statusMessage && !updateRulesMutation.isError ? (
              <Badge variant="success">{statusMessage}</Badge>
            ) : null}
            <Button
              onClick={() => updateRulesMutation.mutate(rules)}
              disabled={updateRulesMutation.isPending}
            >
              Save XP Rules
            </Button>
          </CardContent>
        </Card>
      ) : null}
      {data && <Card>
        <CardHeader><CardTitle>Rank tiers</CardTitle></CardHeader>
        <CardContent className="pf-tiers">
          {data.tiers.map(tier => <div key={tier.level}>
            <b style={{ color: tier.badgeColor }}>{tier.level}</b>
            <div><strong>{tier.name}</strong><p>{tier.minXp.toLocaleString()} XP</p></div>
          </div>)}
        </CardContent>
      </Card>}
      {!!data?.flaggedUsers.length && <Card>
        <CardHeader><CardTitle>Flagged accounts</CardTitle></CardHeader>
        <CardContent>{data.flaggedUsers.map(row => <p key={row.userId}>@{row.user.username} · {row.flagReason || 'No reason recorded'}</p>)}</CardContent>
      </Card>}
    </div>
  );
}

export default function AdminLeaderboardPage() {
  return (
    <AdminShell
      title="Leaderboard"
      subtitle="Configure XP rewards and review rank tiers and flagged accounts."
    >
      <AdminLeaderboardConsole />
    </AdminShell>
  );
}

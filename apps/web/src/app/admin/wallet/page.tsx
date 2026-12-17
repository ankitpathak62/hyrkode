'use client';

import type {
  RedemptionRequestDto,
  RewardCatalogItemDto,
  WalletRewardRulesDto,
  WalletTransactionDto,
} from '@prepforge/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Coins, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

interface AdminWalletOverview {
  totals: {
    walletsCount: number;
    totalIssued: number;
    totalAvailable: number;
    totalRedeemed: number;
    totalReserved: number;
  };
  rewardRules: WalletRewardRulesDto;
  rewards: RewardCatalogItemDto[];
  redemptions: RedemptionRequestDto[];
  wallets: Array<{
    userId: string;
    username: string;
    email: string;
    totalEarned: number;
    availableBalance: number;
    redeemedPoints: number;
    reservedPoints: number;
    rewardedQuestionsCount: number;
  }>;
}

function AdminWalletConsole() {
  const queryClient = useQueryClient();
  const [rules, setRules] = useState<WalletRewardRulesDto>({
    easyPoints: 10,
    mediumPoints: 20,
    hardPoints: 30,
  });
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPoints, setNewPoints] = useState('100');
  const [adjUserId, setAdjUserId] = useState('');
  const [adjAmount, setAdjAmount] = useState('10');
  const [adjType, setAdjType] = useState<'ADMIN_CREDIT' | 'ADMIN_DEBIT' | 'REWARD_REVERSAL'>('ADMIN_CREDIT');
  const [adjReason, setAdjReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const overviewQuery = useQuery({
    queryKey: ['admin-wallet-overview'],
    queryFn: () => apiFetch<{ data: AdminWalletOverview }>('/admin/wallet/overview'),
  });

  const txQuery = useQuery({
    queryKey: ['admin-wallet-transactions'],
    queryFn: () =>
      apiFetch<{ data: WalletTransactionDto[] }>('/admin/wallet/transactions?limit=25'),
  });

  useEffect(() => {
    if (overviewQuery.data?.data?.rewardRules) {
      setRules(overviewQuery.data.data.rewardRules);
    }
  }, [overviewQuery.data]);

  const refreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-wallet-overview'] });
    void queryClient.invalidateQueries({ queryKey: ['admin-wallet-transactions'] });
  };

  const rulesMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/wallet/rules', {
        method: 'PUT',
        body: JSON.stringify(rules),
      }),
    onSuccess: () => {
      setFeedback('Difficulty wallet reward rules updated.');
      refreshAll();
    },
  });

  const createRewardMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/wallet/rewards', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          pointsRequired: Number(newPoints),
          rewardType: 'CUSTOM',
          requiresManualApproval: true,
          isActive: true,
        }),
      }),
    onSuccess: () => {
      setNewTitle('');
      setNewDesc('');
      setFeedback('Reward catalog item added.');
      refreshAll();
    },
  });

  const toggleRewardMutation = useMutation({
    mutationFn: (item: RewardCatalogItemDto) =>
      apiFetch(`/admin/wallet/rewards/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: item.title,
          description: item.description,
          pointsRequired: item.pointsRequired,
          rewardType: item.rewardType,
          availability: item.availability,
          requiresManualApproval: item.requiresManualApproval,
          isActive: !item.isActive,
        }),
      }),
    onSuccess: () => {
      setFeedback('Reward status updated.');
      refreshAll();
    },
  });

  const processRedemptionMutation = useMutation({
    mutationFn: (vars: { id: string; action: 'APPROVE' | 'COMPLETE' | 'REJECT' }) =>
      apiFetch(`/admin/wallet/redemptions/${vars.id}/process`, {
        method: 'POST',
        body: JSON.stringify({ action: vars.action }),
      }),
    onSuccess: () => {
      setFeedback('Redemption updated.');
      refreshAll();
    },
  });

  const adjustMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/wallet/adjust', {
        method: 'POST',
        body: JSON.stringify({
          userId: adjUserId,
          amount: Number(adjAmount),
          type: adjType,
          reason: adjReason,
        }),
      }),
    onSuccess: () => {
      setAdjReason('');
      setFeedback('Audited wallet adjustment recorded.');
      refreshAll();
    },
  });

  if (overviewQuery.isLoading) {
    return <Skeleton className="h-72 w-full rounded-xl" />;
  }

  if (overviewQuery.isError || !overviewQuery.data?.data) {
    return (
      <Card className="p-6 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-[var(--danger)]" />
        <p className="mt-2 font-semibold">Admin Access Required</p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Sign in with an Admin account to manage wallet rewards and redemptions.
        </p>
      </Card>
    );
  }

  const overview = overviewQuery.data.data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Total Issued</p>
          <p className="mt-1 text-2xl font-bold">{overview.totals.totalIssued}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Total Available</p>
          <p className="mt-1 text-2xl font-bold text-[var(--primary)]">
            {overview.totals.totalAvailable}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Total Redeemed</p>
          <p className="mt-1 text-2xl font-bold">{overview.totals.totalRedeemed}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Active Wallets</p>
          <p className="mt-1 text-2xl font-bold">{overview.totals.walletsCount}</p>
        </Card>
      </div>

      {feedback ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Coins className="h-4 w-4 text-[var(--primary)]" />
              <span>Difficulty Reward Rules</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="easy-pts">Easy</Label>
                <Input
                  id="easy-pts"
                  type="number"
                  value={rules.easyPoints}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, easyPoints: Number(e.target.value) }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="med-pts">Medium</Label>
                <Input
                  id="med-pts"
                  type="number"
                  value={rules.mediumPoints}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, mediumPoints: Number(e.target.value) }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="hard-pts">Hard</Label>
                <Input
                  id="hard-pts"
                  type="number"
                  value={rules.hardPoints}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, hardPoints: Number(e.target.value) }))
                  }
                />
              </div>
            </div>
            <Button
              size="sm"
              disabled={rulesMutation.isPending}
              onClick={() => rulesMutation.mutate()}
            >
              Save Reward Points Schedule
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Audited Wallet Adjustment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Input
                placeholder="Target User UUID"
                value={adjUserId}
                onChange={(e) => setAdjUserId(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Points"
                value={adjAmount}
                onChange={(e) => setAdjAmount(e.target.value)}
              />
              <select
                aria-label="Adjustment type"
                value={adjType}
                onChange={(e) =>
                  setAdjType(
                    e.target.value as 'ADMIN_CREDIT' | 'ADMIN_DEBIT' | 'REWARD_REVERSAL',
                  )
                }
                className="h-10 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2"
              >
                <option value="ADMIN_CREDIT">Admin Credit (+)</option>
                <option value="ADMIN_DEBIT">Admin Debit (-)</option>
                <option value="REWARD_REVERSAL">Reward Reversal (-)</option>
              </select>
            </div>
            <Input
              placeholder="Audit reason (mandatory)"
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
            />
            <Button
              size="sm"
              disabled={!adjUserId || adjReason.trim().length < 4 || adjustMutation.isPending}
              onClick={() => adjustMutation.mutate()}
            >
              Apply Audited Adjustment
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending &amp; Recent Redemptions</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                <th className="p-2">User</th>
                <th className="p-2">Reward</th>
                <th className="p-2">Points</th>
                <th className="p-2">Status</th>
                <th className="p-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {overview.redemptions.map((r) => (
                <tr key={r.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-2">@{r.username}</td>
                  <td className="p-2 font-medium">{r.rewardTitle}</td>
                  <td className="p-2 font-mono">{r.pointsReserved}</td>
                  <td className="p-2">
                    <Badge variant="outline">{r.status}</Badge>
                  </td>
                  <td className="p-2 text-right space-x-1">
                    {r.status === 'PENDING' ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            processRedemptionMutation.mutate({ id: r.id, action: 'APPROVE' })
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            processRedemptionMutation.mutate({ id: r.id, action: 'COMPLETE' })
                          }
                        >
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            processRedemptionMutation.mutate({ id: r.id, action: 'REJECT' })
                          }
                        >
                          Reject &amp; Refund
                        </Button>
                      </>
                    ) : r.status === 'APPROVED' ? (
                      <Button
                        size="sm"
                        onClick={() =>
                          processRedemptionMutation.mutate({ id: r.id, action: 'COMPLETE' })
                        }
                      >
                        Mark Completed
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Manage Rewards Catalog</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <Input
              placeholder="Reward Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <Input
              placeholder="Description"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Points Required"
              value={newPoints}
              onChange={(e) => setNewPoints(e.target.value)}
            />
            <Button
              disabled={!newTitle || !newDesc || createRewardMutation.isPending}
              onClick={() => createRewardMutation.mutate()}
            >
              Add Reward
            </Button>
          </div>

          <div className="space-y-2">
            {overview.rewards.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] p-3 text-xs"
              >
                <div>
                  <span className="font-semibold">{item.title}</span>
                  <span className="ml-2 font-mono text-[var(--primary)]">
                    {item.pointsRequired} Pts
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={item.isActive ? 'success' : 'warning'}>
                    {item.isActive ? 'Active' : 'Disabled'}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleRewardMutation.mutate(item)}
                  >
                    {item.isActive ? 'Disable' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Global Wallet Transactions</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                <th className="p-2">User</th>
                <th className="p-2">Type</th>
                <th className="p-2">Description</th>
                <th className="p-2 text-right">Points</th>
                <th className="p-2 text-right">Balance After</th>
              </tr>
            </thead>
            <tbody>
              {(txQuery.data?.data ?? []).map((tx) => (
                <tr key={tx.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-2">@{tx.username}</td>
                  <td className="p-2">{tx.type}</td>
                  <td className="p-2">{tx.description}</td>
                  <td className="p-2 text-right font-mono">{tx.points}</td>
                  <td className="p-2 text-right font-mono">{tx.balanceAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminWalletPage() {
  return (
    <AdminShell
      title="Admin Wallet & Rewards"
      subtitle="Manage difficulty points, catalog rewards, and redemptions"
    >
      <AdminWalletConsole />
    </AdminShell>
  );
}

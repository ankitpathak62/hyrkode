'use client';

import type {
  RedemptionRequestDto,
  RedemptionStatus,
  RewardCatalogItemDto,
  UserWalletSummaryDto,
  WalletTransactionDto,
} from '@prepforge/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Gift,
  History,
  Lock,
  Sparkles,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const REDEMPTION_BADGE: Record<
  RedemptionStatus,
  { label: string; variant: 'default' | 'success' | 'warning' | 'danger' }
> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  APPROVED: { label: 'Approved', variant: 'default' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'danger' },
  CANCELLED: { label: 'Cancelled', variant: 'default' },
};

const TX_LABELS: Record<string, string> = {
  CODING_REWARD: 'Coding Reward',
  REDEMPTION_RESERVE: 'Redemption',
  REDEMPTION: 'Redemption',
  REDEMPTION_REFUND: 'Refund',
  ADMIN_CREDIT: 'Admin Credit',
  ADMIN_DEBIT: 'Admin Debit',
  REWARD_REVERSAL: 'Reward Reversal',
};

export function WalletClient() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'rewards' | 'history' | 'redemptions'>('rewards');
  const [txTypeFilter, setTxTypeFilter] = useState<string>('ALL');
  const [confirmReward, setConfirmReward] = useState<RewardCatalogItemDto | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const walletQuery = useQuery({
    queryKey: ['wallet-summary'],
    queryFn: () => apiFetch<{ data: UserWalletSummaryDto }>('/wallet'),
  });

  const rewardsQuery = useQuery({
    queryKey: ['wallet-rewards'],
    queryFn: () => apiFetch<{ data: RewardCatalogItemDto[] }>('/wallet/rewards'),
  });

  const transactionsQuery = useQuery({
    queryKey: ['wallet-transactions', txTypeFilter],
    queryFn: () =>
      apiFetch<{
        data: WalletTransactionDto[];
        meta: { total: number; page: number; totalPages: number };
      }>(`/wallet/transactions?type=${encodeURIComponent(txTypeFilter)}&limit=30`),
  });

  const redemptionsQuery = useQuery({
    queryKey: ['wallet-redemptions'],
    queryFn: () =>
      apiFetch<{ data: RedemptionRequestDto[] }>('/wallet/redemptions'),
  });

  const invalidateWalletQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['wallet-summary'] });
    void queryClient.invalidateQueries({ queryKey: ['wallet-rewards'] });
    void queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
    void queryClient.invalidateQueries({ queryKey: ['wallet-redemptions'] });
  };

  const redeemMutation = useMutation({
    mutationFn: (reward: RewardCatalogItemDto) => {
      const idempotencyKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? `redeem_${crypto.randomUUID()}`
          : `redeem_${Date.now()}`;
      return apiFetch<{ data: RedemptionRequestDto }>('/wallet/redeem', {
        method: 'POST',
        body: JSON.stringify({ rewardId: reward.id, idempotencyKey }),
      });
    },
    onSuccess: (res) => {
      setConfirmReward(null);
      setActionErr(null);
      setActionMsg(
        `Redemption request submitted (${res.data.rewardTitle}) — Status: ${REDEMPTION_BADGE[res.data.status].label}.`,
      );
      setActiveTab('redemptions');
      invalidateWalletQueries();
    },
    onError: (err) => {
      setConfirmReward(null);
      setActionMsg(null);
      setActionErr(err instanceof Error ? err.message : 'Redemption failed.');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (redemptionId: string) =>
      apiFetch<{ data: RedemptionRequestDto }>(
        `/wallet/redemptions/${redemptionId}/cancel`,
        { method: 'POST' },
      ),
    onSuccess: (res) => {
      setActionErr(null);
      setActionMsg(
        `Redemption cancelled and ${res.data.pointsReserved} points refunded to your available balance.`,
      );
      invalidateWalletQueries();
    },
    onError: (err) => {
      setActionErr(
        err instanceof Error ? err.message : 'Could not cancel redemption.',
      );
    },
  });

  if (walletQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const wallet = walletQuery.data?.data;
  const rewards = rewardsQuery.data?.data ?? [];
  const transactions = transactionsQuery.data?.data ?? [];
  const redemptions = redemptionsQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      {/* Permanent Wallet Summary Card */}
      <Card className="border-blue-200/80 bg-[var(--card)] dark:border-blue-900/50">
        <CardContent className="p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[var(--primary)] dark:border-blue-900 dark:bg-blue-950/50">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Permanent Reward Wallet · Never Expires</span>
              </div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                Available Balance
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight text-[var(--primary)]">
                  {(wallet?.availableBalance ?? 0).toLocaleString()}
                </span>
                <span className="text-sm font-semibold text-[var(--muted-foreground)]">
                  Points
                </span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                First-time accepted coding solves earn Easy:{' '}
                <strong>{wallet?.rewardRules.easyPoints ?? 10}</strong> pts · Medium:{' '}
                <strong>{wallet?.rewardRules.mediumPoints ?? 20}</strong> pts · Hard:{' '}
                <strong>{wallet?.rewardRules.hardPoints ?? 30}</strong> pts. Points stay permanently until redeemed.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                <p className="text-[11px] text-[var(--muted-foreground)]">Total Earned</p>
                <p className="mt-1 text-lg font-bold">
                  {(wallet?.totalEarned ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                <p className="text-[11px] text-[var(--muted-foreground)]">Redeemed</p>
                <p className="mt-1 text-lg font-bold">
                  {(wallet?.redeemedPoints ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                <p className="text-[11px] text-[var(--muted-foreground)]">Reserved</p>
                <p className="mt-1 text-lg font-bold">
                  {(wallet?.reservedPoints ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                <p className="text-[11px] text-[var(--muted-foreground)]">Questions Rewarded</p>
                <p className="mt-1 text-lg font-bold">
                  {wallet?.rewardedQuestionsCount ?? 0}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
            <Button
              size="sm"
              variant={activeTab === 'rewards' ? 'primary' : 'outline'}
              onClick={() => setActiveTab('rewards')}
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>View Rewards</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setActiveTab('rewards')}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Redeem Points</span>
            </Button>
            <Button
              size="sm"
              variant={activeTab === 'history' ? 'primary' : 'outline'}
              onClick={() => setActiveTab('history')}
            >
              <History className="h-4 w-4" aria-hidden="true" />
              <span>Transaction History</span>
            </Button>
            <Link href="/coding">
              <Button size="sm" variant="ghost">
                Solve Coding Problems →
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {actionMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionMsg}</span>
        </div>
      ) : null}

      {actionErr ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionErr}</span>
        </div>
      ) : null}

      <Tabs
        defaultValue="rewards"
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as 'rewards' | 'history' | 'redemptions')}
      >
        <TabsList>
          <TabsTrigger value="rewards">Rewards Catalog</TabsTrigger>
          <TabsTrigger value="history">Transaction History</TabsTrigger>
          <TabsTrigger value="redemptions">
            Redemptions ({redemptions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rewards" className="mt-4">
          {rewardsQuery.isLoading ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : rewards.length === 0 ? (
            <Card className="p-6 text-center text-sm text-[var(--muted-foreground)]">
              No active rewards are configured right now.
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {rewards.map((reward) => {
                const shortfall = reward.pointsShortfall ?? 0;
                const outOfStock =
                  reward.availability !== null && reward.availability <= 0;
                const canRedeem = Boolean(reward.canRedeem);
                return (
                  <Card key={reward.id} className="flex flex-col justify-between">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-base">{reward.title}</CardTitle>
                          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                            {reward.description}
                          </p>
                        </div>
                        <Badge variant="outline">{reward.rewardType}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary)]">
                          <Coins className="h-4 w-4" aria-hidden="true" />
                          {reward.pointsRequired.toLocaleString()} Points Required
                        </span>
                        <span className="text-[var(--muted-foreground)]">
                          {reward.availability === null
                            ? 'Unlimited availability'
                            : `${reward.availability} left`}
                        </span>
                      </div>

                      {!canRedeem && shortfall > 0 ? (
                        <p className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Need {shortfall.toLocaleString()} more points to redeem</span>
                        </p>
                      ) : outOfStock ? (
                        <p className="text-xs font-medium text-[var(--danger)]">
                          Currently out of stock
                        </p>
                      ) : null}

                      <Button
                        className="w-full"
                        disabled={!canRedeem || redeemMutation.isPending}
                        onClick={() => setConfirmReward(reward)}
                      >
                        {outOfStock
                          ? 'Out of Stock'
                          : shortfall > 0
                            ? `Insufficient Points (${shortfall} short)`
                            : 'Redeem Reward'}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Immutable Transaction Ledger</h2>
            <select
              aria-label="Filter transaction type"
              value={txTypeFilter}
              onChange={(e) => setTxTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium"
            >
              <option value="ALL">All Types</option>
              <option value="CODING_REWARD">Coding Reward</option>
              <option value="REDEMPTION_RESERVE">Redemption (Reserved)</option>
              <option value="REDEMPTION">Redemption (Completed)</option>
              <option value="REDEMPTION_REFUND">Redemption Refund</option>
              <option value="ADMIN_CREDIT">Admin Credit</option>
              <option value="ADMIN_DEBIT">Admin Debit</option>
              <option value="REWARD_REVERSAL">Reward Reversal</option>
            </select>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                    <th className="p-3 font-medium">Transaction ID</th>
                    <th className="p-3 font-medium">Date &amp; Time</th>
                    <th className="p-3 font-medium">Type</th>
                    <th className="p-3 font-medium">Description</th>
                    <th className="p-3 text-right font-medium">Points</th>
                    <th className="p-3 text-right font-medium">Balance After</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-6 text-center text-[var(--muted-foreground)]"
                      >
                        No wallet transactions recorded yet. Solve your first coding challenge to earn points!
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="border-b border-[var(--border)] last:border-0"
                      >
                        <td className="p-3 font-mono text-[11px] text-[var(--muted-foreground)]">
                          {tx.id.slice(0, 8)}
                        </td>
                        <td className="p-3 whitespace-nowrap text-[var(--muted-foreground)]">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="p-3">
                          <Badge variant="outline">
                            {TX_LABELS[tx.type] ?? tx.type}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <span>{tx.description}</span>
                          {tx.relatedQuestionSlug ? (
                            <Link
                              href={`/practice/${tx.relatedQuestionSlug}`}
                              className="ml-2 text-[var(--primary)] hover:underline"
                            >
                              View Question →
                            </Link>
                          ) : null}
                        </td>
                        <td
                          className={cn(
                            'p-3 text-right font-mono font-bold',
                            tx.points >= 0 ? 'text-emerald-600' : 'text-rose-600',
                          )}
                        >
                          {tx.points >= 0 ? `+${tx.points}` : tx.points}
                        </td>
                        <td className="p-3 text-right font-mono font-medium">
                          {tx.balanceAfter.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="redemptions" className="mt-4">
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                    <th className="p-3 font-medium">Reward</th>
                    <th className="p-3 font-medium">Points</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium">Requested</th>
                    <th className="p-3 font-medium">Note</th>
                    <th className="p-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {redemptions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-6 text-center text-[var(--muted-foreground)]"
                      >
                        You have not redeemed any rewards yet.
                      </td>
                    </tr>
                  ) : (
                    redemptions.map((r) => (
                      <tr
                        key={r.id}
                        className="border-b border-[var(--border)] last:border-0"
                      >
                        <td className="p-3 font-semibold">{r.rewardTitle}</td>
                        <td className="p-3 font-mono">{r.pointsReserved} Pts</td>
                        <td className="p-3">
                          <Badge variant={REDEMPTION_BADGE[r.status].variant}>
                            {REDEMPTION_BADGE[r.status].label}
                          </Badge>
                        </td>
                        <td className="p-3 whitespace-nowrap text-[var(--muted-foreground)]">
                          {new Date(r.requestedAt).toLocaleString()}
                        </td>
                        <td className="p-3 text-[var(--muted-foreground)]">
                          {r.adminNote ?? '—'}
                        </td>
                        <td className="p-3 text-right">
                          {r.status === 'PENDING' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={cancelMutation.isPending}
                              onClick={() => cancelMutation.mutate(r.id)}
                            >
                              Cancel &amp; Refund
                            </Button>
                          ) : (
                            <span className="text-[var(--muted-foreground)]">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Redemption Confirmation Modal */}
      <Modal
        open={Boolean(confirmReward)}
        onClose={() => setConfirmReward(null)}
        title="Confirm Reward Redemption"
        description={
          confirmReward
            ? `Redeem "${confirmReward.title}" for ${confirmReward.pointsRequired} points?`
            : undefined
        }
      >
        {confirmReward ? (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 p-3.5 space-y-1">
              <div>
                <strong>Reward:</strong> {confirmReward.title}
              </div>
              <div>
                <strong>Required Points:</strong> {confirmReward.pointsRequired} Points
              </div>
              <div>
                <strong>Remaining Balance After Redemption:</strong>{' '}
                {Math.max(
                  0,
                  (wallet?.availableBalance ?? 0) - confirmReward.pointsRequired,
                ).toLocaleString()}{' '}
                Points
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmReward(null)}>
                Cancel
              </Button>
              <Button
                disabled={redeemMutation.isPending}
                onClick={() => redeemMutation.mutate(confirmReward)}
              >
                {redeemMutation.isPending ? 'Processing…' : 'Confirm Redemption'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

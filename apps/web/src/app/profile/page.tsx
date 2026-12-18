'use client';

import {
  ArrowRight,
  Coins,
  LogOut,
  Mail,
  ShieldCheck,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useWallet } from '@/hooks/use-wallet';

function ProfileDetails() {
  const { user, logout, isLoggingOut } = useAuth();
  const { wallet } = useWallet();

  if (!user) return null;

  return (
    <div className="max-w-3xl space-y-6 [overflow-wrap:anywhere]">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-lg font-bold text-white">
                {user.fullName.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <CardTitle className="text-xl">{user.fullName}</CardTitle>
                <p className="text-xs text-[var(--muted-foreground)]">@{user.username}</p>
              </div>
            </div>
            <Badge variant="success">100% Free Access</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border)] p-3 text-xs">
              <span className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </span>
              <p className="mt-1 font-semibold">{user.email}</p>
            </div>
            <div className="rounded-xl border border-[var(--border)] p-3 text-xs">
              <span className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Role
              </span>
              <p className="mt-1 font-semibold">{user.role}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <UserCircle2 className="h-4 w-4" aria-hidden="true" />
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </span>
            <Button variant="outline" size="sm" onClick={logout} disabled={isLoggingOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Permanent Reward Points Wallet Summary */}
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Wallet className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Permanent Reward Wallet</span>
          </CardTitle>
          <Link href="/wallet">
            <Button size="sm" variant="outline">
              <span>View Wallet</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--border)] p-3">
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Available Balance
              </span>
              <p className="mt-1 flex items-center gap-1 text-lg font-bold text-[var(--primary)]">
                <Coins className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>{(wallet?.availableBalance ?? 0).toLocaleString()}</span>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] p-3">
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Total Earned
              </span>
              <p className="mt-1 text-lg font-bold">
                {(wallet?.totalEarned ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] p-3">
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Questions Rewarded
              </span>
              <p className="mt-1 text-lg font-bold">
                {wallet?.rewardedQuestionsCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] p-3">
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Redeemed Points
              </span>
              <p className="mt-1 text-lg font-bold">
                {(wallet?.redeemedPoints ?? 0).toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AppShell requireAuth title="My Profile" subtitle="Account & permanent reward wallet">
      <ProfileDetails />
    </AppShell>
  );
}

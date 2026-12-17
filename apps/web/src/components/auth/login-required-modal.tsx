'use client';

import { LogIn, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

interface LoginRequiredModalProps {
  open: boolean;
  onClose: () => void;
  /** Current page path to redirect back after login */
  returnTo?: string;
}

export function LoginRequiredModal({
  open,
  onClose,
  returnTo,
}: LoginRequiredModalProps) {
  const router = useRouter();

  const safePath = returnTo && returnTo.startsWith('/') ? returnTo : '/practice';
  const encodedReturn = encodeURIComponent(safePath);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Login Required"
      description="Create your free PrepForge account or log in to run and submit coding solutions."
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
          <p className="font-medium">
            100% Free — No payment, subscription, or credit card required
          </p>
          <p className="mt-1 text-xs text-blue-700 dark:text-blue-300">
            Free registration unlocks sandboxed compilation across all 10 languages,
            submission history, and verified leaderboard rankings. Your unsaved code
            is preserved while you sign in.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button
            className="flex-1"
            onClick={() => {
              onClose();
              router.push(`/login?next=${encodedReturn}`);
            }}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Login</span>
          </Button>

          <Button
            variant="outline"
            className="flex-1"
            onClick={() => {
              onClose();
              router.push(`/register?next=${encodedReturn}`);
            }}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Create Free Account</span>
          </Button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full text-center text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
        >
          Continue Exploring →
        </button>
      </div>
    </Modal>
  );
}

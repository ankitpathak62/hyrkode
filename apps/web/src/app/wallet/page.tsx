import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { WalletClient } from '@/components/wallet/wallet-client';

export const metadata: Metadata = {
  title: 'Reward Wallet',
  description:
    'View your permanent PrepForge reward points, immutable transaction history, and redeem rewards.',
};

export default function WalletPage() {
  return (
    <AppShell
      requireAuth
      title="Reward Wallet"
      subtitle="Permanent coding solve rewards & redemptions"
    >
      <WalletClient />
    </AppShell>
  );
}

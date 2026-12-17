import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/public-shell';
import { LeaderboardClient } from '@/components/leaderboard/leaderboard-client';

export const metadata: Metadata = {
  title: 'Leaderboard',
  description:
    'Track your progress, compete fairly on Global, Weekly, Monthly, Coding, and Company-wise leaderboards on PrepForge.',
};

export default function LeaderboardPage() {
  return (
    <PublicShell>
      <LeaderboardClient />
    </PublicShell>
  );
}

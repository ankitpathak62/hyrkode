import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/public-shell';
import { CodingArenaClient } from '@/components/coding/coding-arena-client';

export const metadata: Metadata = {
  title: 'Coding Arena',
  description: 'Free coding and SQL challenges for MNC placement preparation.',
};

export default function CodingPage() {
  return (
    <PublicShell>
      <CodingArenaClient />
    </PublicShell>
  );
}

import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'PrepForge — MNC Placement & Coding Preparation Platform',
    template: '%s | PrepForge',
  },
  description:
    'Mobile-first placement preparation platform with company-specific roadmaps, role-based career tracks, isolated coding arena, and timed mock assessments.',
  metadataBase: new URL(process.env.WEB_URL ?? 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    siteName: 'PrepForge',
    title: 'PrepForge — MNC Placement & Coding Preparation Platform',
    description:
      'Prepare for Indian IT and global technology placements with structured roadmaps, coding challenges, and realistic mock exams.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

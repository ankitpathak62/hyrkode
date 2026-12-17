import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import './globals.css';

const THEME_INIT_SCRIPT = `(() => {
  try {
    var saved = window.localStorage.getItem('pf-theme');
    var theme = saved === 'dark' || saved === 'light'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
  } catch (_) {}
})();`;

export const metadata: Metadata = {
  title: {
    default: 'Hyrkode — MNC Placement & Coding Preparation Platform',
    template: '%s | Hyrkode',
  },
  description:
    'Developer-first placement preparation platform with company-specific roadmaps, role-based career tracks, isolated coding arena, job discovery, and timed mock assessments.',
  metadataBase: new URL(process.env.WEB_URL ?? 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    siteName: 'Hyrkode',
    title: 'Hyrkode — MNC Placement & Coding Preparation Platform',
    description:
      'Prepare for Indian IT and global technology placements with structured roadmaps, coding challenges, and realistic mock exams.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

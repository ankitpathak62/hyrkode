import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CodingWorkspace } from '@/components/coding/coding-workspace';
import { AppShell } from '@/components/layout/app-shell';

export const metadata: Metadata = {
  title: 'Coding Playground',
  description:
    'Compile and execute C, C++, Java, Python, JavaScript, TypeScript, C#, Go, PHP, and Rust in PrepForge.',
};

export default function CodingPlaygroundPage() {
  return (
    <AppShell
      title="Coding Playground"
      subtitle="Multi-language sandbox supporting 10 compilers and runtimes"
    >
      <div className="space-y-4">
        <Link
          href="/coding"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Coding Arena</span>
        </Link>

        <CodingWorkspace slug="coding-playground" />
      </div>
    </AppShell>
  );
}

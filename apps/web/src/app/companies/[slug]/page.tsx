import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/public-shell';
import { CompanyDetailClient } from '@/components/companies/company-detail-client';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const display = slug
    .split('-')
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w[0]!.toUpperCase() + w.slice(1)))
    .join(' ');
  return {
    title: `${display} Placement Preparation`,
    description: `Prepare for ${display} with selection process timeline, exam pattern, company-specific questions, mock tests, and personalized roadmap.`,
  };
}

export default async function CompanyDetailPage({
  params, searchParams,
}: {
  searchParams: Promise<{ prep?: string }>;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { prep } = await searchParams;
  return (
    <PublicShell>
      <CompanyDetailClient key={slug + prep} slug={slug} prep={prep} />
    </PublicShell>
  );
}

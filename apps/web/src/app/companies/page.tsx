import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/public-shell';
import { CompaniesPageClient } from '@/components/companies/companies-page-client';

export const metadata: Metadata = {
  title: 'Company Preparation',
  description:
    'Explore top MNCs like TCS, Infosys, Wipro, HCLTech, Accenture, Google, Microsoft, Amazon, and Deloitte with exam patterns, company questions, mock tests, and roadmaps.',
};

export default function CompaniesPage() {
  return (
    <PublicShell>
      <CompaniesPageClient />
    </PublicShell>
  );
}

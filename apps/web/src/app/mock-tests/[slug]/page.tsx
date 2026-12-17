import { AppShell } from '@/components/layout/app-shell';
import { MockTestRunnerClient } from '@/components/companies/mock-test-runner-client';

export default async function MockTestRunnerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <AppShell title="Mock Test Engine" subtitle="Server-timed assessment">
      <MockTestRunnerClient slug={slug} />
    </AppShell>
  );
}

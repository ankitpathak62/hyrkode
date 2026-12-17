import { AppShell } from '@/components/layout/app-shell';
import { QuestionDetailClient } from '@/components/practice/question-detail-client';

export default async function PracticeQuestionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <AppShell title="Practice Workspace" subtitle="Interactive question solver">
      <QuestionDetailClient slug={slug} />
    </AppShell>
  );
}

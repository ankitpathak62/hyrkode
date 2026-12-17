import { QuestionDetailClient } from '@/components/practice/question-detail-client';

export default async function PracticeQuestionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <QuestionDetailClient key={slug} slug={slug} />;
}

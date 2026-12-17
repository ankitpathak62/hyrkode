'use client';

import type { AdminQuestionDetailDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { QuestionEditor } from '@/components/admin/question-editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

export default function EditAdminQuestionPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';

  const questionQuery = useQuery({
    queryKey: ['admin-question-detail', id],
    queryFn: () => apiFetch<{ data: AdminQuestionDetailDto }>(`/admin/questions/${id}`),
    enabled: Boolean(id),
  });

  return (
    <AdminShell
      title="Edit Question"
      subtitle="Update question details, company & topic tags, test cases, or publication state"
    >
      {questionQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : questionQuery.isError || !questionQuery.data?.data ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold">Question not found</p>
          <Link href="/admin/questions" className="mt-4 inline-block">
            <Button variant="outline" size="sm">
              Back to Questions
            </Button>
          </Link>
        </Card>
      ) : (
        <QuestionEditor initialQuestion={questionQuery.data.data} />
      )}
    </AdminShell>
  );
}

'use client';

import { AdminShell } from '@/components/admin/admin-shell';
import { QuestionEditor } from '@/components/admin/question-editor';

export default function NewAdminQuestionPage() {
  return (
    <AdminShell
      title="Add New Question"
      subtitle="Create questions across 14 formats with multi-company and multi-topic relationships"
    >
      <QuestionEditor />
    </AdminShell>
  );
}

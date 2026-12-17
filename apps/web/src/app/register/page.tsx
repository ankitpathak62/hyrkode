import { Suspense } from 'react';
import { PublicShell } from '@/components/layout/public-shell';
import { RegisterForm } from '@/components/auth/auth-forms';
import { Skeleton } from '@/components/ui/skeleton';

export default function RegisterPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-md rounded-xl" />}>
          <RegisterForm />
        </Suspense>
      </section>
    </PublicShell>
  );
}

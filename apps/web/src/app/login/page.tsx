import { Suspense } from 'react';
import { PublicShell } from '@/components/layout/public-shell';
import { LoginForm } from '@/components/auth/auth-forms';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-md rounded-xl" />}>
          <LoginForm />
        </Suspense>
      </section>
    </PublicShell>
  );
}

import { PublicShell } from '@/components/layout/public-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-2xl">About PrepForge</CardTitle>
              <Badge variant="success">100% Free Platform</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
            <p className="font-semibold text-[var(--foreground)]">
              100% Free. Learn, Practice and Prepare Without Paying Anything.
            </p>
            <p>
              PrepForge is a completely free placement preparation platform built to help
              students, freshers, and developers prepare for Indian IT services, consulting
              firms, and global technology companies without paywalls or subscriptions.
            </p>
            <p>
              All company assessment patterns carry explicit source attribution, verification
              timestamps, and content-type labels so learners always know what is official
              versus candidate-reported or practice material.
            </p>
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

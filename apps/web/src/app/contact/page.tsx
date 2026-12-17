import { PublicShell } from '@/components/layout/public-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Contact &amp; Support</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[var(--muted-foreground)]">
            Support ticket routing and question report workflows will be connected to the Admin Moderation &amp; Support module in Phase 9.
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

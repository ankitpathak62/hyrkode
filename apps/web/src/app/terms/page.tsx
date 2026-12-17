import { PublicShell } from '@/components/layout/public-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Terms &amp; Conditions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
            <p>
              Platform coins, XP, badges, and streak items are virtual learning incentives
              with no monetary or cash value.
            </p>
            <p>
              Automated submission farming, sandbox abuse, or attempts to access restricted
              test cases violate platform rules and result in account suspension.
            </p>
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

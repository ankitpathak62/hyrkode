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
            <p>Hyrkode is an independent practice platform. Employer names and third-party references identify preparation topics and external services. They do not imply endorsement. Sample positions are for practice.</p>
            <p>Submit only material you own or have permission to use. Respect the conditions and attribution requirements of each source. For a content concern, provide the page URL, the original source and details of the issue to the site administrator.</p>
            <p>Mock interview feedback is for learning. Verify AI-generated advice independently.</p>
            <p>
              Platform coins, XP, badges, and streak items are virtual learning incentives
              with no monetary or cash value.
            </p>
            <p>
              Automated submission farming, sandbox abuse, or attempts to access restricted
              test cases violate platform rules and result in account suspension.
            </p>
            <p>PDF text extraction uses PDF.js, Copyright 2024 Mozilla Foundation. <a className="underline" href="/notices/pdfjs-license.txt">Apache License 2.0</a></p>
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

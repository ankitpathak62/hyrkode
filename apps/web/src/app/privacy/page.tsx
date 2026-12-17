import { PublicShell } from '@/components/layout/public-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
            <p>Hyrkode uses account details, session cookies and a browser identifier to provide sign-in, saved questions, learning progress and test results. Activity such as submissions and job bookmarks can be saved in the platform database.</p>
            <p>Interview files are read in your browser. Guided questions and answer checks run there too. If you enable AI, your interview settings, résumé text, submitted answers and previous questions go to our API and the configured provider for each turn. A router may forward these to a model provider. Their processing and retention policies apply.</p>
            <p>The interview feature keeps no recording or transcript in the Hyrkode database. Hands-free mode submits a transcript on a pause. Browser voice features may send audio or text to a speech service. Use typed answers and mute voice to avoid speech processing. Notes you download stay on your device until you remove them.</p>
            <p>Remove private contact details, confidential work information and identifiers before starting. Links to external jobs and career sites open services with their own privacy practices.</p>
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

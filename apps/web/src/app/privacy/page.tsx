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
            <p>
              PrepForge uses secure HTTPs-only cookies for session authentication, hashes
              passwords with Argon2id, and allows learners to control public vs private
              profile visibility.
            </p>
            <p>
              This website is 100% free for everyone and will remain free forever.
            </p>
            <p>
              We do not sell your data and we never will. We do not use your data for any
              purpose other than to provide you with the services you request.
            </p>
            <p>
              We use cookies to provide you with a better experience. By using our website,
              you agree to our use of cookies.
            </p>
            <p>
              If you have any query about our page you may ask in the post question tab for your query and with in 24 hours you will get your answer.  
            </p>
            <p>
              In case of any query you may also ask in our instagram page @sunfiresensei and we will get back to you as soon as possible.  
            </p>
            <p>
              Note: We do not store any of your personal information. Your data stored as long as you are a user of our website.  
            </p>
            <p>
              
            </p>
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

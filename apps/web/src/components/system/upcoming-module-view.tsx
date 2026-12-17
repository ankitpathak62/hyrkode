import Link from 'next/link';
import { ArrowLeft, Layers } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function UpcomingModuleView({
  title,
  phaseLabel,
  description,
  capabilities,
}: {
  title: string;
  phaseLabel: string;
  description: string;
  capabilities: readonly string[];
}) {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="warning">{phaseLabel}</Badge>
              <Badge variant="outline">UI Shell Active</Badge>
            </div>
            <CardTitle className="mt-2 text-2xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Layers className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span>Scheduled Deliverables for This Module</span>
              </div>
              <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[var(--muted-foreground)] sm:grid-cols-2">
                {capabilities.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/dashboard">
                <Button>Open Dashboard Shell</Button>
              </Link>
              <Link href="/design-system">
                <Button variant="outline">Explore UI Design System</Button>
              </Link>
              <Link href="/">
                <Button variant="ghost">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back Home</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </PublicShell>
  );
}

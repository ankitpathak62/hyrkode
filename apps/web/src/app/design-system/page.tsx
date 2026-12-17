'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleText, setSampleText] = useState('');

  return (
    <AppShell
      title="UI Design System"
      subtitle="Phase 3 interactive component library, tokens, and responsive primitives"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Theme &amp; Typography</CardTitle>
                <CardDescription>
                  Plus Jakarta Sans headings, Inter body copy, and JetBrains Mono code tokens.
                </CardDescription>
              </div>
              <ThemeToggle />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge>Default</Badge>
              <Badge variant="success">Accepted · 14ms</Badge>
              <Badge variant="warning">Pending Review</Badge>
              <Badge variant="danger">Wrong Answer</Badge>
              <Badge variant="outline">Intermediate</Badge>
            </div>
            <p className="font-mono text-xs text-[var(--muted-foreground)]">
              Time Complexity: O(n log n) · Space Complexity: O(1)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Buttons &amp; Interactive Modal</CardTitle>
            <CardDescription>
              Touch-friendly controls (44px min height on mobile) with keyboard focus rings.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tabs &amp; Form Inputs</CardTitle>
            <CardDescription>
              Accessible tab switching (used in mobile Problem / Code / Results views) and inputs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="inputs">
              <TabsList>
                <TabsTrigger value="inputs">Form Inputs</TabsTrigger>
                <TabsTrigger value="loading">Loading Skeletons</TabsTrigger>
              </TabsList>
              <TabsContent value="inputs" className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ds-sample">Target Company or Topic</Label>
                  <Input
                    id="ds-sample"
                    value={sampleText}
                    onChange={(e) => setSampleText(e.target.value)}
                    placeholder="e.g., TCS NQT, Google SDE, Dynamic Programming"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ds-notes">Notes</Label>
                  <Textarea
                    id="ds-notes"
                    placeholder="Write study notes or custom stdin..."
                  />
                </div>
              </TabsContent>
              <TabsContent value="loading" className="space-y-3">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-24 w-full" />
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter>
            <span className="text-xs text-[var(--muted-foreground)]">
              Live value: {sampleText || 'None entered'}
            </span>
            <Button size="sm" variant="outline" onClick={() => setSampleText('')}>
              Clear
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal Dialog Primitive"
        description="Supports Escape key, backdrop dismiss, and responsive mobile bottom-sheet sizing."
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--muted-foreground)]">
            This shared dialog powers Quick Jump search, confirmation prompts, and submission previews.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

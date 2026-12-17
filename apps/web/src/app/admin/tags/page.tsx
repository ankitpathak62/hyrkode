'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Tag } from 'lucide-react';
import { useState } from 'react';
import { AdminShell, AdminToastBanner } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { apiFetch } from '@/lib/api-client';

export default function AdminTagsPage() {
  const queryClient = useQueryClient();
  const [fromTag, setFromTag] = useState('');
  const [toTag, setToTag] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const tagsQuery = useQuery({
    queryKey: ['admin-tags'],
    queryFn: () => apiFetch<{ data: Array<{ tag: string; count: number }> }>('/admin/tags'),
  });

  const renameMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ data: { updatedCount: number } }>('/admin/tags/rename', {
        method: 'POST',
        body: JSON.stringify({ from: fromTag, to: toTag }),
      }),
    onSuccess: (res) => {
      setToast({
        msg: `Renamed "${fromTag}" -> "${toTag}" across ${res.data.updatedCount} question(s).`,
        type: 'success',
      });
      setFromTag('');
      setToTag('');
      void queryClient.invalidateQueries({ queryKey: ['admin-tags'] });
    },
    onError: (err) =>
      setToast({ msg: err instanceof Error ? err.message : 'Rename failed', type: 'error' }),
  });

  const tags = tagsQuery.data?.data ?? [];

  return (
    <AdminShell
      title="Question Tags"
      subtitle="Inspect all discovery tags across questions and standardize names"
    >
      <div className="space-y-6">
        <AdminToastBanner
          message={toast?.msg ?? null}
          type={toast?.type}
          onClose={() => setToast(null)}
        />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rename or Merge Tag</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div>
              <Label htmlFor="tag-from">Existing Tag</Label>
              <Input
                id="tag-from"
                value={fromTag}
                onChange={(e) => setFromTag(e.target.value)}
                placeholder="Click a tag below or type name"
              />
            </div>
            <div>
              <Label htmlFor="tag-to">New Tag Name</Label>
              <Input
                id="tag-to"
                value={toTag}
                onChange={(e) => setToTag(e.target.value)}
                placeholder="Standardized tag name"
              />
            </div>
            <div className="flex items-end">
              <Button
                size="sm"
                disabled={!fromTag.trim() || !toTag.trim() || renameMutation.isPending}
                onClick={() => renameMutation.mutate()}
              >
                Apply Across Questions
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Question Tags ({tags.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {tags.map((item) => (
              <button
                key={item.tag}
                type="button"
                onClick={() => setFromTag(item.tag)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-medium hover:border-[var(--primary)] cursor-pointer"
              >
                <Tag className="h-3 w-3 text-[var(--primary)]" aria-hidden="true" />
                <span>{item.tag}</span>
                <Badge variant="outline" className="text-[10px]">
                  {item.count}
                </Badge>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}

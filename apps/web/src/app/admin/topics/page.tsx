'use client';

import { AdminOverview, AdminFilter, AdminMessage } from '@/components/admin/admin-overview';

import type { AdminTopicItemDto } from '@hyrkode/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, FolderTree, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminShell, AdminToastBanner } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

export default function AdminTopicsPage() {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Data Structures');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState('');
  const [icon, setIcon] = useState('Folder');
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState('100');

  const [deleteTarget, setDeleteTarget] = useState<AdminTopicItemDto | null>(null);
  const [reassignToId, setReassignToId] = useState('');

  const topicsQuery = useQuery({
    queryKey: ['admin-topics'],
    queryFn: () => apiFetch<{ data: AdminTopicItemDto[] }>('/admin/topics'),
  });

  const resetForm = () => {
    setEditId(null);
    setName('');
    setSlug('');
    setCategory('Data Structures');
    setDescription('');
    setParentId('');
    setIcon('Folder');
    setIsActive(true);
    setDisplayOrder('100');
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      apiFetch(editId ? `/admin/topics/${editId}` : '/admin/topics', {
        method: editId ? 'PUT' : 'POST',
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || undefined,
          category: category.trim(),
          description: description.trim() || null,
          parentId: parentId || null,
          icon: icon.trim() || null,
          isActive,
          displayOrder: Number(displayOrder) || 100,
        }),
      }),
    onSuccess: () => {
      setToast({
        msg: editId ? 'Topic updated cleanly.' : 'Created new topic cleanly.',
        type: 'success',
      });
      resetForm();
      void queryClient.invalidateQueries({ queryKey: ['admin-topics'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (err) =>
      setToast({ msg: err instanceof Error ? err.message : 'Failed to save topic', type: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, reassign }: { id: string; reassign?: string }) =>
      apiFetch(
        `/admin/topics/${id}${reassign ? `?reassignToTopicId=${encodeURIComponent(reassign)}` : ''}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      setToast({ msg: 'Topic deleted cleanly.', type: 'success' });
      setDeleteTarget(null);
      setReassignToId('');
      void queryClient.invalidateQueries({ queryKey: ['admin-topics'] });
    },
    onError: (err) =>
      setToast({ msg: err instanceof Error ? err.message : 'Could not delete topic', type: 'error' }),
  });

  const [search, setSearch] = useState('');
  const topics = topicsQuery.data?.data ?? [];
  const matches = topics.filter(t => [t.name, t.category, t.slug, t.parentName].join(' ').toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <AdminShell
      title="Topics & Hierarchy"
      subtitle="Organize questions by topic, category and parent topic."
    >
      <div className="space-y-6">
        <AdminToastBanner
          message={toast?.msg ?? null}
          type={toast?.type}
          onClose={() => setToast(null)}
        />

        <AdminOverview ready={!!topicsQuery.data} items={[
          ['All topics', topics.length, 'FolderTree'],
          ['Active topics', topics.filter(t => t.isActive).length, 'CircleCheck'],
          ['Subtopics', topics.filter(t => t.parentId).length, 'Layers'],
          ['Categories', new Set(topics.map(t => t.category)).size, 'BookOpen'],
        ]} />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {editId ? `Edit Topic: ${name}` : 'Add New Topic / Subtopic'}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label htmlFor="t-name">Topic Name</Label>
              <Input
                id="t-name"
                value={name}
                onChange={(e) => {
                  const v = e.target.value;
                  setName(v);
                  if (!editId) {
                    setSlug(v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
                  }
                }}
                placeholder="e.g., Dynamic Programming"
              />
            </div>
            <div>
              <Label htmlFor="t-slug">Topic Slug</Label>
              <Input
                id="t-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="dynamic-programming"
              />
            </div>
            <div>
              <Label htmlFor="t-cat">Category Group</Label>
              <Input
                id="t-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Data Structures / Languages / CS Core"
              />
            </div>
            <div>
              <Label htmlFor="t-parent">Parent Topic (Optional Hierarchy)</Label>
              <select
                id="t-parent"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
              >
                <option value="">None (Top-Level Topic)</option>
                {topics
                  .filter((t) => t.id !== editId)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <Label htmlFor="t-icon">Topic Icon Name</Label>
              <Input
                id="t-icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Code2 / Layers / Cpu"
              />
            </div>
            <div>
              <Label htmlFor="t-order">Display Order</Label>
              <Input
                id="t-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <Label htmlFor="t-desc">Description</Label>
              <Input
                id="t-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Concise description of concepts covered under this topic"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 font-medium sm:col-span-2 lg:col-span-3">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              <span>Active (selectable across Question &amp; Practice views)</span>
            </label>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <Button
                size="sm"
                disabled={!name.trim() || saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editId ? 'Update Topic' : 'Add Topic'}</span>
              </Button>
              {editId ? (
                <Button size="sm" variant="outline" onClick={resetForm}>
                  Cancel Edit
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <AdminFilter label="Topic directory" value={search} change={setSearch} count={matches.length} />
        {topicsQuery.isLoading ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : topicsQuery.isError || !matches.length ?
          <AdminMessage error={topicsQuery.isError} loading={false} retry={topicsQuery.refetch} empty={search ? undefined : 'No topics yet.'} /> : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matches.map((t) => (
              <Card key={t.id} className="pf-topic flex flex-col justify-between p-4">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <FolderTree className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                      <h3 className="truncate text-sm font-bold">{t.name}</h3>
                    </div>
                    <Badge variant={t.isActive ? 'success' : 'warning'}>
                      {t.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Slug: <code className="font-mono">{t.slug}</code> · {t.category}
                  </p>
                  {t.parentName ? (
                    <p className="text-[11px] text-[var(--primary)]">
                      Child of: {t.parentName}
                    </p>
                  ) : null}
                  {t.description ? (
                    <p className="line-clamp-2 text-xs text-[var(--muted-foreground)]">
                      {t.description}
                    </p>
                  ) : null}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                  <span className="font-semibold text-[var(--foreground)]">
                    {t.questionsCount} question{t.questionsCount === 1 ? '' : 's'}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost" aria-label={'Edit ' + t.name}
                      onClick={() => {
                        setEditId(t.id);
                        setName(t.name);
                        setSlug(t.slug);
                        setCategory(t.category);
                        setDescription(t.description ?? '');
                        setParentId(t.parentId ?? '');
                        setIcon(t.icon ?? 'Folder');
                        setIsActive(t.isActive);
                        setDisplayOrder(String(t.displayOrder));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setDeleteTarget(t);
                        setReassignToId('');
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title={`Delete Topic "${deleteTarget?.name ?? ''}"`}
          description="Prevent accidental loss of question associations by reassigning used topics before deletion."
        >
          <div className="space-y-4 text-xs">
            {deleteTarget && deleteTarget.questionsCount > 0 ? (
              <div className="space-y-2">
                <p className="font-medium text-amber-700 dark:text-amber-300">
                  {deleteTarget.questionsCount} question(s) are linked to this topic. Select a replacement topic to safely reassign them before deleting:
                </p>
                <select
                  aria-label="Replacement topic"
                  value={reassignToId}
                  onChange={(e) => setReassignToId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                >
                  <option value="">-- Choose Replacement Topic --</option>
                  {topics
                    .filter((t) => t.id !== deleteTarget.id)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.questionsCount} questions)
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <p>No questions reference this topic. Confirm deletion?</p>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={
                  deleteMutation.isPending ||
                  ((deleteTarget?.questionsCount ?? 0) > 0 && !reassignToId)
                }
                onClick={() => {
                  if (deleteTarget) {
                    deleteMutation.mutate({
                      id: deleteTarget.id,
                      reassign: reassignToId || undefined,
                    });
                  }
                }}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AdminShell>
  );
}

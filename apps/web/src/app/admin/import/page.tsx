'use client';

import type { BulkImportResponseDto } from '@prepforge/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileUp,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { AdminShell, AdminToastBanner } from '@/components/admin/admin-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { apiFetch } from '@/lib/api-client';

const SAMPLE_CSV = `title,statement,format,difficulty,categorySlug,companies,topics,tags,options,correctAnswer,explanation,status,sourceName,sourceType
"Binary Tree Level Order Traversal","Given the root of a binary tree, return the level order traversal of its nodes' values.","CODING","INTERMEDIATE","dsa","Google;Amazon;Microsoft","Trees","Frequently Asked;Placement Preparation","","","Use BFS with a queue to process level by level in O(n) time.","DRAFT","PrepForge Editorial","ADMIN_CREATED"
"HTTP Idempotent Methods","Which HTTP method is defined as safe and idempotent by RFC 9110?","MCQ","BEGINNER","cs-fundamentals","TCS;Infosys","Computer Networks","Important for Freshers","A:POST|B:GET|C:CONNECT|D:PATCH","B","GET requests are both safe and idempotent.","VERIFIED","PrepForge Editorial","ADMIN_CREATED"`;

const SAMPLE_JSON = JSON.stringify(
  [
    {
      title: 'Binary Search Pivot Lookup',
      statement: 'Find an element in a rotated sorted array in O(log n) time.',
      format: 'CODING',
      difficulty: 'INTERMEDIATE',
      categorySlug: 'dsa',
      companies: ['Google', 'Amazon', 'Adobe'],
      topics: ['Searching & Sorting'],
      tags: ['Frequently Asked', 'Interview Favorite'],
      explanation: 'At each midpoint check which half is sorted and narrow the bounds.',
      status: 'VERIFIED',
      sourceType: 'ADMIN_CREATED',
    },
  ],
  null,
  2,
);

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminBulkImportPage() {
  const queryClient = useQueryClient();
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [rawText, setRawText] = useState('');
  const [report, setReport] = useState<BulkImportResponseDto | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const importMutation = useMutation({
    mutationFn: ({ dryRun }: { dryRun: boolean }) =>
      apiFetch<{ data: BulkImportResponseDto }>('/admin/questions/import', {
        method: 'POST',
        body: JSON.stringify({
          format,
          data: rawText,
          dryRun,
        }),
      }),
    onSuccess: (res) => {
      setReport(res.data);
      if (res.data.dryRun) {
        setToast({
          msg: `Validated ${res.data.totalRows} row(s): ${res.data.validCount} valid, ${res.data.invalidCount} invalid.`,
          type: 'success',
        });
      } else {
        setToast({
          msg: `Imported ${res.data.importedCount} valid question(s). ${res.data.invalidCount} skipped due to validation/duplicate errors.`,
          type: 'success',
        });
        void queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
        void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      }
    },
    onError: (err) => {
      setToast({
        msg: err instanceof Error ? err.message : 'Bulk import failed',
        type: 'error',
      });
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.json')) setFormat('json');
    else setFormat('csv');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setRawText(reader.result);
    };
    reader.readAsText(file);
  };

  return (
    <AdminShell
      title="Bulk Import Questions"
      subtitle="Validate CSV or JSON question batches, check duplicates & company/topic tags, and safely import"
    >
      <div className="space-y-6">
        <AdminToastBanner
          message={toast?.msg ?? null}
          type={toast?.type}
          onClose={() => setToast(null)}
        />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Templates &amp; File Upload</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => downloadFile('prepforge-questions-template.csv', SAMPLE_CSV, 'text/csv')}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download CSV Template</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  downloadFile('prepforge-questions-template.json', SAMPLE_JSON, 'application/json')
                }
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download JSON Template</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFormat('csv');
                  setRawText(SAMPLE_CSV);
                }}
              >
                Load Sample CSV
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFormat('json');
                  setRawText(SAMPLE_JSON);
                }}
              >
                Load Sample JSON
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 font-medium hover:bg-[var(--muted)]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload .CSV or .JSON File</span>
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  className="sr-only"
                  onChange={handleFileUpload}
                />
              </label>

              <div className="flex items-center gap-2">
                <span>Format:</span>
                <button
                  type="button"
                  onClick={() => setFormat('csv')}
                  className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                    format === 'csv'
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)]'
                  }`}
                >
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('json')}
                  className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
                    format === 'json'
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)]'
                  }`}
                >
                  JSON
                </button>
              </div>
            </div>

            <Textarea
              rows={10}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste CSV or JSON question data here..."
              className="font-mono text-xs"
            />

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={!rawText.trim() || importMutation.isPending}
                onClick={() => importMutation.mutate({ dryRun: true })}
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Validate &amp; Preview</span>
              </Button>
              <Button
                disabled={!rawText.trim() || importMutation.isPending}
                onClick={() => importMutation.mutate({ dryRun: false })}
              >
                <span>Import Valid Questions</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {report ? (
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">
                Validation &amp; Import Report ({report.dryRun ? 'Preview Only' : 'Committed'})
              </CardTitle>
              {report.invalidCount > 0 ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    downloadFile(
                      'import-errors.json',
                      JSON.stringify(
                        report.rows.filter((r) => !r.valid),
                        null,
                        2,
                      ),
                      'application/json',
                    )
                  }
                >
                  Download Error Report
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-[var(--border)] p-3">
                  <p className="text-[var(--muted-foreground)]">Total Rows</p>
                  <p className="text-lg font-bold">{report.totalRows}</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] p-3">
                  <p className="text-[var(--muted-foreground)]">Valid Rows</p>
                  <p className="text-lg font-bold text-emerald-600">{report.validCount}</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] p-3">
                  <p className="text-[var(--muted-foreground)]">Duplicates</p>
                  <p className="text-lg font-bold text-amber-600">{report.duplicateCount}</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] p-3">
                  <p className="text-[var(--muted-foreground)]">Imported</p>
                  <p className="text-lg font-bold text-[var(--primary)]">{report.importedCount}</p>
                </div>
              </div>

              <div className="space-y-2">
                {report.rows.map((row) => (
                  <div
                    key={row.rowNumber}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border)] p-3 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold">
                        Row #{row.rowNumber}: {row.title}
                      </p>
                      {row.errors.length > 0 ? (
                        <p className="text-red-600">{row.errors.join(' · ')}</p>
                      ) : row.normalizedPayload ? (
                        <p className="text-[var(--muted-foreground)]">
                          Companies: {row.normalizedPayload.companySlugs.join(', ') || 'None'} · Format:{' '}
                          {row.normalizedPayload.format}
                        </p>
                      ) : null}
                    </div>
                    <Badge variant={row.valid ? 'success' : 'warning'}>
                      {row.valid ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          {row.duplicate ? 'Duplicate' : 'Invalid'}
                        </span>
                      )}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </AdminShell>
  );
}

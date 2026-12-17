'use client';

import {
  BUSINESS_MODEL_OPTIONS,
  COMPANY_TYPE_OPTIONS,
  ContentType,
  DifficultyLevel,
  HIRING_TYPE_OPTIONS,
  INDUSTRY_OPTIONS,
  VerificationStatus,
  type AdminCompanyLogoItem,
} from '@prepforge/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { AdminShell } from '@/components/admin/admin-shell';
import { DIFFICULTY_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface CompanyFormState {
  isNew: boolean;
  slug: string;
  name: string;
  aliasesText: string;
  category: string;
  industry: string;
  companyType: string;
  companyTypes: string[];
  businessModels: string[];
  industries: string[];
  hiringTypes: string[];
  websiteUrl: string;
  websiteDomain: string;
  tagline: string;
  overview: string;
  hiringRolesText: string;
  difficulty: DifficultyLevel;
  brandColor: string;
  isPublished: boolean;
  logoUrl: string | null;
}

const EMPTY_FORM: CompanyFormState = {
  isNew: true,
  slug: '',
  name: '',
  aliasesText: '',
  category: 'Product-Based Companies',
  industry: 'IT & Software',
  companyType: 'MNC',
  companyTypes: ['MNC'],
  businessModels: ['Product-Based'],
  industries: ['IT & Software'],
  hiringTypes: ['Fresher Hiring', 'Experienced Hiring', 'Coding-Focused Companies'],
  websiteUrl: '',
  websiteDomain: '',
  tagline: '',
  overview: '',
  hiringRolesText: 'Software Engineer, Backend Engineer',
  difficulty: DifficultyLevel.INTERMEDIATE,
  brandColor: '#2563EB',
  isPublished: true,
  logoUrl: null,
};

function AdminCompanyDirectoryConsole() {
  const queryClient = useQueryClient();
  const [failuresOnly, setFailuresOnly] = useState(false);
  const [inactiveOnly, setInactiveOnly] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [fetchModalSlug, setFetchModalSlug] = useState<string | null>(null);
  const [fetchDomain, setFetchDomain] = useState('');
  const [fetchImageUrl, setFetchImageUrl] = useState('');
  const [fetchSourceLabel, setFetchSourceLabel] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<CompanyFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminCompanyLogoItem | null>(null);

  const companiesQuery = useQuery({
    queryKey: ['admin-company-logos', failuresOnly],
    queryFn: () =>
      apiFetch<{ data: AdminCompanyLogoItem[] }>(
        `/admin/companies?failuresOnly=${failuresOnly ? 'true' : 'false'}`,
      ),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-company-logos'] });
    void queryClient.invalidateQueries({ queryKey: ['companies-list'] });
    void queryClient.invalidateQueries({ queryKey: ['company-filters-meta'] });
    void queryClient.invalidateQueries({ queryKey: ['company-categories'] });
  };

  const fetchMutation = useMutation({
    mutationFn: ({
      slug,
      domain,
      imageUrl,
      logoSource,
    }: {
      slug: string;
      domain?: string;
      imageUrl?: string;
      logoSource?: string;
    }) =>
      apiFetch(`/admin/companies/${slug}/logo/fetch`, {
        method: 'POST',
        body: JSON.stringify({
          ...(domain?.trim() ? { domain: domain.trim() } : {}),
          ...(imageUrl?.trim() ? { imageUrl: imageUrl.trim() } : {}),
          ...(logoSource?.trim() ? { logoSource: logoSource.trim() } : {}),
          verify: true,
        }),
      }),
    onSuccess: (_res, vars) => {
      setErrorMsg(null);
      setFeedback(`Updated and verified logo for "${vars.slug}".`);
      setFetchModalSlug(null);
      setFetchDomain('');
      setFetchImageUrl('');
      setFetchSourceLabel('');
      refresh();
    },
    onError: (err) => {
      setFeedback(null);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to fetch company logo');
      refresh();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: ({
      slug,
      filename,
      mimeType,
      base64Data,
      websiteDomain,
    }: {
      slug: string;
      filename: string;
      mimeType: 'image/svg+xml' | 'image/png' | 'image/webp';
      base64Data: string;
      websiteDomain?: string | null;
    }) =>
      apiFetch(`/admin/companies/${slug}/logo/upload`, {
        method: 'POST',
        body: JSON.stringify({
          filename,
          mimeType,
          base64Data,
          logoSource: `Admin Verified Upload (${filename})`,
          ...(websiteDomain ? { websiteDomain } : {}),
          verify: true,
        }),
      }),
    onSuccess: (_res, vars) => {
      setErrorMsg(null);
      setFeedback(`Uploaded and verified "${vars.filename}" for ${vars.slug}.`);
      refresh();
    },
    onError: (err) => {
      setFeedback(null);
      setErrorMsg(err instanceof Error ? err.message : 'Logo upload failed');
    },
  });

  const verifyMutation = useMutation({
    mutationFn: ({ slug, logoVerified }: { slug: string; logoVerified: boolean }) =>
      apiFetch(`/admin/companies/${slug}/logo/verify`, {
        method: 'PUT',
        body: JSON.stringify({ logoVerified }),
      }),
    onSuccess: () => {
      setErrorMsg(null);
      setFeedback('Logo verification status updated.');
      refresh();
    },
    onError: (err) => {
      setFeedback(null);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update verification');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (slug: string) =>
      apiFetch(`/admin/companies/${slug}/logo`, { method: 'DELETE' }),
    onSuccess: (_res, slug) => {
      setErrorMsg(null);
      setFeedback(`Removed stored logo for "${slug}".`);
      refresh();
    },
    onError: (err) => {
      setFeedback(null);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove logo');
    },
  });

  const deleteCompanyMutation = useMutation({
    mutationFn: (slug: string) =>
      apiFetch(`/admin/companies/${slug}`, { method: 'DELETE' }),
    onSuccess: (_res, slug) => {
      setErrorMsg(null);
      setFeedback(`Deleted company "${slug}". Linked questions remain intact.`);
      setDeleteTarget(null);
      refresh();
    },
    onError: (err) => {
      setFeedback(null);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete company');
      setDeleteTarget(null);
    },
  });

  const saveCompanyMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch(form.isNew ? '/admin/companies' : `/admin/companies/${form.slug}`, {
        method: form.isNew ? 'POST' : 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setErrorMsg(null);
      setFeedback(
        form.isNew
          ? `Added "${form.name}" to company directory.`
          : `Saved classification and metadata updates for "${form.name}".`,
      );
      setEditorOpen(false);
      refresh();
    },
    onError: (err) => {
      setFeedback(null);
      setErrorMsg(err instanceof Error ? err.message : 'Could not save company');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (company: AdminCompanyLogoItem) =>
      apiFetch(`/admin/companies/${company.slug}`, {
        method: 'PUT',
        body: JSON.stringify({
          slug: company.slug,
          name: company.name,
          aliases: company.aliases ?? [],
          category: company.category,
          industry: company.industry,
          companyType: company.companyType ?? 'MNC',
          companyTypes: company.companyTypes ?? [],
          businessModels: company.businessModels ?? [],
          industries: company.industries ?? [],
          hiringTypes: company.hiringTypes ?? [],
          tagline: company.tagline ?? undefined,
          websiteUrl: company.websiteUrl ?? undefined,
          websiteDomain: company.websiteDomain ?? undefined,
          hiringRoles: company.hiringRoles ?? [],
          difficulty: company.difficulty ?? DifficultyLevel.INTERMEDIATE,
          overview:
            company.overview ??
            `${company.name} technical placement preparation and hiring overview.`,
          contentType: ContentType.OFFICIAL,
          verificationStatus: VerificationStatus.VERIFIED,
          isPublished: !(company.isPublished ?? true),
        }),
      }),
    onSuccess: (_r, company) => {
      setErrorMsg(null);
      setFeedback(
        `${company.name} is now ${company.isPublished === false ? 'active' : 'hidden'} in directory.`,
      );
      refresh();
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to toggle active state');
    },
  });

  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditModal = (company: AdminCompanyLogoItem) => {
    setForm({
      isNew: false,
      slug: company.slug,
      name: company.name,
      aliasesText: (company.aliases ?? []).join(', '),
      category: company.category,
      industry: company.industry,
      companyType: company.companyType ?? 'MNC',
      companyTypes: company.companyTypes?.length
        ? company.companyTypes
        : [company.companyType ?? 'MNC'],
      businessModels: company.businessModels ?? [],
      industries: company.industries?.length
        ? company.industries
        : [company.industry],
      hiringTypes: company.hiringTypes ?? [],
      websiteUrl: company.websiteUrl ?? '',
      websiteDomain: company.websiteDomain ?? '',
      tagline: company.tagline ?? '',
      overview:
        company.overview ??
        `${company.name} placement and engineering preparation resources.`,
      hiringRolesText: (company.hiringRoles ?? []).join(', '),
      difficulty: company.difficulty ?? DifficultyLevel.INTERMEDIATE,
      brandColor: company.brandColor ?? '#2563EB',
      isPublished: company.isPublished ?? true,
      logoUrl: company.logoUrl,
    });
    setEditorOpen(true);
  };

  const toggleFormArray = (
    key: 'companyTypes' | 'businessModels' | 'industries' | 'hiringTypes',
    val: string,
  ) => {
    setForm((prev) => {
      const exists = prev[key].includes(val);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((x) => x !== val) : [...prev[key], val],
      };
    });
  };

  const handleSaveCompany = () => {
    const aliases = form.aliasesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const hiringRoles = form.hiringRolesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    saveCompanyMutation.mutate({
      slug: form.slug.trim().toLowerCase(),
      name: form.name.trim(),
      aliases,
      category: form.category.trim(),
      industry: form.industries[0] ?? form.industry.trim(),
      companyType: form.companyType,
      companyTypes: form.companyTypes.length ? form.companyTypes : [form.companyType],
      businessModels: form.businessModels,
      industries: form.industries.length ? form.industries : [form.industry],
      hiringTypes: form.hiringTypes,
      websiteUrl: form.websiteUrl.trim() || undefined,
      websiteDomain: form.websiteDomain.trim() || undefined,
      tagline: form.tagline.trim() || undefined,
      overview: form.overview.trim(),
      hiringRoles,
      difficulty: form.difficulty,
      brandColor: form.brandColor,
      contentType: ContentType.OFFICIAL,
      verificationStatus: VerificationStatus.VERIFIED,
      isPublished: form.isPublished,
    });
  };

  const handleFileSelected = (
    company: AdminCompanyLogoItem,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const mimeType =
      file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')
        ? 'image/svg+xml'
        : file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')
          ? 'image/png'
          : file.type === 'image/webp' || file.name.toLowerCase().endsWith('.webp')
            ? 'image/webp'
            : null;

    if (!mimeType) {
      setErrorMsg('Only SVG, PNG, or WebP logo files are accepted.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      uploadMutation.mutate({
        slug: company.slug,
        filename: file.name,
        mimeType,
        base64Data: result,
        websiteDomain: company.websiteDomain,
      });
    };
    reader.readAsDataURL(file);
  };

  const allCompanies = companiesQuery.data?.data ?? [];
  const qLower = searchText.trim().toLowerCase();
  const visibleCompanies = allCompanies.filter((c) => {
    if (inactiveOnly && c.isPublished !== false) return false;
    if (!qLower) return true;
    return (
      c.name.toLowerCase().includes(qLower) ||
      c.slug.toLowerCase().includes(qLower) ||
      c.industry.toLowerCase().includes(qLower) ||
      (c.aliases ?? []).some((a) => a.toLowerCase().includes(qLower))
    );
  });

  const verifiedCount = allCompanies.filter((c) => c.logoVerified && c.logoUrl).length;
  const activeCount = allCompanies.filter((c) => c.isPublished !== false).length;
  const issueCount = allCompanies.filter(
    (c) => !c.logoUrl || !c.logoVerified || Boolean(c.logoFetchError),
  ).length;

  return (
    <div className="space-y-6">
      {feedback ? (
        <Card className="border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        </Card>
      ) : null}

      {errorMsg ? (
        <Card className="border-red-200 bg-red-50/70 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Total Directory</p>
          <p className="mt-1 text-2xl font-bold">{allCompanies.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Active / Published</p>
          <p className="mt-1 text-2xl font-bold text-[var(--primary)]">{activeCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Verified Official Logos</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{verifiedCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Pending Logo Review</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{issueCount}</p>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
            aria-hidden="true"
          />
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Filter admin companies by name, alias, slug..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={!failuresOnly && !inactiveOnly ? 'primary' : 'outline'}
            onClick={() => {
              setFailuresOnly(false);
              setInactiveOnly(false);
            }}
          >
            All ({allCompanies.length})
          </Button>
          <Button
            size="sm"
            variant={failuresOnly ? 'primary' : 'outline'}
            onClick={() => {
              setFailuresOnly((v) => !v);
              setInactiveOnly(false);
            }}
          >
            Pending Logos ({issueCount})
          </Button>
          <Button
            size="sm"
            variant={inactiveOnly ? 'primary' : 'outline'}
            onClick={() => {
              setInactiveOnly((v) => !v);
              setFailuresOnly(false);
            }}
          >
            Inactive
          </Button>
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Company</span>
          </Button>
        </div>
      </div>

      {fetchModalSlug ? (
        <Card className="border-[var(--primary)]/40">
          <CardHeader>
            <CardTitle className="text-base">
              Fetch / Update Official Logo for{' '}
              <span className="text-[var(--primary)]">{fetchModalSlug}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="fetch-domain">Company Domain</Label>
              <Input
                id="fetch-domain"
                value={fetchDomain}
                onChange={(e) => setFetchDomain(e.target.value)}
                placeholder="e.g., tcs.com"
              />
            </div>
            <div>
              <Label htmlFor="fetch-img-url">Direct HTTPS Image / SVG URL (Optional)</Label>
              <Input
                id="fetch-img-url"
                value={fetchImageUrl}
                onChange={(e) => setFetchImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div>
              <Label htmlFor="fetch-source-label">Source Attribution (Optional)</Label>
              <Input
                id="fetch-source-label"
                value={fetchSourceLabel}
                onChange={(e) => setFetchSourceLabel(e.target.value)}
                placeholder="Official Press Kit / Wikimedia Commons"
              />
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-3">
              <Button
                size="sm"
                disabled={fetchMutation.isPending}
                onClick={() =>
                  fetchMutation.mutate({
                    slug: fetchModalSlug,
                    domain: fetchDomain,
                    imageUrl: fetchImageUrl,
                    logoSource: fetchSourceLabel,
                  })
                }
              >
                {fetchMutation.isPending ? 'Fetching & Sanitizing...' : 'Fetch & Verify Logo'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setFetchModalSlug(null)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {companiesQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : visibleCompanies.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          No company directory records match the current filter.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleCompanies.map((company) => (
            <Card key={company.id}>
              <CardContent className="flex flex-col gap-3 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <CompanyBadge
                      name={company.name}
                      brandColor={company.brandColor}
                      logoUrl={company.logoUrl}
                      size="md"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-bold">{company.name}</h3>
                        <Badge
                          variant={company.isPublished !== false ? 'success' : 'warning'}
                        >
                          {company.isPublished !== false ? 'Active' : 'Hidden'}
                        </Badge>
                        <Badge
                          variant={company.logoVerified && company.logoUrl ? 'success' : 'warning'}
                        >
                          {company.logoVerified && company.logoUrl ? 'Logo Verified' : 'Pending Logo'}
                        </Badge>
                        {company.logoFormat ? (
                          <Badge variant="outline">{company.logoFormat.toUpperCase()}</Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-[var(--muted-foreground)]">
                        {company.companyType ?? 'MNC'} · {company.industry} ·{' '}
                        {company.websiteDomain ?? 'no-domain'}
                      </p>
                      <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                        Models: {(company.businessModels ?? []).join(', ') || 'None'}
                      </p>
                      <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                        Source: {company.logoSource ?? 'None'}
                      </p>
                      {company.logoFetchError ? (
                        <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                          Last Error: {company.logoFetchError}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-2.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditModal(company)}
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit Info</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={toggleActiveMutation.isPending}
                    onClick={() => toggleActiveMutation.mutate(company)}
                    title={company.isPublished !== false ? 'Deactivate / Hide' : 'Activate / Publish'}
                  >
                    {company.isPublished !== false ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{company.isPublished !== false ? 'Hide' : 'Show'}</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setFetchModalSlug(company.slug);
                      setFetchDomain(company.websiteDomain ?? '');
                      setFetchImageUrl('');
                      setFetchSourceLabel(company.logoSource ?? '');
                    }}
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Fetch/URL</span>
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={fetchMutation.isPending}
                    onClick={() =>
                      fetchMutation.mutate({
                        slug: company.slug,
                        domain: company.websiteDomain ?? undefined,
                      })
                    }
                    title="Re-fetch official asset now"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>

                  <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-medium hover:bg-[var(--muted)]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept=".svg,.png,.webp,image/svg+xml,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => handleFileSelected(company, e)}
                    />
                  </label>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!company.logoUrl || verifyMutation.isPending}
                    onClick={() =>
                      verifyMutation.mutate({
                        slug: company.slug,
                        logoVerified: !company.logoVerified,
                      })
                    }
                    title={company.logoVerified ? 'Mark unverified' : 'Mark verified'}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>

                  {company.logoUrl ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={removeMutation.isPending}
                      onClick={() => removeMutation.mutate(company.slug)}
                      title="Remove logo"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    </Button>
                  ) : null}

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={deleteCompanyMutation.isPending}
                    onClick={() => setDeleteTarget(company)}
                    title="Delete company"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Company Classification + Live Card Preview Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={form.isNew ? 'Add New Company' : `Edit ${form.name}`}
        description="Configure official metadata, multi-select classifications, aliases, and visibility."
        className="max-w-3xl"
      >
        <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1 text-xs">
          {/* Live Company Card Preview */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
              Live Directory Card Preview
            </p>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
              <div className="flex items-center gap-3">
                <CompanyBadge
                  name={form.name || 'Company'}
                  brandColor={form.brandColor}
                  logoUrl={form.logoUrl}
                  size="md"
                />
                <div>
                  <p className="text-sm font-bold">{form.name || 'Company Name'}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {form.industries[0] ?? form.industry}
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Badge variant="outline">{form.companyType}</Badge>
                <Badge variant="default">{DIFFICULTY_LABELS[form.difficulty]}</Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ed-name">Company Name</Label>
              <Input
                id="ed-name"
                value={form.name}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: v,
                    slug: prev.isNew
                      ? v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
                      : prev.slug,
                  }));
                }}
              />
            </div>
            <div>
              <Label htmlFor="ed-slug">Slug</Label>
              <Input
                id="ed-slug"
                disabled={!form.isNew}
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="ed-aliases">Aliases (comma-separated)</Label>
              <Input
                id="ed-aliases"
                value={form.aliasesText}
                onChange={(e) => setForm((p) => ({ ...p, aliasesText: e.target.value }))}
                placeholder="e.g., Alphabet, Google LLC"
              />
            </div>
            <div>
              <Label htmlFor="ed-web">Official Website URL</Label>
              <Input
                id="ed-web"
                value={form.websiteUrl}
                onChange={(e) => setForm((p) => ({ ...p, websiteUrl: e.target.value }))}
                placeholder="https://www.company.com"
              />
            </div>
            <div>
              <Label htmlFor="ed-cat">Primary Category</Label>
              <Input
                id="ed-cat"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="ed-ctype">Primary Company Type</Label>
              <select
                id="ed-ctype"
                value={form.companyType}
                onChange={(e) => setForm((p) => ({ ...p, companyType: e.target.value }))}
                className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
              >
                {COMPANY_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="ed-diff">Preparation Difficulty</Label>
              <select
                id="ed-diff"
                value={form.difficulty}
                onChange={(e) =>
                  setForm((p) => ({ ...p, difficulty: e.target.value as DifficultyLevel }))
                }
                className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
              >
                <option value={DifficultyLevel.BEGINNER}>Easy</option>
                <option value={DifficultyLevel.INTERMEDIATE}>Medium</option>
                <option value={DifficultyLevel.ADVANCED}>Hard</option>
              </select>
            </div>
            <div>
              <Label htmlFor="ed-roles">Hiring Roles (comma-separated)</Label>
              <Input
                id="ed-roles"
                value={form.hiringRolesText}
                onChange={(e) => setForm((p) => ({ ...p, hiringRolesText: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ed-tagline">Tagline</Label>
              <Input
                id="ed-tagline"
                value={form.tagline}
                onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ed-overview">Overview Description (min 10 chars)</Label>
              <Input
                id="ed-overview"
                value={form.overview}
                onChange={(e) => setForm((p) => ({ ...p, overview: e.target.value }))}
              />
            </div>
          </div>

          {[
            { label: 'Company Types (Multi-Select)', key: 'companyTypes' as const, opts: COMPANY_TYPE_OPTIONS },
            { label: 'Business Models (Multi-Select)', key: 'businessModels' as const, opts: BUSINESS_MODEL_OPTIONS },
            { label: 'Industries (Multi-Select)', key: 'industries' as const, opts: INDUSTRY_OPTIONS },
            { label: 'Hiring & Prep Focus (Multi-Select)', key: 'hiringTypes' as const, opts: HIRING_TYPE_OPTIONS },
          ].map((sec) => (
            <div key={sec.key} className="space-y-1.5">
              <p className="font-semibold">{sec.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {sec.opts.map((opt) => {
                  const active = form[sec.key].includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleFormArray(sec.key, opt)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 text-[11px] transition cursor-pointer',
                        active
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : 'border-[var(--border)] bg-[var(--background)]',
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <label className="flex cursor-pointer items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            <span>Active &amp; visible in public directory and search</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={
                saveCompanyMutation.isPending ||
                !form.name.trim() ||
                !form.slug.trim() ||
                form.overview.trim().length < 10
              }
              onClick={handleSaveCompany}
            >
              {saveCompanyMutation.isPending ? 'Saving...' : 'Save Company'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Safe Delete Company Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : 'Delete Company'}
        description="Relationship check & safe cascade behavior"
      >
        <div className="space-y-4 text-sm">
          <p className="text-[var(--muted-foreground)]">
            Removing <strong>{deleteTarget?.name}</strong> unlinks its company tag from existing
            questions without deleting any questions from the Practice Bank.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteCompanyMutation.isPending}
              onClick={() => {
                if (deleteTarget) deleteCompanyMutation.mutate(deleteTarget.slug);
              }}
            >
              {deleteCompanyMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function AdminCompaniesPage() {
  return (
    <AdminShell
      title="Admin Company Directory"
      subtitle="Manage classifications, aliases, business models, industries, official logos, and directory visibility"
    >
      <AdminCompanyDirectoryConsole />
    </AdminShell>
  );
}

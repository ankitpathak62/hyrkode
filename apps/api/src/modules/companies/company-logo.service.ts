import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import dns from 'node:dns/promises';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import type {
  AdminCompanyLogoItem,
  FetchCompanyLogoInput,
  UploadCompanyLogoInput,
  VerifyCompanyLogoInput,
} from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
const USER_AGENT =
  'PrepForgeLogoSync/1.0 (https://prepforge.local; placement-prep-assets)';

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const a = parts[0] ?? 0;
    const b = parts[1] ?? 0;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    return (
      normalized === '::' ||
      normalized === '::1' ||
      normalized.startsWith('fe80:') ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('::ffff:127.') ||
      normalized.startsWith('::ffff:10.') ||
      normalized.startsWith('::ffff:169.254.') ||
      normalized.startsWith('::ffff:192.168.')
    );
  }
  return true;
}

@Injectable()
export class CompanyLogoService {
  private readonly logger = new Logger(CompanyLogoService.name);

  constructor(private readonly prisma: PrismaService) {}

  getLogosDirectory(): string {
    const cwd = process.cwd();
    if (cwd.endsWith(`${path.sep}apps${path.sep}api`)) {
      return path.resolve(cwd, '../web/public/logos/companies');
    }
    return path.resolve(cwd, 'apps/web/public/logos/companies');
  }

  sanitizeSvg(svgText: string): string {
    const trimmed = svgText.trim();
    const svgStart = trimmed.indexOf('<svg');
    if (svgStart === -1) {
      throw new BadRequestException('Invalid SVG asset: missing <svg root element');
    }

    let clean = trimmed
      .slice(svgStart)
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(
        /<foreignObject\b[^<]*(?:(?!<\/foreignObject>)<[^<]*)*<\/foreignObject>/gi,
        '',
      )
      .replace(/<(iframe|object|embed)\b[^<]*(?:(?!<\/\1>)<[^<]*)*<\/\1>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(?:javascript|vbscript):/gi, 'blocked:');

    if (!clean.includes('</svg>')) {
      throw new BadRequestException('Malformed SVG asset: missing </svg> closing tag');
    }

    // Ensure responsive scaling in <img> containers when official SVG omits viewBox
    const openTagEnd = clean.indexOf('>');
    if (openTagEnd !== -1) {
      const openTag = clean.slice(0, openTagEnd + 1);
      if (!/\bviewBox\s*=/i.test(openTag)) {
        const wMatch = openTag.match(/\bwidth\s*=\s*["']([0-9.]+)(?:px)?["']/i);
        const hMatch = openTag.match(/\bheight\s*=\s*["']([0-9.]+)(?:px)?["']/i);
        if (wMatch && hMatch) {
          const updatedTag = `${openTag.slice(0, -1)} viewBox="0 0 ${wMatch[1]} ${hMatch[1]}">`;
          clean = updatedTag + clean.slice(openTagEnd + 1);
        }
      }
    }

    return clean;
  }

  detectAndValidateAsset(
    buffer: Buffer,
    contentType?: string,
  ): { format: 'svg' | 'png' | 'webp'; normalizedBuffer: Buffer } {
    if (!buffer.length || buffer.length < 40) {
      throw new BadRequestException('Logo asset is empty or too small');
    }
    if (buffer.length > MAX_LOGO_BYTES) {
      throw new BadRequestException('Logo asset exceeds 2MB maximum size limit');
    }

    const headText = buffer.subarray(0, 600).toString('utf8').trimStart();
    if (/^(<!doctype\s+html|<html\b)/i.test(headText)) {
      throw new BadRequestException('URL returned HTML instead of an image asset');
    }

    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return { format: 'png', normalizedBuffer: buffer };
    }

    if (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return { format: 'webp', normalizedBuffer: buffer };
    }

    if (headText.includes('<svg') || (contentType && contentType.includes('svg'))) {
      const sanitized = this.sanitizeSvg(buffer.toString('utf8'));
      return {
        format: 'svg',
        normalizedBuffer: Buffer.from(sanitized, 'utf8'),
      };
    }

    throw new BadRequestException(
      'Unsupported or corrupted image format. Only verified SVG, PNG, or WebP assets are accepted.',
    );
  }

  async assertSafeExternalUrl(rawUrl: string): Promise<URL> {
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      throw new BadRequestException('Invalid URL provided');
    }

    if (parsed.protocol !== 'https:') {
      throw new BadRequestException('Only HTTPS external URLs are permitted');
    }

    const hostname = parsed.hostname.toLowerCase();
    if (
      !hostname ||
      hostname === 'localhost' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    ) {
      throw new BadRequestException('Blocked private or internal hostname');
    }

    if (net.isIP(hostname) && isPrivateOrReservedIp(hostname)) {
      throw new BadRequestException('Blocked private or loopback IP address');
    }

    try {
      const records = await dns.lookup(hostname, { all: true });
      if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
        throw new BadRequestException('Blocked private DNS resolution target');
      }
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      throw new BadRequestException(`Could not resolve domain hostname: ${hostname}`);
    }

    return parsed;
  }

  normalizeDomain(input: string): string {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed) {
      throw new BadRequestException('Domain cannot be empty');
    }
    const candidate = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const url = new URL(candidate);
    return url.hostname.replace(/^www\./, '');
  }

  private async writeLocalLogoFile(
    slug: string,
    format: 'svg' | 'png' | 'webp',
    content: Buffer,
  ): Promise<string> {
    const safeSlug = slug.replace(/[^a-z0-9-_]/gi, '');
    if (!safeSlug) {
      throw new BadRequestException('Invalid company slug');
    }

    const dir = this.getLogosDirectory();
    await fs.mkdir(dir, { recursive: true });

    const filename = `${safeSlug}.${format}`;
    await fs.writeFile(path.join(dir, filename), content);

    for (const ext of ['svg', 'png', 'webp'] as const) {
      if (ext !== format) {
        await fs.rm(path.join(dir, `${safeSlug}.${ext}`), { force: true });
      }
    }

    return `/logos/companies/${filename}`;
  }

  private async downloadSafeAsset(
    urlString: string,
    sourceLabel: string,
  ): Promise<{
    format: 'svg' | 'png' | 'webp';
    buffer: Buffer;
    sourceLabel: string;
  }> {
    const safeUrl = await this.assertSafeExternalUrl(urlString);
    const res = await fetch(safeUrl.toString(), {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'image/svg+xml,image/png,image/webp,image/*,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      throw new BadRequestException(`Failed to fetch logo asset (HTTP ${res.status})`);
    }

    if (res.url) {
      await this.assertSafeExternalUrl(res.url);
    }

    const contentType = res.headers.get('content-type') ?? undefined;
    const rawBuffer = Buffer.from(await res.arrayBuffer());
    const { format, normalizedBuffer } = this.detectAndValidateAsset(
      rawBuffer,
      contentType,
    );

    return {
      format,
      buffer: normalizedBuffer,
      sourceLabel,
    };
  }

  private async searchWikimediaLogo(companyName: string): Promise<{
    url: string;
    sourceLabel: string;
  } | null> {
    const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(`${companyName} logo svg`)}&srnamespace=6&srlimit=4&format=json`;
    const res = await fetch(searchUrl, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { search?: Array<{ title: string }> };
    };
    const hits = data.query?.search ?? [];

    for (const hit of hits) {
      if (!/\.(svg|png)$/i.test(hit.title)) continue;
      const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(hit.title)}&prop=imageinfo&iiprop=url&format=json`;
      const infoRes = await fetch(infoUrl, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!infoRes.ok) continue;
      const infoJson = (await infoRes.json()) as {
        query?: {
          pages?: Record<string, { missing?: string; imageinfo?: Array<{ url: string }> }>;
        };
      };
      const page = Object.values(infoJson.query?.pages ?? {})[0];
      const fileUrl = page?.imageinfo?.[0]?.url;
      if (fileUrl) {
        return {
          url: fileUrl,
          sourceLabel: `Wikimedia Commons (${hit.title})`,
        };
      }
    }
    return null;
  }

  private async extractSiteIconCandidates(domain: string): Promise<string[]> {
    const siteUrl = await this.assertSafeExternalUrl(`https://${domain}`);
    const res = await fetch(siteUrl.toString(), {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const base = res.url || siteUrl.toString();
    const matches = [
      ...html.matchAll(
        /<link[^>]+rel=["'][^"']*(?:apple-touch-icon|icon)[^"']*["'][^>]+href=["']([^"']+)["']/gi,
      ),
      ...html.matchAll(
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi,
      ),
    ];

    const out: string[] = [];
    for (const m of matches) {
      const href = m[1];
      if (!href) continue;
      try {
        const u = new URL(href, base);
        if (u.protocol === 'https:') out.push(u.toString());
      } catch {
        // skip invalid relative reference
      }
    }
    return out;
  }

  async fetchAndAttachLogo(
    slug: string,
    input: FetchCompanyLogoInput,
  ): Promise<AdminCompanyLogoItem> {
    const company = await this.prisma.company.findUnique({ where: { slug } });
    if (!company) {
      throw new NotFoundException(`Company "${slug}" not found`);
    }

    const domain = input.domain
      ? this.normalizeDomain(input.domain)
      : company.websiteDomain ??
        (company.websiteUrl ? this.normalizeDomain(company.websiteUrl) : null);

    try {
      let downloaded:
        | { format: 'svg' | 'png' | 'webp'; buffer: Buffer; sourceLabel: string }
        | null = null;

      if (input.imageUrl) {
        downloaded = await this.downloadSafeAsset(
          input.imageUrl,
          input.logoSource?.trim() || input.imageUrl,
        );
      } else {
        const commonsCandidate = await this.searchWikimediaLogo(company.name);
        if (commonsCandidate) {
          try {
            downloaded = await this.downloadSafeAsset(
              commonsCandidate.url,
              commonsCandidate.sourceLabel,
            );
          } catch (err) {
            this.logger.warn(
              `Wikimedia fetch fallback for ${slug}: ${err instanceof Error ? err.message : String(err)}`,
            );
          }
        }

        if (!downloaded && domain) {
          const siteIcons = await this.extractSiteIconCandidates(domain).catch(() => []);
          for (const iconUrl of siteIcons) {
            try {
              downloaded = await this.downloadSafeAsset(
                iconUrl,
                `Official Website (${domain})`,
              );
              break;
            } catch {
              // try next candidate
            }
          }
        }

        if (!downloaded && domain) {
          const s2Url = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
          downloaded = await this.downloadSafeAsset(
            s2Url,
            `Official Domain Favicon (${domain})`,
          );
        }
      }

      if (!downloaded) {
        throw new BadRequestException(
          'Could not locate a valid official logo asset for this company or domain',
        );
      }

      const localLogoUrl = await this.writeLocalLogoFile(
        company.slug,
        downloaded.format,
        downloaded.buffer,
      );

      const updated = await this.prisma.company.update({
        where: { id: company.id },
        data: {
          logoUrl: localLogoUrl,
          websiteDomain: domain,
          websiteUrl: company.websiteUrl ?? (domain ? `https://${domain}` : null),
          logoSource: (input.logoSource?.trim() || downloaded.sourceLabel).slice(0, 200),
          logoFormat: downloaded.format,
          logoVerified: input.verify ?? true,
          logoFetchError: null,
          lastVerifiedAt: input.verify !== false ? new Date() : company.lastVerifiedAt,
        },
      });

      return this.toAdminSummary(updated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Failed logo fetch for company "${slug}": ${msg}`);
      await this.prisma.company.update({
        where: { id: company.id },
        data: {
          logoVerified: false,
          logoFetchError: msg.slice(0, 500),
        },
      });
      throw err instanceof BadRequestException ? err : new BadRequestException(msg);
    }
  }

  async uploadLogo(
    slug: string,
    input: UploadCompanyLogoInput,
  ): Promise<AdminCompanyLogoItem> {
    const company = await this.prisma.company.findUnique({ where: { slug } });
    if (!company) {
      throw new NotFoundException(`Company "${slug}" not found`);
    }

    const base64Clean = input.base64Data.includes(',')
      ? input.base64Data.split(',').pop() ?? ''
      : input.base64Data;
    const decoded = Buffer.from(base64Clean, 'base64');
    const { format, normalizedBuffer } = this.detectAndValidateAsset(
      decoded,
      input.mimeType,
    );

    const expectedFormat =
      input.mimeType === 'image/svg+xml'
        ? 'svg'
        : input.mimeType === 'image/png'
          ? 'png'
          : 'webp';

    if (format !== expectedFormat) {
      throw new BadRequestException(
        `Uploaded file content (${format}) does not match declared MIME type (${input.mimeType})`,
      );
    }

    const localLogoUrl = await this.writeLocalLogoFile(
      company.slug,
      format,
      normalizedBuffer,
    );

    const normalizedDomain = input.websiteDomain
      ? this.normalizeDomain(input.websiteDomain)
      : company.websiteDomain;

    const updated = await this.prisma.company.update({
      where: { id: company.id },
      data: {
        logoUrl: localLogoUrl,
        websiteDomain: normalizedDomain,
        logoSource: input.logoSource.slice(0, 200),
        logoFormat: format,
        logoVerified: input.verify,
        logoFetchError: null,
        lastVerifiedAt: input.verify ? new Date() : company.lastVerifiedAt,
      },
    });

    return this.toAdminSummary(updated);
  }

  async verifyLogo(
    slug: string,
    input: VerifyCompanyLogoInput,
  ): Promise<AdminCompanyLogoItem> {
    const company = await this.prisma.company.findUnique({ where: { slug } });
    if (!company) {
      throw new NotFoundException(`Company "${slug}" not found`);
    }

    if (input.logoVerified && !company.logoUrl) {
      throw new BadRequestException('Cannot mark a missing logo as verified');
    }

    const updated = await this.prisma.company.update({
      where: { id: company.id },
      data: {
        logoVerified: input.logoVerified,
        logoSource: input.logoSource?.trim()
          ? input.logoSource.trim().slice(0, 200)
          : company.logoSource,
        websiteDomain: input.websiteDomain?.trim()
          ? this.normalizeDomain(input.websiteDomain)
          : company.websiteDomain,
        logoFetchError: input.logoVerified ? null : company.logoFetchError,
        lastVerifiedAt: input.logoVerified ? new Date() : company.lastVerifiedAt,
      },
    });

    return this.toAdminSummary(updated);
  }

  async removeLogo(slug: string): Promise<AdminCompanyLogoItem> {
    const company = await this.prisma.company.findUnique({ where: { slug } });
    if (!company) {
      throw new NotFoundException(`Company "${slug}" not found`);
    }

    const dir = this.getLogosDirectory();
    for (const ext of ['svg', 'png', 'webp']) {
      await fs.rm(path.join(dir, `${company.slug}.${ext}`), { force: true });
    }

    const updated = await this.prisma.company.update({
      where: { id: company.id },
      data: {
        logoUrl: null,
        logoSource: null,
        logoFormat: null,
        logoVerified: false,
        logoFetchError: null,
      },
    });

    return this.toAdminSummary(updated);
  }

  async listAdminLogos(failuresOnly = false): Promise<AdminCompanyLogoItem[]> {
    const rows = await this.prisma.company.findMany({
      where: failuresOnly
        ? {
            OR: [
              { logoUrl: null },
              { logoVerified: false },
              { logoFetchError: { not: null } },
            ],
          }
        : undefined,
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    });

    return rows.map((row) => this.toAdminSummary(row));
  }

  private toAdminSummary(row: {
    id: string;
    slug: string;
    name: string;
    aliases?: string[];
    category: string;
    industry: string;
    companyType?: string;
    companyTypes?: string[];
    businessModels?: string[];
    industries?: string[];
    hiringTypes?: string[];
    tagline?: string | null;
    overview?: string;
    hiringRoles?: string[];
    difficulty?: string;
    isPublished?: boolean;
    brandColor: string | null;
    logoUrl: string | null;
    websiteUrl: string | null;
    websiteDomain: string | null;
    logoSource: string | null;
    logoFormat: string | null;
    logoVerified: boolean;
    logoFetchError: string | null;
    lastVerifiedAt: Date | null;
    updatedAt: Date;
  }): AdminCompanyLogoItem {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      aliases: row.aliases ?? [],
      category: row.category,
      industry: row.industry,
      companyType: row.companyType ?? 'MNC',
      companyTypes: row.companyTypes ?? [],
      businessModels: row.businessModels ?? [],
      industries: row.industries ?? [],
      hiringTypes: row.hiringTypes ?? [],
      tagline: row.tagline ?? null,
      overview: row.overview,
      hiringRoles: row.hiringRoles ?? [],
      difficulty: row.difficulty as AdminCompanyLogoItem['difficulty'],
      isPublished: row.isPublished ?? true,
      brandColor: row.brandColor,
      logoUrl: row.logoUrl,
      websiteUrl: row.websiteUrl,
      websiteDomain: row.websiteDomain,
      logoSource: row.logoSource,
      logoFormat: row.logoFormat,
      logoVerified: row.logoVerified,
      logoFetchError: row.logoFetchError,
      lastVerifiedAt: row.lastVerifiedAt ? row.lastVerifiedAt.toISOString() : null,
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

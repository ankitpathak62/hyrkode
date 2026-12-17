import { BadRequestException, NotFoundException } from '@nestjs/common';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CompanyLogoService } from './company-logo.service';

describe('CompanyLogoService', () => {
  it('sanitizes SVG scripts, event handlers, foreignObject, and injects missing viewBox', () => {
    const service = new CompanyLogoService({} as PrismaService);
    const unsafeSvg = `
      <!-- banner -->
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" onload="alert(1)">
        <script>alert('xss')</script>
        <foreignObject><body onclick="evil()">bad</body></foreignObject>
        <a href="javascript:alert(2)"><rect width="120" height="40" fill="#2563EB" /></a>
      </svg>
    `;

    const clean = service.sanitizeSvg(unsafeSvg);
    expect(clean).toContain('viewBox="0 0 120 40"');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<foreignObject');
    expect(clean).not.toContain('onload=');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('<rect width="120" height="40" fill="#2563EB" />');
  });

  it('rejects HTML pages and validates PNG magic bytes cleanly', () => {
    const service = new CompanyLogoService({} as PrismaService);

    expect(() =>
      service.detectAndValidateAsset(
        Buffer.from('<!DOCTYPE html><html><body>Not Found</body></html>'.repeat(3)),
        'text/html',
      ),
    ).toThrow(BadRequestException);

    const pngHeader = Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      Buffer.alloc(64, 1),
    ]);
    const detected = service.detectAndValidateAsset(pngHeader, 'image/png');
    expect(detected.format).toBe('png');
  });

  it('blocks SSRF external URLs targeting HTTP, localhost, private IPv4, and metadata IPs', async () => {
    const service = new CompanyLogoService({} as PrismaService);

    await expect(
      service.assertSafeExternalUrl('http://example.com/logo.svg'),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.assertSafeExternalUrl('https://localhost/logo.svg'),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.assertSafeExternalUrl('https://127.0.0.1/logo.svg'),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.assertSafeExternalUrl('https://169.254.169.254/latest/meta-data/'),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.assertSafeExternalUrl('https://10.0.0.5/internal.png'),
    ).rejects.toThrow(BadRequestException);
  });

  it('uploads sanitized SVG logo locally, updates database metadata, and rejects MIME spoofing', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'prepforge-logos-'));
    const mockPrisma = {
      company: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'c1',
          slug: 'zoho',
          name: 'Zoho',
          websiteDomain: 'zoho.com',
          lastVerifiedAt: null,
        }),
        update: jest.fn().mockImplementation(async ({ data }) => ({
          id: 'c1',
          slug: 'zoho',
          name: 'Zoho',
          category: 'Product-Based Companies',
          industry: 'IT & Software',
          brandColor: '#2563EB',
          websiteUrl: 'https://www.zoho.com',
          lastVerifiedAt: data.lastVerifiedAt ?? null,
          updatedAt: new Date(),
          ...data,
        })),
      },
    } as unknown as PrismaService;

    const service = new CompanyLogoService(mockPrisma);
    jest.spyOn(service, 'getLogosDirectory').mockReturnValue(tmpDir);

    const svgPayload = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="30"><circle cx="15" cy="15" r="10"/></svg>',
    ).toString('base64');

    const result = await service.uploadLogo('zoho', {
      filename: 'zoho-brand.svg',
      mimeType: 'image/svg+xml',
      base64Data: `data:image/svg+xml;base64,${svgPayload}`,
      logoSource: 'Admin Verified Upload',
      verify: true,
    });

    expect(result.logoUrl).toBe('/logos/companies/zoho.svg');
    expect(result.logoFormat).toBe('svg');
    expect(result.logoVerified).toBe(true);
    const savedSvg = await fs.readFile(path.join(tmpDir, 'zoho.svg'), 'utf8');
    expect(savedSvg).toContain('viewBox="0 0 80 30"');

    // Spoofed PNG upload containing SVG should fail
    await expect(
      service.uploadLogo('zoho', {
        filename: 'spoof.png',
        mimeType: 'image/png',
        base64Data: svgPayload,
        logoSource: 'Spoof Attempt',
        verify: true,
      }),
    ).rejects.toThrow(BadRequestException);

    // Removing unknown company fails with NotFoundException
    (mockPrisma.company.findUnique as jest.Mock).mockResolvedValueOnce(null);
    await expect(service.removeLogo('missing-co')).rejects.toThrow(NotFoundException);

    await fs.rm(tmpDir, { recursive: true, force: true });
  });
});

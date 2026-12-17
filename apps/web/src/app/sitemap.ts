import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.WEB_URL ?? 'http://localhost:3000';
  return [
    { url: `${baseUrl}/jobs`, changeFrequency: 'daily', priority: 0.9 },
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];
}

import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.WEB_URL ?? 'http://localhost:3000';
  return [
    ...['companies', 'practice', 'coding', 'mock-tests', 'ai-interview', 'about', 'terms', 'privacy'].map(path => ({
      url: baseUrl + '/' + path,
    })),
    { url: `${baseUrl}/jobs`, changeFrequency: 'daily', priority: 0.9 },
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];
}

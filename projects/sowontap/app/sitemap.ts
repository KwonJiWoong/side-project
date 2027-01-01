import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

// 페이지를 더하면 여기에도 적어요 (검색에 알릴 주소 목록)
export default function sitemap(): MetadataRoute.Sitemap {
  const day = '2027-01-01';
  return [
    { url: 'https://sowontop.com/', lastModified: day, changeFrequency: 'weekly', priority: 1 },
    { url: 'https://sowontop.com/about/', lastModified: day, changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://sowontop.com/privacy/', lastModified: day, changeFrequency: 'yearly', priority: 0.2 },
    { url: 'https://sowontop.com/terms/', lastModified: day, changeFrequency: 'yearly', priority: 0.2 },
  ];
}

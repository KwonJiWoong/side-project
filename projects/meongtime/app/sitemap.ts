import type { MetadataRoute } from 'next';
import { UPDATED, urlFor, type DocPage } from '@/lib/site';

export const dynamic = 'force-static';

const PAGES: DocPage[] = ['', 'about/', 'privacy/', 'terms/'];

export default function sitemap(): MetadataRoute.Sitemap {
  return (['ko', 'en'] as const).flatMap((lang) =>
    PAGES.map((page) => ({
      url: urlFor(lang, page),
      lastModified: UPDATED,
      alternates: { languages: { ko: urlFor('ko', page), en: urlFor('en', page) } },
    })),
  );
}

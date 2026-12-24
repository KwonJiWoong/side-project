import type { Metadata } from 'next';
import { OG_IMAGE, SITE_NAME, pageUrl } from './site';

interface PageMeta {
  path: string;            // '/' 또는 '/list.html'
  title: string;           // <title> 전체
  description: string;
  ogTitle?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
}

/* 페이지마다 같은 모양의 메타 태그(설명 · 대표 주소 · 공유 미리보기)를 만든다 */
export function pageMeta({ path, title, description, ogTitle, ogType = 'website', noindex = false }: PageMeta): Metadata {
  const url = pageUrl(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      title: ogTitle ?? title,
      description,
      url,
      locale: 'ko_KR',
      images: [{ url: OG_IMAGE, width: 1200, height: 630 }]
    },
    twitter: { card: 'summary_large_image' }
  };
}

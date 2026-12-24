// ===== 페이지별 메타데이터 (검색 · 공유 미리보기) =====
import type { Metadata } from 'next';
import { dict } from './i18n';
import { SITE_URL, pathFor, type DocPage, type Lang } from './site';

export function buildMetadata(lang: Lang, page: DocPage, title: string, desc: string): Metadata {
  const t = dict[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description: desc,
    // 네이버 서치어드바이저 소유 확인 (지우지 않기)
    verification: { other: { 'naver-site-verification': '1d3a0a529a5f131296e456e37587268b567887d1' } },
    alternates: {
      canonical: pathFor(lang, page),
      languages: { ko: pathFor('ko', page), en: pathFor('en', page), 'x-default': pathFor('ko', page) },
    },
    openGraph: {
      type: 'website',
      siteName: t.site,
      title,
      description: desc,
      url: pathFor(lang, page),
      locale: lang === 'ko' ? 'ko_KR' : 'en_US',
      images: [{ url: `/images/og-${lang}.png`, width: 1200, height: 630, alt: t.ogAlt }],
    },
    twitter: { card: 'summary_large_image' },
    icons: { icon: '/images/favicon.svg', apple: '/images/icon-180.png' },
  };
}

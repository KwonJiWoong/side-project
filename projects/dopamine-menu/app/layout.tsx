import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import Sprite from '@/components/Sprite';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '@/styles/reset.css';
import '@/styles/common.css';
import '@/styles/style.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  icons: { icon: [{ url: '/images/favicon.svg', type: 'image/svg+xml' }], apple: '/images/icon-180.png' },
  manifest: '/manifest.webmanifest'
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#121214' }
  ]
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* 글꼴 (외부 CDN은 이것 하나) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
          integrity="sha384-ei/b2Mz3F5J8nqTvpKS89CkzDCuD7Cc+/F+OsaPUKItzHgLNKnGq3rjtYq/B7RnO"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip-link" href="#main">본문 바로가기</a>
        <Sprite />
        {children}
        {/* 방문 통계 · 광고 (설정은 각 파일 맨 위) */}
        <Script src="/js/analytics.js" strategy="afterInteractive" />
        <Script src="/js/ads.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}

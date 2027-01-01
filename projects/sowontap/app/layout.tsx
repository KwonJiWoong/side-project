import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../styles/reset.css';
import '../styles/common.css';
import '../styles/game.css';
import '../styles/doc.css';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#13201f' };

// 시험판 단계라 검색에 잡히지 않게 둠. 오픈할 때 풀기
export const metadata: Metadata = {
  title: '소원탑',
  description: '돌을 하나씩 올려 돌탑을 쌓고 소원을 비는 곳이에요.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Noto+Sans+KR:wght@400;500;700&display=swap" />
      </head>
      <body>
        {children}
        <Script src="/js/analytics.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}

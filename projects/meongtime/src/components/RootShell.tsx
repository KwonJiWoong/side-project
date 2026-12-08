// ===== 언어별 루트 레이아웃 공통 (html · head · 건너뛰기 링크) =====
import type { Viewport } from 'next';
import { dict } from '@/lib/i18n';
import type { Lang } from '@/lib/site';
import '../../styles/reset.css';
import '../../styles/common.css';
import '../../styles/style.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0e1014',
};

export default function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Noto+Sans+KR:wght@400;500;700&display=swap" />
        {/* 애드센스 승인 후 여기에 광고 스크립트 추가 */}
      </head>
      <body>
        <a className="skip-link" href="#main">{dict[lang].skip}</a>
        {children}
      </body>
    </html>
  );
}

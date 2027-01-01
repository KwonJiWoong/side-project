import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../styles/reset.css';
import '../styles/common.css';
import '../styles/game.css';
import '../styles/doc.css';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#13201f' };

// 2027-01-01 검색에 잡히게 풀었어요 (소개·약관·처리방침을 올린 뒤)
export const metadata: Metadata = {
  title: '소원탑 - 돌탑을 쌓고 소원을 비는 곳',
  description: '계곡 바위 위에 돌을 하나씩 올려 돌탑을 쌓고 소원을 빌어 두세요. 가입 없이 폰과 PC에서 바로 할 수 있어요.',
  alternates: { canonical: '/' },
  keywords: ['돌탑 쌓기', '소원 빌기', '힐링 게임', '소원탑', '마음 편해지는 게임'],
  metadataBase: new URL('https://sowontop.com'),
  // 네이버 서치어드바이저 소유 확인용. 지우면 확인이 풀려요
  verification: { other: { 'naver-site-verification': '9c6fd8caab76420cb408a496e67ac1eef03b081e' } },
  // 카톡 등에 주소를 붙였을 때 뜨는 미리보기 (public/og.png: 실제 밤 화면을 찍은 것)
  openGraph: { type: 'website', locale: 'ko_KR', url: '/', siteName: '소원탑', title: '소원탑', description: '돌을 하나씩 올려 돌탑을 쌓고 소원을 비는 곳이에요.', images: [{ url: '/og.png', width: 1200, height: 630, alt: '등불이 켜진 밤 계곡의 바위 위에 쌓인 돌탑' }] },
  twitter: { card: 'summary_large_image', title: '소원탑', description: '돌을 하나씩 올려 돌탑을 쌓고 소원을 비는 곳이에요.', images: ['/og.png'] },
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

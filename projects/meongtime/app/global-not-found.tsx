// ===== 404 페이지 (한국어 + 영어) =====
import type { Metadata } from 'next';
import Link from 'next/link';
import '../styles/reset.css';
import '../styles/common.css';
import '../styles/style.css';

export const metadata: Metadata = {
  title: '페이지를 찾을 수 없어요 | Page not found',
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Noto+Sans+KR:wght@400;500;700&display=swap" />
      </head>
      <body>
        <main id="main" className="container doc">
          <h1 className="doc__title">페이지를 찾을 수 없어요</h1>
          <p className="doc__lead">주소가 바뀌었거나 없는 페이지예요.</p>
          <p lang="en">This page could not be found.</p>
          <p>
            <Link className="btn" href="/">첫 화면으로 가기</Link>{' '}
            <Link className="btn" href="/en/" lang="en">Go to Space Out</Link>
          </p>
        </main>
      </body>
    </html>
  );
}

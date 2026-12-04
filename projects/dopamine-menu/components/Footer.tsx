import type { ReactNode } from 'react';
import { PATHS, SITE_NAME } from '@/lib/site';

const LINKS = [
  { href: PATHS.home, label: '메뉴판' },
  { href: PATHS.list, label: '딴짓 전체 목록' },
  { href: PATHS.guides, label: '읽을거리' },
  { href: PATHS.about, label: '소개' },
  { href: PATHS.privacy, label: '개인정보 처리방침' }
];

/* 푸터: 지금 페이지 링크는 빼고 보여 줌. 메인 화면은 앞에 [처음 소개 다시 보기]가 붙음 */
export default function Footer({ current, children }: { current?: string; children?: ReactNode }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        {children}
        {LINKS.filter((l) => l.href !== current).map((l) => (
          <a key={l.href} className="footer__link" href={l.href}>{l.label}</a>
        ))}
        <p className="footer__copy">© 2026 {SITE_NAME}</p>
      </div>
    </footer>
  );
}

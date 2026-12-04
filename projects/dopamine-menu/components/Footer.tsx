import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { CONTACT_EMAIL, PATHS, SITE_NAME } from '@/lib/site';

/* 안내 창구 타일 (모든 페이지 아래쪽 같은 순서) */
const DESK: { href: string; label: string; icon: IconName }[] = [
  { href: PATHS.guide, label: '이용 방법', icon: 'guide' },
  { href: PATHS.list, label: '딴짓 전체 목록', icon: 'list' },
  { href: PATHS.guides, label: '읽을거리', icon: 'book' },
  { href: PATHS.faq, label: '자주 묻는 질문', icon: 'question' },
  { href: PATHS.about, label: '만든 이유', icon: 'heart' },
  { href: PATHS.privacy, label: '개인정보 처리방침', icon: 'lock' },
  { href: PATHS.news, label: '메뉴판 소식', icon: 'news' }
];

/* 푸터: 안내 창구 + 저작권 · 문의. 지금 페이지 타일은 aria-current로 표시 (메인은 [처음 소개 다시 보기]가 붙음) */
export default function Footer({ current, children }: { current?: string; children?: ReactNode }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <nav className="footer__nav" aria-labelledby="footerNavTitle">
          <h2 className="footer__title" id="footerNavTitle">메뉴판 안내 창구</h2>
          <ul className="desk">
            {DESK.map((d) => (
              <li key={d.href} className="desk__item">
                <a className="desk__link" href={d.href} aria-current={d.href === current ? 'page' : undefined}>
                  <Icon name={d.icon} className="ico desk__ico" />
                  <span className="desk__label">{d.label}</span>
                  <Icon name="next" className="ico desk__go" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {children && <div className="footer__extra">{children}</div>}
        <p className="footer__copy">
          © 2026 {SITE_NAME} · 문의 <a className="footer__mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </footer>
  );
}

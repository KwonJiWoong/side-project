/* 푸터 — 안내 페이지 링크 (정적 페이지 푸터와 같은 목록) */
const LINKS = [
  { href: './guide.html', label: '이용 방법' },
  { href: './events.html', label: '이벤트 모아보기' },
  { href: './?intro', label: '소개 편지 다시 보기' },
  { href: './about.html', label: '만든 이유' },
  { href: './privacy.html', label: '개인정보 처리방침' }
];

/* 처리방침 변경 예고: 이 날짜 전까지만 보여 줌 */
const NOTICE_UNTIL = '2026-12-15';
const showNotice = () => {
  const d = new Date();
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return key < NOTICE_UNTIL;
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        {showNotice() && (
          <p className="footer__notice">
            <a className="footer__notice-link" href="./privacy.html#change">알림 · 12월 8일부터 개인정보 처리방침이 바뀌어요</a>
          </p>
        )}
        <nav className="footer__nav" aria-label="사이트 안내">
          <ul className="footer__list">
            {LINKS.map((link) => (
              <li key={link.href}><a className="footer__link" href={link.href}>{link.label}</a></li>
            ))}
          </ul>
        </nav>
        <p className="footer__copy">© 2026 소소 우체국</p>
      </div>
    </footer>
  );
}

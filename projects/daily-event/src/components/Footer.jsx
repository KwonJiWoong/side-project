import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { canInstall, onInstallChange, promptInstall } from '../lib/pwa.js';
/* 푸터 — 안내 페이지 링크 (정적 페이지 푸터와 같은 목록) */
const LINKS = [
  { href: './guide.html', label: '이용 방법' },
  { href: './events.html', label: '이벤트 모아보기' },
  { href: './faq.html', label: '자주 묻는 질문' },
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

function InstallButton() {
  const [show, setShow] = useState(canInstall);
  const [msg, setMsg] = useState('');
  useEffect(() => onInstallChange(setShow), []);
  const install = async () => {
    const outcome = await promptInstall();
    if (outcome === 'accepted') setMsg('홈 화면에 소소 우체국을 설치했어요.');
  };
  if (!show && !msg) return null;
  return (
    <div className="footer__install">
      {show && (
        <button type="button" className="btn btn--primary footer__install-btn" onClick={install}>
          <Icon name="i-download" />
          앱으로 설치하기
        </button>
      )}
      <p className="footer__install-msg" role="status">{msg}</p>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <InstallButton />
        {showNotice() && (
          <p className="footer__notice">
            <a className="footer__notice-link" href="./privacy.html#p4">알림 · 12월 1일 개인정보 처리방침이 바뀌었어요</a>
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

import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { canInstall, onInstallChange, promptInstall } from '../lib/pwa.js';
import { footerNavHtml, FOOTER_COPY } from '../lib/footer.js';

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
        <div className="footer__nav-wrap" dangerouslySetInnerHTML={{ __html: footerNavHtml('') }} />
        {showNotice() && (
          <a className="footer__notice" href="./privacy.html#p4">
            <Icon name="i-info" />
            <span className="footer__notice-text">12월 1일 개인정보 처리방침이 바뀌었어요</span>
          </a>
        )}
        <InstallButton />
        <div className="footer__copy-wrap" dangerouslySetInnerHTML={{ __html: FOOTER_COPY }} />
      </div>
    </footer>
  );
}

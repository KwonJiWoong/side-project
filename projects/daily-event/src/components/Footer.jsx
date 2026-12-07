import Icon from './Icon.jsx';
import { footerNavHtml, FOOTER_COPY } from '../lib/footer.js';
import { shareBandHtml } from '../lib/siteShare.js';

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
        <div className="footer__share-wrap" dangerouslySetInnerHTML={{ __html: shareBandHtml() }} />
        <div className="footer__nav-wrap" dangerouslySetInnerHTML={{ __html: footerNavHtml('') }} />
        {showNotice() && (
          <a className="footer__notice" href="./privacy.html#p4">
            <Icon name="i-info" />
            <span className="footer__notice-text">12월 1일 개인정보 처리방침이 바뀌었어요</span>
          </a>
        )}
        <div className="footer__copy-wrap" dangerouslySetInnerHTML={{ __html: FOOTER_COPY }} />
      </div>
    </footer>
  );
}

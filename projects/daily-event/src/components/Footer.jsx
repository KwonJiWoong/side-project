import { footerNavHtml, FOOTER_COPY } from '../lib/footer.js';
import { shareBandHtml } from '../lib/siteShare.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__share-wrap" dangerouslySetInnerHTML={{ __html: shareBandHtml() }} />
        <div className="footer__nav-wrap" dangerouslySetInnerHTML={{ __html: footerNavHtml('') }} />
        <div className="footer__copy-wrap" dangerouslySetInnerHTML={{ __html: FOOTER_COPY }} />
      </div>
    </footer>
  );
}

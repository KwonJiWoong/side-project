// ===== 푸터 =====
import Link from 'next/link';
import { dict } from '@/lib/i18n';
import { pathFor, type Lang } from '@/lib/site';

export default function SiteFooter({ lang }: { lang: Lang }) {
  const t = dict[lang];
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <nav className="site-footer__nav" aria-label={t.footerNav}>
          <Link href={pathFor(lang, 'about/')}>{t.about}</Link>
          <Link href={pathFor(lang, 'privacy/')}>{t.privacy}</Link>
          <Link href={pathFor(lang, 'terms/')}>{t.terms}</Link>
          <Link href={pathFor(lang, 'about/') + '#contact'}>{t.contact}</Link>
        </nav>
        <p>{t.copy}</p>
      </div>
    </footer>
  );
}

// ===== 헤더: 로고 + 언어 선택 =====
import Link from 'next/link';
import { dict } from '@/lib/i18n';
import { pathFor, type DocPage, type Lang } from '@/lib/site';
import { LogoMark } from './Icons';
import LangLink from './LangLink';

export default function SiteHeader({ lang, page }: { lang: Lang; page: DocPage }) {
  const t = dict[lang];
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="logo" href={pathFor(lang)} aria-label={t.site}>
          <LogoMark />
          <span className="logo__name">{t.site}</span>
          <span className="logo__en" aria-hidden="true">{t.brandSub}</span>
        </Link>
        <nav className="lang" aria-label={t.langNav}>
          {(['ko', 'en'] as const).map((l) => (
            <LangLink key={l} lang={l} href={pathFor(l, page)} current={l === lang}>
              {l.toUpperCase()}
            </LangLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

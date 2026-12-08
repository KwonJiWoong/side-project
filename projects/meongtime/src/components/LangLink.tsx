'use client';
// ===== 언어 링크: 직접 고른 언어를 기억 =====
import Link from 'next/link';
import { save } from '@/lib/storage';
import type { Lang } from '@/lib/site';

type Props = { lang: Lang; href: string; current: boolean; children: React.ReactNode };

export default function LangLink({ lang, href, current, children }: Props) {
  return (
    <Link
      className={current ? 'lang__link lang__link--current' : 'lang__link'}
      href={href}
      hrefLang={lang}
      lang={lang}
      aria-current={current ? 'page' : undefined}
      onClick={() => save('meong:lang', lang)}
    >
      {children}
    </Link>
  );
}

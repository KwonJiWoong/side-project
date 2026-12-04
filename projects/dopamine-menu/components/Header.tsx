import { StampMark } from './Icon';
import { PATHS, SITE_NAME } from '@/lib/site';

/* 헤더: 메인 화면에서는 사이트 이름이 h1, 다른 페이지에서는 메인으로 가는 링크 */
export default function Header({ isHome = false }: { isHome?: boolean }) {
  const link = (
    <a className={isHome ? 'header__home' : 'header__title'} href={PATHS.home}>
      <StampMark className="ico header__logo" />
      {SITE_NAME}
    </a>
  );
  return (
    <header className="header">
      <div className="container header__inner">
        {isHome ? <h1 className="header__title" id="siteTitle" tabIndex={-1}>{link}</h1> : link}
      </div>
    </header>
  );
}

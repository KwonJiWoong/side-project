/* 푸터 '우체국 안내 창구' 타일 — React 화면과 글 페이지(빌드 때)가 같은 마크업을 씀 */
import { svg } from './menu.js';
import { LANG, tr } from '../i18n/index.js';

const LINKS = [
  { id: 'guide', label: '이용 방법', href: './guide.html', icon: 'guide' },
  { id: 'events', label: '이벤트 모음', href: './events.html', icon: 'list' },
  { id: 'stories', label: '읽을거리', href: './stories.html', icon: 'book' },
  { id: 'faq', label: '자주 묻는 질문', href: './faq.html', icon: 'faq' },
  { id: 'about', label: '만든 이유', href: './about.html', icon: 'heart' },
  { id: 'privacy', label: '개인정보 처리방침', href: './privacy.html', icon: 'lock' },
  { id: 'news', label: '우체국 소식', href: './news.html', icon: 'news', wide: true }
];

/* current: 지금 페이지 id (없으면 표시 안 함) */
export function footerNavHtml(current, lang = LANG) {
  const T = (s) => tr(lang, s);
  const tiles = LINKS.map((l) => `<li class="post-tile${l.wide ? ' post-tile--wide' : ''}"><a class="post-tile__link" href="${l.href}"${l.id === current ? ' aria-current="page"' : ''}>${svg(l.icon, 'post-tile__ico')}<span class="post-tile__label">${T(l.label)}</span>${svg('arrow', 'post-tile__go')}</a></li>`).join('');
  return `<nav class="footer__nav" aria-labelledby="footerNavTitle">
  <h2 class="footer__title" id="footerNavTitle">${T('우체국 안내 창구')}</h2>
  <ul class="post-tiles">${tiles}</ul>
</nav>`;
}

/* 아래 줄: 저작권 · 문의 + 다른 언어로 보기 (주소는 페이지에서 data-lang-switch로 같은 페이지의 다른 언어판으로 바꿈) */
export const footerCopy = (lang = LANG) => `<p class="footer__copy">© 2026 ${tr(lang, '소소 우체국')} · ${tr(lang, '문의')} <a class="footer__mail" href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a></p>
      <p class="footer__lang-wrap"><a class="footer__lang" data-lang-switch href="${lang === 'en' ? '/' : '/en/'}" lang="${lang === 'en' ? 'ko' : 'en'}" hreflang="${lang === 'en' ? 'ko' : 'en'}">${svg('globe', 'footer__lang-ico')}${lang === 'en' ? '한국어로 보기' : 'View in English'}</a></p>`;
export const FOOTER_COPY = footerCopy();

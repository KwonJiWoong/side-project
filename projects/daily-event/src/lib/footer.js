/* 푸터 '우체국 안내 창구' 타일 — React 화면과 글 페이지(빌드 때)가 같은 마크업을 씀 */
import { svg } from './menu.js';
import { SITE } from '../config.js';

/* 4칸만 (이벤트 모음 · 만든 이유는 전체 메뉴, 처리방침은 아래 저작권 줄) */
const LINKS = [
  { id: 'guide', label: '이용 방법', href: './guide.html', icon: 'guide' },
  { id: 'stories', label: '읽을거리', href: './stories.html', icon: 'book' },
  { id: 'faq', label: '자주 묻는 질문', href: './faq.html', icon: 'faq' },
  { id: 'news', label: '우체국 소식', href: './news.html', icon: 'news' }
];

/* current: 지금 페이지 id (없으면 표시 안 함) */
export function footerNavHtml(current) {
  const tiles = LINKS.map((l) => `<li class="post-tile"><a class="post-tile__link" href="${l.href}"${l.id === current ? ' aria-current="page"' : ''}>${svg(l.icon, 'post-tile__ico')}<span class="post-tile__label">${l.label}</span>${svg('arrow', 'post-tile__go')}</a></li>`).join('');
  return `<nav class="footer__nav" aria-labelledby="footerNavTitle">
  <h2 class="footer__title" id="footerNavTitle">우체국 안내 창구</h2>
  <ul class="post-tiles">${tiles}</ul>
</nav>`;
}

/* 공식 SNS 링크 (아이콘 + 글자) */
const SNS_HTML = `<ul class="footer__sns" aria-label="소소 우체국 SNS">${SITE.sns.map((s) => `<li><a class="footer__sns-link" href="${s.href}" rel="noopener">${svg(s.id, 'footer__sns-ico')}${s.label}</a></li>`).join('')}</ul>`;

export const FOOTER_COPY = SNS_HTML + '<p class="footer__copy"><a class="footer__privacy" href="./privacy.html">개인정보 처리방침</a><span>© 2026 소소 우체국 · 문의 <a class="footer__mail" href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a></span></p>';

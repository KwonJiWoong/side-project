/* 글 페이지(이용 방법 · 이벤트 모아보기 · 자주 묻는 질문 · 만든 이유 · 처리방침) 방문 분석 */
import { initAnalytics, track } from './lib/analytics.js';
import { initMenu } from './lib/menu.js';
import { initPwa } from './lib/pwa.js';
import { initShareBand } from './lib/siteShare.js';

initAnalytics();
initPwa();
initShareBand({ persist: true });

/* 글 끝 '초대장 받기' 같은 링크 클릭 기록 (data-track="이벤트이름") */
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-track]');
  if (link) track(link.dataset.track);
});

/* 모바일 전체 메뉴 */
const menuRoot = document.querySelector('.menu-root');
if (menuRoot) initMenu(menuRoot);

/* 자주 묻는 질문: 주소 끝 #질문id로 들어오면 그 질문을 펼침 */
const openTarget = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id && document.getElementById(id);
  if (el && el.tagName === 'DETAILS') el.open = true;
};
openTarget();
window.addEventListener('hashchange', openTarget);

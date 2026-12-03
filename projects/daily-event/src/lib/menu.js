/* 모바일 전체 메뉴 — 마크업(빌드 때 글 페이지에 넣음 + React 화면이 같이 씀)과 열고 닫기 동작
   PC(1024px 이상)에서는 CSS로 숨기고 헤더 탭을 씀 */

const ICON = {
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7 12 13.5 20.5 7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  guide: '<path d="M5 4h11l3 3v13H5zM9 10h6M9 14h6"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 17h.01"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  next: '<path d="m9 6 6 6-6 6"/>'
};
const svg = (name, cls) => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</g></svg>`;

/* 큰 카드 2개: 한 페이지 안의 화면 (data-tab으로 React 화면에서는 새로고침 없이 바꿈) */
const MAIN = [
  { id: 'today', label: '오늘의 초대장', href: './', icon: 'mail' },
  { id: 'calendar', label: '이벤트 달력', href: './?tab=calendar', icon: 'calendar' }
];
/* 줄 목록: 글 페이지 */
const PAGES = [
  { id: 'guide', label: '이용 방법', desc: '봉투 열기부터 소인 찍기까지', href: './guide.html', icon: 'guide' },
  { id: 'events', label: '이벤트 모음', desc: '75가지 초대장 미리 보기', href: './events.html', icon: 'list' },
  { id: 'faq', label: '자주 묻는 질문', desc: '기록 · 설치 · 비용', href: './faq.html', icon: 'faq' },
  { id: 'about', label: '만든 이유', desc: '반복되는 하루에서 시작된 이야기', href: './about.html', icon: 'heart' },
  { id: 'intro', label: '소개 편지 다시 보기', desc: '처음 받은 편지 다시 열기', href: './?intro', icon: 'replay' }
];

/* current: 지금 페이지 id (today · calendar · guide · events · faq · about · privacy · none) */
export function menuHtml(current) {
  const cur = (id) => (id === current ? ' aria-current="page"' : '');
  const main = MAIN.map((m) => `<li><a class="menu__card" href="${m.href}" data-tab="${m.id}"${cur(m.id)}>${svg(m.icon, 'menu__card-ico')}${m.label}</a></li>`).join('');
  const pages = PAGES.map((p) => `<li><a class="menu__row" href="${p.href}"${cur(p.id)}><span class="menu__row-ico">${svg(p.icon, '')}</span><span class="menu__row-text"><span class="menu__row-label">${p.label}</span><span class="menu__row-desc">${p.desc}</span></span>${svg('next', 'menu__row-next')}</a></li>`).join('');
  return `<button type="button" class="menu-btn" aria-haspopup="dialog" aria-controls="siteMenu">${svg('menu', 'menu-btn__ico')}메뉴</button>
<dialog class="menu" id="siteMenu" aria-labelledby="siteMenuTitle">
  <div class="menu__head">
    <h2 class="menu__title" id="siteMenuTitle">전체 메뉴</h2>
    <button type="button" class="menu__close menu-btn">${svg('close', 'menu-btn__ico')}닫기</button>
  </div>
  <nav class="menu__body" aria-label="전체 메뉴">
    <ul class="menu__cards">${main}</ul>
    <ul class="menu__rows">${pages}</ul>
    <p class="menu__contact">궁금한 점은 <a href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a></p>
  </nav>
</dialog>`;
}

/* 열고 닫기: root 안의 메뉴 버튼 · dialog를 연결. onTab이 있으면 오늘 · 달력은 새로고침 없이 바꿈 */
export function initMenu(root, onTab) {
  const btn = root.querySelector('.menu-btn:not(.menu__close)');
  const dlg = root.querySelector('.menu');
  if (!btn || !dlg || typeof dlg.showModal !== 'function') return () => {};
  const open = () => {
    dlg.showModal();
    document.documentElement.classList.add('is-menu-open');
  };
  const close = () => dlg.close();
  const onClose = () => {
    document.documentElement.classList.remove('is-menu-open');
    btn.focus();
  };
  const onClick = (e) => {
    if (e.target === dlg) { close(); return; } /* 바깥(배경) 누르면 닫기 */
    if (e.target.closest('.menu__close')) { close(); return; }
    const tabLink = e.target.closest('[data-tab]');
    if (tabLink && onTab) {
      e.preventDefault();
      close();
      onTab(tabLink.dataset.tab);
    }
  };
  btn.addEventListener('click', open);
  dlg.addEventListener('click', onClick);
  dlg.addEventListener('close', onClose);
  return () => {
    btn.removeEventListener('click', open);
    dlg.removeEventListener('click', onClick);
    dlg.removeEventListener('close', onClose);
    document.documentElement.classList.remove('is-menu-open');
  };
}

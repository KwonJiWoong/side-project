import { canInstall, promptInstall } from './pwa.js';
import { track } from './analytics.js';
import { LANG, tr, otherLangPath } from '../i18n/index.js';

/* 모바일 전체 메뉴 — 마크업(빌드 때 글 페이지에 넣음 + React 화면이 같이 씀)과 열고 닫기 동작
   PC(1024px 이상)에서는 CSS로 숨기고 헤더 탭을 씀 */

const ICON = {
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7 12 13.5 20.5 7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  guide: '<path d="M5 4h11l3 3v13H5zM9 10h6M9 14h6"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 17h.01"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20M8 7h8M8 11h6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  install: '<path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  news: '<path d="M4 10v4h3l6 4V6l-6 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
export const svg = (name, cls) => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</g></svg>`;

/* 큰 카드 2개: 한 페이지 안의 화면 (data-tab으로 React 화면에서는 새로고침 없이 바꿈) */
const MAIN = [
  { id: 'today', label: '오늘의 초대장', href: './', icon: 'mail' },
  { id: 'calendar', label: '이벤트 달력', href: './?tab=calendar', icon: 'calendar' }
];
/* 줄 목록: 글 페이지 */
const PAGES = [
  { id: 'guide', label: '이용 방법', desc: '봉투 열기부터 소인 찍기까지', href: './guide.html', icon: 'guide' },
  { id: 'events', label: '이벤트 모음', desc: '75가지 초대장 미리 보기', href: './events.html', icon: 'list' },
  { id: 'stories', label: '읽을거리', desc: '갈래별 · 하루별 초대장 이야기', href: './stories.html', icon: 'book' },
  { id: 'faq', label: '자주 묻는 질문', desc: '기록 · 설치 · 비용', href: './faq.html', icon: 'faq' },
  { id: 'news', label: '우체국 소식', desc: '업데이트 이력 · 개발자 노트', href: './news.html', icon: 'news' },
  { id: 'about', label: '만든 이유', desc: '반복되는 하루에서 시작된 이야기', href: './about.html', icon: 'heart' },
  { id: 'intro', label: '소개 편지 다시 보기', desc: '처음 받은 편지 다시 열기', href: './?intro', icon: 'replay' }
];

/* current: 지금 페이지 id (today · calendar · guide · events · faq · about · privacy · none) */
export function menuHtml(current, lang = LANG) {
  const T = (s) => tr(lang, s);
  const cur = (id) => (id === current ? ' aria-current="page"' : '');
  const main = MAIN.map((m) => `<li><a class="menu__card" href="${m.href}" data-tab="${m.id}"${cur(m.id)}>${svg(m.icon, 'menu__card-ico')}${T(m.label)}</a></li>`).join('');
  const pages = PAGES.map((p) => `<li><a class="menu__row" href="${p.href}"${cur(p.id)}><span class="menu__row-ico">${svg(p.icon, '')}</span><span class="menu__row-text"><span class="menu__row-label">${T(p.label)}</span><span class="menu__row-desc">${T(p.desc)}</span></span>${svg('next', 'menu__row-next')}</a></li>`).join('');
  return `<button type="button" class="menu-btn" aria-haspopup="dialog" aria-controls="siteMenu">${svg('menu', 'menu-btn__ico')}${T('메뉴')}</button>
<dialog class="menu" id="siteMenu" aria-labelledby="siteMenuTitle">
  <div class="menu__head">
    <h2 class="menu__title" id="siteMenuTitle">${T('전체 메뉴')}</h2>
    <button type="button" class="menu__close menu-btn">${svg('close', 'menu-btn__ico')}${T('닫기')}</button>
  </div>
  <nav class="menu__body" aria-label="${T('전체 메뉴')}">
    <ul class="menu__cards">${main}</ul>
    <div class="menu__install" hidden>
      <button type="button" class="menu__row menu__install-btn" aria-controls="menuIos"><span class="menu__row-ico menu__install-ico">${svg('install', '')}</span><span class="menu__row-text"><span class="menu__row-label">${T('앱으로 설치하기')}</span><span class="menu__row-desc">${T('홈 화면에 아이콘을 두고 앱처럼 열어요')}</span></span>${svg('next', 'menu__row-next')}</button>
      <div class="menu__ios" id="menuIos" hidden>
        <div class="menu__guide" data-os="ios">
          <p class="menu__ios-title">${T('아이폰은 Safari에서 이렇게 설치해요')}</p>
          <ol class="menu__ios-steps">
            <li>${T('화면 아래쪽 <strong>공유 버튼</strong>(네모에 위쪽 화살표)을 눌러요')}</li>
            <li>${T('목록을 내려 <strong>‘홈 화면에 추가’</strong>를 골라요')}</li>
            <li>${T('오른쪽 위 <strong>‘추가’</strong>를 누르면 끝이에요')}</li>
          </ol>
          <p class="menu__ios-note">${T('설치해 두면 7일 동안 안 열어도 소인과 기록이 지워지지 않아요. 카카오톡 · 인스타그램 안에서 열었다면 먼저 Safari로 열어 주세요.')}</p>
        </div>
        <div class="menu__guide" data-os="android">
          <p class="menu__ios-title">${T('브라우저 메뉴에서 설치해요')}</p>
          <ol class="menu__ios-steps">
            <li>${T('Chrome은 주소창 오른쪽 <strong>점 세 개(⋮)</strong>, 삼성 인터넷은 아래쪽 <strong>메뉴(≡)</strong>를 눌러요')}</li>
            <li>${T('<strong>‘앱 설치’</strong>나 <strong>‘홈 화면에 추가’</strong>를 골라요')}</li>
            <li>${T('메뉴에 <strong>‘앱 열기’</strong>가 보이면 이미 설치된 거예요. 홈 화면의 소소 우체국 아이콘으로 열어 주세요')}</li>
          </ol>
          <p class="menu__ios-note">${T('카카오톡 · 인스타그램 안에서 열었다면 먼저 Chrome으로 열어 주세요.')}</p>
        </div>
      </div>
    </div>
    <p class="menu__install-msg" role="status"></p>
    <ul class="menu__rows">${pages}</ul>
    <p class="menu__contact">${T('궁금한 점은')} <a href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a></p>
    <a class="menu__lang" href="${lang === 'en' ? '/' : '/en/'}" lang="${lang === 'en' ? 'ko' : 'en'}" hreflang="${lang === 'en' ? 'ko' : 'en'}">${svg('globe', 'menu__lang-ico')}${lang === 'en' ? '한국어로 보기' : 'View in English'}</a>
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
  /* 앱 설치 줄: 이미 앱으로 열었으면 숨김 */
  const box = dlg.querySelector('.menu__install');
  const installBtn = dlg.querySelector('.menu__install-btn');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  /* 설치 창을 띄울 수 있으면 바로 띄우고, 아니면(아이폰 · 이미 설치 · 브라우저가 창을 안 줌) 설치 방법을 펼침 */
  const guide = dlg.querySelector('.menu__ios');
  dlg.querySelectorAll('.menu__guide').forEach((g) => { g.hidden = (g.dataset.os === 'ios') !== ios; });
  box.hidden = standalone;
  installBtn.setAttribute('aria-expanded', 'false');
  const onInstall = async () => {
    if (!ios && canInstall()) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        box.hidden = true;
        dlg.querySelector('.menu__install-msg').textContent = tr(LANG, '홈 화면에 소소 우체국을 설치했어요.');
      }
      return;
    }
    guide.hidden = !guide.hidden;
    installBtn.setAttribute('aria-expanded', String(!guide.hidden));
    if (!guide.hidden) track('install_guide_open', { os: ios ? 'ios' : 'android' });
  };
  installBtn.addEventListener('click', onInstall);

  /* 언어 바꾸기: 지금 보는 페이지의 다른 언어판으로 */
  const langLink = dlg.querySelector('.menu__lang');
  if (langLink) langLink.href = otherLangPath() + location.search;

  btn.addEventListener('click', open);
  dlg.addEventListener('click', onClick);
  dlg.addEventListener('close', onClose);
  return () => {
    installBtn.removeEventListener('click', onInstall);
    btn.removeEventListener('click', open);
    dlg.removeEventListener('click', onClick);
    dlg.removeEventListener('close', onClose);
    document.documentElement.classList.remove('is-menu-open');
  };
}

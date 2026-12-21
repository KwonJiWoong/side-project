/* 화면 그리기 전에 먼저 실행: 고른 글자 크기 · 고대비 적용 */
(() => {
  'use strict';
  const root = document.documentElement;
  try {
    const size = Number(localStorage.getItem('gp-size')) || 0;
    if (size > 0 && size <= 2) root.setAttribute('data-size', String(size));
    if (localStorage.getItem('gp-contrast') === '1') root.setAttribute('data-contrast', 'high');
  } catch (e) { /* 저장소를 못 쓰면 기본 보기 */ }
})();

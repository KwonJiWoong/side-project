'use strict';

const $ = (id) => document.getElementById(id);

// ===== 휴대폰 틀 안 예시 페이지 크기 맞추기 (375px 화면을 틀 너비에 맞춰 줄임) =====
function initPhones() {
  const screens = document.querySelectorAll('[data-scale]');
  const fit = (el) => el.style.setProperty('--s', String(el.clientWidth / 375));
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
    screens.forEach((el) => ro.observe(el));
  } else {
    screens.forEach(fit);
    window.addEventListener('resize', () => screens.forEach(fit));
  }
}

initPhones();

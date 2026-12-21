'use strict';

const $ = (id) => document.getElementById(id);
const store = {
  set(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* 저장 안 돼도 계속 */ } },
};

// ===== 보기 설정 (글자 크기 3단계 · 고대비) =====
const SIZE_NAMES = ['보통', '크게', '아주 크게'];
function initView() {
  const root = document.documentElement;
  const sizeBtn = $('size-btn');
  const contrastBtn = $('contrast-btn');
  let size = Number(root.getAttribute('data-size')) || 0;

  function paintSize() {
    $('size-label').textContent = SIZE_NAMES[size];
    sizeBtn.setAttribute('aria-label', `글자 크기 바꾸기 (지금: ${SIZE_NAMES[size]})`);
  }
  sizeBtn.addEventListener('click', () => {
    size = (size + 1) % 3;
    if (size) root.setAttribute('data-size', String(size));
    else root.removeAttribute('data-size');
    store.set('gp-size', String(size));
    paintSize();
  });
  paintSize();

  contrastBtn.setAttribute('aria-pressed', String(root.getAttribute('data-contrast') === 'high'));
  contrastBtn.addEventListener('click', () => {
    const on = contrastBtn.getAttribute('aria-pressed') !== 'true';
    contrastBtn.setAttribute('aria-pressed', String(on));
    if (on) root.setAttribute('data-contrast', 'high');
    else root.removeAttribute('data-contrast');
    store.set('gp-contrast', on ? '1' : '0');
  });
}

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

initView();
initPhones();

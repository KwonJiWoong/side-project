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

// ===== 휴대폰 틀 안 예시 페이지 크기 맞추기 =====
function fitPhones() {
  document.querySelectorAll('[data-scale]').forEach((el) => {
    if (el.clientWidth) el.style.setProperty('--s', String(el.clientWidth / 375));
  });
}

// ===== 장 넘기기 (버튼 · 키보드 화살표 · 주소 #2 처럼 바로 가기) =====
function initSlides() {
  const slides = [...document.querySelectorAll('.slide')];
  const total = slides.length;
  const prev = $('prev-btn');
  const next = $('next-btn');
  let now = 0;

  function show(i, focus) {
    now = Math.max(0, Math.min(total - 1, i));
    slides.forEach((s, k) => { s.hidden = k !== now; });
    const cur = slides[now];
    // 예시 화면은 그 장을 열 때 처음 불러옴
    const frame = cur.querySelector('iframe[data-src]');
    if (frame && !frame.src) frame.src = frame.dataset.src;
    fitPhones();
    prev.disabled = now === 0;
    next.disabled = now === total - 1;
    $('count').innerHTML = `<span class="sr-only">지금 </span>${now + 1} / ${total}`;
    history.replaceState(null, '', now ? `#${now + 1}` : location.pathname);
    if (focus) {
      const title = cur.querySelector('h1, h2');
      if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
    }
  }

  prev.addEventListener('click', () => show(now - 1, true));
  next.addEventListener('click', () => show(now + 1, true));
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); show(now + 1, true); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(now - 1, true); }
  });

  // 옆으로 밀어서 넘기기 (버튼도 항상 있음)
  let startX = null;
  const area = document.querySelector('.slides');
  area.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  area.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 60) show(now + (dx < 0 ? 1 : -1), false);
    startX = null;
  });

  window.addEventListener('resize', fitPhones);
  const start = Number(location.hash.slice(1)) || 1;
  show(start - 1, false);
}

initView();
initSlides();

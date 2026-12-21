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

// ===== 알림 =====
let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
}

// ===== 명함 보내기 (공유 → 안 되면 주소 복사) =====
async function onShare() {
  const data = {
    title: '골목페이지 권지웅',
    text: '우리 가게 페이지, QR 하나로 만들어 드려요.',
    url: location.href,
  };
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(location.href);
    showToast('명함 주소를 복사했어요. 카톡에 붙여넣어 보내세요');
  } catch (e) {
    showToast('보내기가 안 돼요. 주소창의 주소를 복사해 주세요');
  }
}

initView();
$('share-btn').addEventListener('click', onShare);

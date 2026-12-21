'use strict';

const $ = (id) => document.getElementById(id);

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

$('share-btn').addEventListener('click', onShare);

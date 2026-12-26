'use strict';

const $ = (id) => document.getElementById(id);
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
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
    $('size-label').textContent = `글자 ${SIZE_NAMES[size]}`;
    sizeBtn.setAttribute('aria-label', `글자 ${SIZE_NAMES[size]}, 눌러서 크기 바꾸기`);
  }
  sizeBtn.addEventListener('click', () => {
    size = (size + 1) % 3;
    if (size) root.setAttribute('data-size', String(size));
    else root.removeAttribute('data-size');
    store.set('gp-size', String(size));
    paintSize();
  });
  paintSize();

  const high = root.getAttribute('data-contrast') === 'high';
  contrastBtn.setAttribute('aria-pressed', String(high));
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

// ===== 종류별 입력 칸 =====
const KIND_TEXT = {
  menu: { label: '메뉴 이름', hint: '예: 유자 생강차', price: true, date: false },
  closed: { label: '무슨 일로 쉬나요?', hint: '예: 가게 정리로 하루 쉬어요', price: false, date: true },
  event: { label: '행사 이름', hint: '예: 아메리카노 1+1', price: false, date: true },
  daily: { label: '오늘의 한마디', hint: '예: 오늘 휘낭시에 넉넉히 구웠어요', price: false, date: false },
};
function selectedKind() {
  const el = document.querySelector('input[name="kind"]:checked');
  return el ? el.value : '';
}
function updateFields() {
  const conf = KIND_TEXT[selectedKind()];
  if (!conf) return;
  $('title-label').textContent = conf.label;
  $('title-hint').textContent = conf.hint;
  $('field-price').hidden = !conf.price;
  $('field-date').hidden = !conf.date;
  $('kind-error').hidden = true;
}

// ===== 가게 정보 기억 =====
function initShop() {
  ['shop', 'town', 'type'].forEach((id) => {
    const saved = store.get(`gp-${id}`);
    if (saved) $(id).value = saved;
    $(id).addEventListener('change', () => store.set(`gp-${id}`, $(id).value.trim()));
  });
  // 처음 쓰는 분은 가게 정보를 펼쳐서 보여 줌
  if (!store.get('gp-shop')) $('shop-box').open = true;
}

// ===== 사진 =====
const MAX_PHOTOS = 10;
let photos = []; // { file, url }

function ratioHeight() {
  return Number(document.querySelector('input[name="ratio"]:checked').value);
}
function paintRatio() {
  const r = String(ratioHeight());
  $('thumbs').dataset.ratio = r;
  $('preview').dataset.ratio = r;
}

function renderThumbs() {
  const list = $('thumbs');
  list.innerHTML = '';
  photos.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'thumb';
    li.innerHTML = `<img class="thumb__img" src="${p.url}" alt="고른 사진 ${i + 1}">
      <button class="thumb__del" type="button" aria-label="사진 ${i + 1} 빼기"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>`;
    li.querySelector('button').addEventListener('click', () => {
      URL.revokeObjectURL(p.url);
      photos.splice(i, 1);
      renderThumbs();
      showToast('사진을 뺐어요');
    });
    list.appendChild(li);
  });
}

function onPickPhotos(e) {
  const err = $('photo-error');
  err.hidden = true;
  const files = [...e.target.files].filter((f) => f.type.startsWith('image/'));
  const room = MAX_PHOTOS - photos.length;
  if (files.length > room) {
    err.hidden = false;
    err.textContent = `사진은 10장까지예요. 앞의 ${room}장만 넣었어요.`;
  }
  files.slice(0, room).forEach((file) => photos.push({ file, url: URL.createObjectURL(file) }));
  renderThumbs();
  e.target.value = '';
}

// 사진을 가운데 기준으로 잘라 1080 x (1350 또는 1080) JPEG로
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}
function canvasToFile(canvas, name) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(new File([blob], name, { type: 'image/jpeg' })), 'image/jpeg', 0.9);
  });
}
async function cropPhoto(url, h, name) {
  const img = await loadImage(url);
  const w = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return canvasToFile(canvas, name);
}

// 사진이 없을 때: 글자 카드
const CARD_COLORS = {
  menu: ['#0f3d75', '#ffffff', '#ffe14d'],
  closed: ['#3d4654', '#ffffff', '#ffd2c2'],
  event: ['#8a1c2b', '#ffffff', '#ffe14d'],
  daily: ['#17602e', '#ffffff', '#d9f5df'],
};
const CARD_HEAD = { menu: '새 메뉴', closed: '쉬는 날 안내', event: '할인·행사', daily: '오늘의 가게' };

// 띄어쓰기 기준으로 줄 나누기 (한 낱말이 너무 길 때만 글자 단위)
function wrapLines(ctx, text, maxW) {
  const lines = [];
  text.split('\n').forEach((para) => {
    let line = '';
    para.split(' ').forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxW) { line = next; return; }
      if (line) lines.push(line);
      line = '';
      [...word].forEach((ch) => {
        if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; } else { line += ch; }
      });
    });
    lines.push(line);
  });
  return lines;
}
async function makeCard(data, h) {
  const [bg, fg, accent] = CARD_COLORS[data.kind];
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily;
  const pad = 112;
  const maxW = 1080 - pad * 2;

  // 바탕 + 안쪽 테두리
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 1080 - 96, h - 96);
  ctx.textBaseline = 'top';

  // 글 덩어리 높이를 먼저 재서 세로 가운데에 놓기
  ctx.font = `800 104px ${font}`;
  const titleLines = wrapLines(ctx, data.title, maxW).slice(0, 4);
  ctx.font = `500 54px ${font}`;
  const sub = [data.date, data.price, data.desc].filter(Boolean).join('\n');
  const subLines = sub ? wrapLines(ctx, sub, maxW).slice(0, 5) : [];
  const blockH = 64 + 48 + titleLines.length * 132 + (subLines.length ? 40 + subLines.length * 80 : 0);
  let y = Math.max(140, (h - blockH) / 2 - 40);

  // 종류 표시 (알약 모양)
  ctx.font = `700 46px ${font}`;
  const head = CARD_HEAD[data.kind];
  const headW = ctx.measureText(head).width + 64;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(pad, y, headW, 72, 36);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.fillText(head, pad + 32, y + 12);
  y += 72 + 48;

  ctx.fillStyle = fg;
  ctx.font = `800 104px ${font}`;
  titleLines.forEach((line) => { ctx.fillText(line, pad, y); y += 132; });

  if (subLines.length) {
    y += 40;
    ctx.font = `500 54px ${font}`;
    subLines.forEach((line) => { ctx.fillText(line, pad, y); y += 80; });
  }

  if (data.shop) {
    ctx.fillStyle = accent;
    ctx.font = `700 50px ${font}`;
    ctx.fillText(data.shop, pad, h - 112 - 50);
  }
  return canvasToFile(canvas, 'golmok-page-card.jpg');
}

// ===== 글 만들기 =====
function tag(text) { return text ? `#${text.replace(/\s+/g, '')}` : ''; }
function formatPrice(p) {
  const n = Number(String(p).replace(/[^\d]/g, ''));
  return n ? `${n.toLocaleString('ko-KR')}원` : String(p).trim();
}
function makeCaption(d) {
  const lines = [];
  if (d.kind === 'menu') {
    lines.push('새 메뉴가 나왔어요 ✨', '', `${d.title}${d.price ? ` · ${d.price}` : ''}`);
  } else if (d.kind === 'closed') {
    lines.push('쉬는 날 안내드려요 📢', '', `${d.date ? `${d.date} ` : ''}${d.title}`);
  } else if (d.kind === 'event') {
    lines.push(`${d.title} 🎉`, '');
    if (d.date) lines.push(`기간: ${d.date}`);
  } else {
    lines.push(d.title);
  }
  if (d.desc) lines.push('', d.desc);
  if (d.kind === 'closed') lines.push('', '헛걸음하지 않으시도록 미리 알려 드려요.');
  if (d.shop) lines.push('', `${d.shop}에서 기다릴게요.`);

  const kindTags = { menu: ['신메뉴'], closed: ['휴무안내'], event: ['이벤트'], daily: [] };
  const tags = [
    tag(d.shop),
    d.town && tag(`${d.town}${d.type}`),
    d.town && tag(d.town),
    tag(d.type),
    d.kind === 'menu' && tag(d.title),
    ...kindTags[d.kind].map(tag),
  ].filter(Boolean);
  lines.push('', [...new Set(tags)].join(' '));
  return lines.join('\n').trim();
}

// ===== 결과 =====
let outFiles = [];

// 바로 보내기가 안 될 때: 사진 저장 버튼
function showSave() {
  $('share-step').hidden = true;
  $('save-step').hidden = false;
  const box = $('downloads');
  box.innerHTML = '';
  outFiles.forEach((file, i) => {
    const a = document.createElement('a');
    a.className = 'btn btn--line btn--block';
    a.href = URL.createObjectURL(file);
    a.download = `가게소식-${i + 1}.jpg`;
    a.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#i-download"/></svg>사진 ${i + 1} 저장하기`;
    box.appendChild(a);
  });
}

function renderResult(caption) {
  $('caption').value = caption;
  const list = $('preview');
  list.innerHTML = '';
  outFiles.forEach((file, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<img class="preview__img" src="${URL.createObjectURL(file)}" alt="올릴 사진 ${i + 1}">`;
    list.appendChild(li);
  });

  // 휴대폰이 파일 보내기를 지원하는지에 따라 안내를 바꿈
  const canShare = !!(navigator.canShare && navigator.canShare({ files: outFiles }));
  if (canShare) { $('share-step').hidden = false; $('save-step').hidden = true; } else { showSave(); }

  $('result').hidden = false;
  $('result-title').focus();
  $('result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

async function onSubmit(e) {
  e.preventDefault();
  const kind = selectedKind();
  const title = $('title').value.trim();
  let ok = true;

  $('kind-error').hidden = !!kind;
  if (!kind) ok = false;
  $('title-error').hidden = !!title;
  $('title').setAttribute('aria-invalid', String(!title));
  if (!title) ok = false;
  if (!ok) {
    (kind ? $('title') : document.querySelector('input[name="kind"]')).focus();
    showToast('빈 칸을 채워 주세요');
    return;
  }

  const data = {
    kind,
    title,
    price: KIND_TEXT[kind].price && $('price').value.trim() ? formatPrice($('price').value) : '',
    date: KIND_TEXT[kind].date ? $('date').value.trim() : '',
    desc: $('desc').value.trim(),
    shop: $('shop').value.trim(),
    town: $('town').value.trim(),
    type: $('type').value,
  };

  const btn = e.submitter || document.querySelector('.form [type="submit"]');
  btn.disabled = true;
  btn.lastChild.textContent = '사진을 맞추는 중이에요…';
  try {
    const h = ratioHeight();
    outFiles = photos.length
      ? await Promise.all(photos.map((p, i) => cropPhoto(p.url, h, `golmok-page-${i + 1}.jpg`)))
      : [await makeCard(data, h)];
    paintRatio();
    renderResult(makeCaption(data));
  } catch (err) {
    const box = $('photo-error');
    box.hidden = false;
    box.textContent = '열 수 없는 사진이 있어요. 그 사진을 빼고 다시 눌러 주세요.';
  } finally {
    btn.disabled = false;
    btn.lastChild.textContent = '글과 사진 만들기';
  }
}

// ===== 복사 · 보내기 =====
async function onCopy() {
  const text = $('caption').value;
  try {
    await navigator.clipboard.writeText(text);
    showToast('글을 복사했어요');
  } catch (e) {
    // 복사가 막힌 경우: 글을 선택해 두고 직접 복사하게 안내
    $('caption').select();
    showToast('글을 골라 두었어요. 복사를 눌러 주세요');
  }
}
async function onShare() {
  try {
    await navigator.share({ files: outFiles });
  } catch (e) {
    if (e.name === 'AbortError') return; // 사용자가 닫음
    showSave();
    showToast('바로 보내지 못했어요. 사진을 저장해서 올려 주세요');
  }
}

function onAgain() {
  photos.forEach((p) => URL.revokeObjectURL(p.url));
  photos = [];
  outFiles = [];
  $('post-form').reset();
  initShop();
  renderThumbs();
  $('result').hidden = true;
  window.scrollTo(0, 0);
  document.querySelector('input[name="kind"]').focus();
}

// ===== 시작 =====
initView();
initShop();
paintRatio();
document.querySelectorAll('input[name="kind"]').forEach((el) => el.addEventListener('change', updateFields));
document.querySelectorAll('input[name="ratio"]').forEach((el) => el.addEventListener('change', paintRatio));
$('title').addEventListener('input', () => { if ($('title').value.trim()) { $('title-error').hidden = true; $('title').setAttribute('aria-invalid', 'false'); } });
$('photos').addEventListener('change', onPickPhotos);
$('post-form').addEventListener('submit', onSubmit);
$('copy-btn').addEventListener('click', onCopy);
$('share-btn').addEventListener('click', onShare);
$('again-btn').addEventListener('click', onAgain);

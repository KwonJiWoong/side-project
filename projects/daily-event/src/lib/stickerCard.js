/* 스티커 자랑 카드 이미지: 한 장(4:5) · 수첩(9:16, 받은 것만 콜라주) · 스티커 한 장 PNG */
import { stickerSrc } from '../data/stickers.js';
import { SITE } from '../config.js';
import { track } from './analytics.js';

const BG = '#f6e7e1';
const PAPER = '#fffbf5';
const INK = '#3a2a2e';
const SUB = '#5f424a';
const ROSE = '#7f3443';
const DECO = "700 {s}px 'Gowun Batang', serif";
const PEN = "{s}px 'Nanum Pen Script', cursive";
const BODY = "700 {s}px Pretendard, 'Noto Sans KR', sans-serif";
const font = (f, s) => f.replace('{s}', s);
const HOST = SITE.url.replace(/^https?:\/\//, '').replace(/\/$/, '');

async function loadFonts(list) {
  if (!document.fonts) return;
  const jobs = list.map(([f, t]) => document.fonts.load(f, t));
  await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 3000))]);
}

const loadImg = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

const toBlob = (canvas) => new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/png'));

function drawRotated(ctx, img, cx, cy, size, deg) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.shadowColor = 'rgba(58, 42, 46, 0.18)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

/* 한 장 자랑 카드 1080×1350 */
export async function makeOneCard({ id, name, dateLine }) {
  const W = 1080; const H = 1350;
  await loadFonts([[font(DECO, 64), name], [font(BODY, 34), `${dateLine}소소 우체국 · ${HOST}`]]);
  const img = await loadImg(stickerSrc(id));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAPER;
  ctx.beginPath(); ctx.roundRect(50, 50, W - 100, H - 100, 40); ctx.fill();
  drawRotated(ctx, img, W / 2, 560, 700, -5);
  ctx.textAlign = 'center';
  /* 긴 이름은 글자를 줄여서 한 줄에 */
  let size = 64;
  ctx.font = font(DECO, size);
  while (ctx.measureText(name).width > W - 200 && size > 40) { size -= 4; ctx.font = font(DECO, size); }
  ctx.fillStyle = INK;
  ctx.fillText(name, W / 2, 1010);
  ctx.fillStyle = SUB; ctx.font = font(BODY, 34);
  ctx.fillText(dateLine, W / 2, 1080);
  ctx.fillStyle = ROSE; ctx.font = font(BODY, 34);
  ctx.fillText(`소소 우체국 · ${HOST}`, W / 2, 1210);
  return toBlob(c);
}

/* 수첩 자랑 카드 1080×1920 — 받은 스티커만, 살짝씩 기울여 붙인 콜라주 */
export async function makeBookCard({ ids }) {
  const W = 1080; const H = 1920;
  const title = '소소한 날들이 붙어 있는 곳';
  const count = `차곡차곡 모인 ${ids.length}장`;
  await loadFonts([[font(PEN, 80), '나의 작은 수첩'], [font(DECO, 64), title], [font(BODY, 38), count + HOST]]);
  const imgs = await Promise.all(ids.map((id) => loadImg(stickerSrc(id))));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = ROSE; ctx.font = font(PEN, 80); ctx.fillText('나의 작은 수첩', W / 2, 190);
  ctx.fillStyle = INK; ctx.font = font(DECO, 64); ctx.fillText(title, W / 2, 290);

  /* 개수에 맞춰 칸 나누기 → 칸마다 조금씩 엇갈리게 */
  const n = imgs.length;
  const cols = n <= 2 ? 1 : n <= 6 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const top = 360; const bottom = H - 220;
  const cellW = (W - 80) / cols;
  const cellH = (bottom - top) / rows;
  const size = Math.min(cellW, cellH) * 0.98;
  const tilt = [-7, 6, -4, 8, -6, 4, -9, 5, -3, 7, -5, 6, -8];
  imgs.forEach((img, i) => {
    const r = Math.floor(i / cols); const col = i % cols;
    const inRow = Math.min(cols, n - r * cols);
    const offset = (cols - inRow) * cellW / 2;
    const cx = 40 + offset + cellW * col + cellW / 2 + ((r % 2) ? 18 : -18);
    const cy = top + cellH * r + cellH / 2;
    drawRotated(ctx, img, cx, cy, size, tilt[i % tilt.length]);
  });

  ctx.font = font(BODY, 38);
  ctx.fillStyle = SUB; ctx.textAlign = 'left'; ctx.fillText(count, 70, H - 110);
  ctx.fillStyle = ROSE; ctx.textAlign = 'right'; ctx.fillText(HOST, W - 70, H - 110);
  return toBlob(c);
}

/* 스티커 그림 한 장 PNG (투명 배경) */
export async function makeStickerPng(id) {
  const img = await loadImg(stickerSrc(id));
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return toBlob(c);
}

/* 공유 시트 → 안 되면 저장. 화면에 보여 줄 결과 문장을 돌려줌 (취소면 '') */
export async function shareOrSave(blob, fileName, { kind, text }) {
  const file = new File([blob], fileName, { type: 'image/png' });
  const save = () => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    track('sticker_share', { kind, method: 'save' });
    return '이미지를 저장했어요. 사진첩이나 다운로드 폴더에서 찾을 수 있어요.';
  };
  if (!text || !navigator.canShare?.({ files: [file] })) return { message: save(), shared: false };
  try {
    await navigator.share({ files: [file], title: '소소 우체국', text });
    track('sticker_share', { kind, method: 'share' });
    return { message: '보냈어요. 소소한 행복이 배달 중이에요.', shared: true };
  } catch (err) {
    if (err?.name === 'AbortError') return { message: '', shared: false };
    return { message: save(), shared: false };
  }
}

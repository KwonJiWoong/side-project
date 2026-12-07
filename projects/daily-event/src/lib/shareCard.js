/* 결과 카드 이미지: 소인 찍은 초대장을 인스타 비율(4:5) PNG로 그림 */
import { t } from '../i18n/index.js';
const W = 1080;
const H = 1350;

const css = (name, fallback) => getComputedStyle(document.body).getPropertyValue(name).trim() || fallback;

/* 카드에 쓸 글자로 글꼴을 미리 받음 (구글 폰트 한글은 글자 묶음별로 나뉘어 있어서,
   실제 글자를 넘겨야 그 글자가 든 묶음까지 받아짐) — 최대 3초 */
async function loadFonts(list) {
  if (!document.fonts) return;
  const jobs = list.filter(([, text]) => text).map(([font, text]) => document.fonts.load(font, text));
  await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 3000))]);
}

/* 띄어쓰기 기준 줄바꿈 (너무 긴 낱말은 글자 단위로) */
function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  const push = (word) => {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) { line = next; return; }
    if (line) lines.push(line);
    if (ctx.measureText(word).width <= maxWidth) { line = word; return; }
    line = '';
    for (const ch of word) {
      if (ctx.measureText(line + ch).width > maxWidth) { lines.push(line); line = ch; } else line += ch;
    }
  };
  text.split(/\s+/).filter(Boolean).forEach(push);
  if (line) lines.push(line);
  return lines;
}

/* 우표처럼 둘레에 동그란 구멍 */
function perforate(ctx, x, y, w, h, bg) {
  const r = 11;
  const step = 34;
  ctx.fillStyle = bg;
  for (let i = x + step / 2; i < x + w; i += step) {
    ctx.beginPath(); ctx.arc(i, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(i, y + h, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let j = y + step / 2; j < y + h; j += step) {
    ctx.beginPath(); ctx.arc(x, j, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w, j, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStamp(ctx, cx, cy, color, dateText) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.2);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.92;
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 0, 135, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 112, 0, Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 30px Pretendard, sans-serif';
  ctx.fillText(t('소소 우체국 (소인)'), 0, -58);
  ctx.font = '800 66px Pretendard, sans-serif';
  ctx.fillText(dateText, 0, 6);
  ctx.font = '700 32px Pretendard, sans-serif';
  ctx.fillText(t('완료 (소인)'), 0, 66);
  ctx.restore();
}

export async function makeShareCard({ monthDay, dateDot, slotName, title, desc, memo }) {
  const head = `${t('오늘의 초대장')} · ${monthDay}${slotName ? ` · ${slotName}` : ''}`;
  const office = t('소소 우체국');
  const tagline = `${t('소중한 하루에 소소한 행복을 담아')} · tinyevent.kr`;
  await loadFonts([
    ['700 72px "Gowun Batang"', `${title}${office}`],
    ['700 34px Pretendard', `${head}${t('소소 우체국 (소인)')}${t('완료 (소인)')}`],
    ['800 66px Pretendard', dateDot],
    ['500 38px Pretendard', `${desc}${t('발신: 소소 우체국')}${t('수신: 오늘의 나')}${tagline}`],
    ['400 60px "Nanum Pen Script"', memo ? `“${memo}”` : '']
  ]);
  const bg = css('--color-bg', '#f6e7e1');
  const surface = css('--color-surface', '#fffbf5');
  const text = css('--color-text', '#3a2a2e');
  const sub = css('--color-text-sub', '#5f424a');
  const primary = css('--color-primary', '#7f3443');
  const accent = css('--color-accent', '#98211a');

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  /* 바탕 */
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  /* 초대장 종이 + 그림자 */
  const px = 110; const py = 150; const pw = W - px * 2; const ph = 930;
  ctx.save();
  ctx.shadowColor = 'rgba(80, 40, 40, 0.12)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = surface;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  perforate(ctx, px, py, pw, ph, bg);

  /* 마스킹테이프 */
  ctx.save();
  ctx.translate(W / 2, py + 4);
  ctx.rotate(-0.03);
  ctx.fillStyle = 'rgba(226, 160, 172, 0.55)';
  ctx.fillRect(-130, -28, 260, 56);
  ctx.restore();

  /* 글 */
  const tx = px + 80;
  const tw = pw - 160;
  let y = py + 120;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = primary;
  ctx.font = '700 34px Pretendard, sans-serif';
  ctx.fillText(head, tx, y);

  y += 100;
  ctx.fillStyle = text;
  ctx.font = '700 72px "Gowun Batang", serif';
  wrap(ctx, title, tw).slice(0, 3).forEach((l) => { ctx.fillText(l, tx, y); y += 96; });

  y += 10;
  ctx.fillStyle = sub;
  ctx.font = '500 38px Pretendard, sans-serif';
  wrap(ctx, desc, tw).slice(0, 3).forEach((l) => { ctx.fillText(l, tx, y); y += 60; });

  /* 점선 */
  const lineY = py + ph - 250;
  ctx.save();
  ctx.strokeStyle = sub;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 12]);
  ctx.beginPath(); ctx.moveTo(tx, lineY); ctx.lineTo(tx + tw, lineY); ctx.stroke();
  ctx.restore();

  /* 한 줄 기록 (손글씨) */
  if (memo) {
    ctx.fillStyle = text;
    ctx.font = '400 60px "Nanum Pen Script", cursive';
    /* 영어 한 줄은 60자라 3줄까지 */
    wrap(ctx, `“${memo}”`, tw - 250).slice(0, 3).forEach((l, i) => ctx.fillText(l, tx, lineY + 95 + i * 66));
  } else {
    ctx.fillStyle = sub;
    ctx.font = '500 36px Pretendard, sans-serif';
    ctx.fillText(t('발신: 소소 우체국'), tx, lineY + 95);
    ctx.fillText(t('수신: 오늘의 나'), tx, lineY + 150);
  }

  /* 소인 */
  drawStamp(ctx, px + pw - 170, lineY - 10, accent, dateDot);

  /* 아래 이름 */
  ctx.textAlign = 'center';
  ctx.fillStyle = primary;
  ctx.font = '700 46px "Gowun Batang", serif';
  ctx.fillText(office, W / 2, 1180);
  ctx.fillStyle = sub;
  ctx.font = '500 30px Pretendard, sans-serif';
  ctx.fillText(tagline, W / 2, 1236);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('이미지를 만들지 못했어요'))), 'image/png');
  });
}

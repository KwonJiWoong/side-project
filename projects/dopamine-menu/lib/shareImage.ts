/* 도장판 공유 이미지 (서버 없이 canvas로 1080×1350 PNG를 그림. 밝은 색 고정, 최근 5개) */
import { DAY_NAMES, addDays, dayIndexOf, getMonday, toDateKey, weekRange } from './date';
import type { StampItem } from './menu';

const C = { w: 1080, h: 1350, bg: '#ffffff', soft: '#f4f3f0', text: '#18181b', sub: '#45434a', primary: '#a51d14', line: '#c9c6c0' };
const FONT = "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t}…`;
}

/* 로고와 같은 도장 (64칸 기준 좌표를 크기에 맞춰 그림) */
function drawStamp(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const s = size / 64;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-12 * Math.PI) / 180);
  ctx.translate(-32 * s, -32 * s);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5 * s;
  ctx.beginPath(); ctx.arc(32 * s, 32 * s, 28 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(32 * s, 32 * s, 22.5 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(20 * s, 33 * s); ctx.lineTo(28 * s, 41 * s); ctx.lineTo(44 * s, 24 * s); ctx.stroke();
  ctx.restore();
}

export function drawShareImage(items: StampItem[], now = new Date()) {
  const monday = getMonday(now);
  const canvas = document.createElement('canvas');
  canvas.width = C.w;
  canvas.height = C.h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  const left = 120;
  const right = C.w - 120;

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, C.w, C.h);
  ctx.fillStyle = C.soft;
  roundRect(ctx, 60, 60, C.w - 120, C.h - 120, 48);
  ctx.fill();

  ctx.textBaseline = 'alphabetic';
  drawStamp(ctx, left + 24, 172, 52, C.primary);
  ctx.fillStyle = C.text;
  ctx.font = `800 40px ${FONT}`;
  ctx.fillText('도파민 메뉴판', left + 66, 186);

  ctx.font = `800 92px ${FONT}`;
  ctx.fillText(`이번 주 도장 ${items.length}개`, left, 340);
  ctx.fillStyle = C.sub;
  ctx.font = `700 38px ${FONT}`;
  ctx.fillText(weekRange(monday), left, 402);

  // 요일 7칸
  const cellW = (right - left) / 7;
  DAY_NAMES.forEach((name, i) => {
    const cx = left + cellW * i + cellW / 2;
    const key = toDateKey(addDays(monday, i));
    const count = items.filter((it) => it.date === key).length;
    ctx.fillStyle = C.bg;
    roundRect(ctx, cx - cellW / 2 + 6, 460, cellW - 12, 210, 28);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.text;
    ctx.font = `800 36px ${FONT}`;
    ctx.fillText(name, cx, 522);
    if (count > 0) {
      drawStamp(ctx, cx, 584, 76, C.primary);
      ctx.fillStyle = C.primary;
      ctx.font = `800 26px ${FONT}`;
      ctx.fillText(`${count}개`, cx, 652);
    } else {
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(cx, 590, 32, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.textAlign = 'left';
  });

  // 한 일 (최근 5개)
  ctx.fillStyle = C.text;
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText('이번 주에 한 딴짓', left, 780);
  const shown = items.slice().reverse().slice(0, 5);
  shown.forEach((it, i) => {
    const y = 860 + i * 66;
    ctx.fillStyle = C.primary;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText(`${DAY_NAMES[dayIndexOf(it.date)]} · ${it.time}분`, left, y);
    ctx.fillStyle = C.text;
    ctx.font = `700 36px ${FONT}`;
    ctx.fillText(fitText(ctx, it.title, right - left - 190), left + 190, y);
  });
  if (items.length > shown.length) {
    ctx.fillStyle = C.sub;
    ctx.font = `700 32px ${FONT}`;
    ctx.fillText(`외 ${items.length - shown.length}개`, left, 860 + shown.length * 66);
  }

  ctx.fillStyle = C.sub;
  ctx.font = `700 34px ${FONT}`;
  ctx.fillText('숏폼 대신 딴짓 한 판 · phonedownplz.com', left, C.h - 130);
  return canvas;
}

/* 공유 창이 되면 공유, 안 되면 내려받기. 결과: 'share' | 'download' | 'cancel' */
export async function shareBoard(items: StampItem[]): Promise<'share' | 'download' | 'cancel'> {
  if (document.fonts) await document.fonts.ready;
  const canvas = drawShareImage(items);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('blob');
  const file = new File([blob], `dopamine-menu-${toDateKey(getMonday(new Date()))}.png`, { type: 'image/png' });
  const text = `이번 주 숏폼 대신 딴짓 도장 ${items.length}개 찍었어요. https://phonedownplz.com/`;

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: '이번 주 도장판 | 도파민 메뉴판', text });
      return 'share';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancel';
      throw e;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'download';
}

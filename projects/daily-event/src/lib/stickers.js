/* 스티커 받기 계산: 대부분 날짜별 기록(days)에서 계산하고,
   기록에 없는 것(첫 인사 · 알려 주기 · 열쇠 저장)만 data.stk에 받은 날짜를 남김 */
import { STICKERS } from '../data/stickers.js';
import { isSpecialId, LETTER_ID } from './pick.js';
import { addDays, fromKey } from './date.js';
import { loadData, saveData } from './storage.js';

/* 받은 스티커 { id: 받은 날짜 키 } */
export function earnedStickers(data, today, boxOn) {
  const days = data.days || {};
  const keys = Object.keys(days).sort();
  const out = {};
  const first = (pred) => keys.find((k) => pred(days[k], k));
  const nth = (pred, n) => {
    let c = 0;
    return keys.find((k) => (pred(days[k]) ? (c += 1) === n : false));
  };
  const stk = data.stk || {};

  if (data.type) out.welcome = stk.welcome || keys[0] || today;
  const set = (id, k) => { if (k) out[id] = k; };
  set('first-open', first((r) => r?.opened));
  set('first-stamp', first((r) => r?.done));
  ['student', 'worker', 'free'].forEach((t) => set(`type-${t}`, first((r) => r?.done && r.type === t)));
  set('five', nth((r) => r?.done, 5));
  set('memo10', nth((r) => r?.memo?.trim(), 10));
  set('sparkle', first((r) => r?.opened && isSpecialId(r.eventId)));
  set('letter', first((r) => r?.done && r.eventId === LETTER_ID));
  /* 월~일 7칸이 다 찬 첫 주 (그 주 일요일) */
  const week = keys.find((k) => {
    if (fromKey(k).getDay() !== 0) return false;
    for (let i = 0; i < 7; i += 1) if (!days[addDays(k, -i)]?.done) return false;
    return true;
  });
  set('week', week);
  set('share', stk.share);
  if (boxOn) set('key', stk.key);
  return out;
}

/* 수첩에 보일 칸: 유형 스티커는 내 유형 1칸 + 다른 유형은 받았을 때만 (보너스) */
export function bookSlots(data, earned) {
  return STICKERS.filter((s) => !s.type || s.type === (data.type || 'worker') || earned[s.id]);
}

/* 기록에 없는 스티커 받은 날 남기기 (이미 있으면 그대로) */
export const withStk = (data, id, today) => (data.stk?.[id] ? data : { ...data, stk: { ...(data.stk || {}), [id]: today } });

/* 글 페이지처럼 앱 밖에서 알려 주기를 했을 때: 저장된 기록에 바로 남김 */
export function persistStk(id, today) {
  const d = loadData();
  if (!d.type || d.stk?.[id]) return;
  saveData(withStk(d, id, today));
}

/* "2026. 12. 8" */
export const dotDate = (key) => {
  const d = fromKey(key);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}`;
};

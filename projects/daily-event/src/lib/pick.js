/* 오늘의 초대장 고르기
   - 날짜 + 유형으로 정해지는 값이라 같은 날 다시 열어도 같은 초대장
   - 최근 7일에 받은 초대장은 빼고 고름 */
import { addDays } from './date.js';

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function recentIds(days, todayKey) {
  const ids = new Set();
  for (let i = 1; i <= 7; i += 1) {
    const rec = days[addDays(todayKey, -i)];
    if (rec?.eventId) ids.add(rec.eventId);
    if (rec?.firstId) ids.add(rec.firstId);
  }
  return ids;
}

export function pickEvent(events, type, todayKey, days, exclude = []) {
  const mine = events.filter((ev) => ev.types.includes(type));
  const recent = recentIds(days, todayKey);
  let pool = mine.filter((ev) => !recent.has(ev.id) && !exclude.includes(ev.id));
  if (!pool.length) pool = mine.filter((ev) => !exclude.includes(ev.id));
  if (!pool.length) return null;
  const salt = exclude.length ? `-swap${exclude.length}` : '';
  return pool[hash(`${todayKey}-${type}${salt}`) % pool.length];
}

/* ---------- 반짝 우표(특별) 초대장 ---------- */
/* 약 20일에 한 번. 날짜 + 유형으로 정해져서 새로고침해도 바뀌지 않음.
   처음 쓰는 날과 최근 7일 안에 반짝 초대장을 받은 경우는 제외 */
export const SPECIAL_EVERY = 20;
export const isSpecialId = (id) => typeof id === 'string' && id.startsWith('x');

export function isSpecialDay(todayKey, type, days) {
  if (!type) return false;
  const rec = days[todayKey];
  if (rec?.eventId) return isSpecialId(rec.eventId);
  const before = Object.keys(days).some((k) => k < todayKey && days[k]?.opened);
  if (!before) return false;
  for (let i = 1; i <= 7; i += 1) {
    if (isSpecialId(days[addDays(todayKey, -i)]?.eventId)) return false;
  }
  return hash(`${todayKey}-${type}-special`) % SPECIAL_EVERY === 0;
}

/* 최근 60일에 받은 반짝 초대장은 빼고 고름 */
export function pickSpecial(special, todayKey, days, exclude = []) {
  const seen = new Set();
  for (let i = 1; i <= 60; i += 1) {
    const id = days[addDays(todayKey, -i)]?.eventId;
    if (isSpecialId(id)) seen.add(id);
  }
  let pool = special.filter((ev) => !seen.has(ev.id) && !exclude.includes(ev.id));
  if (!pool.length) pool = special.filter((ev) => !exclude.includes(ev.id));
  if (!pool.length) return null;
  const salt = exclude.length ? `-swap${exclude.length}` : '';
  return pool[hash(`${todayKey}-special${salt}`) % pool.length];
}

/* 미래의 나에게 편지(x01): 30일 뒤에 열림 */
export const LETTER_ID = 'x01';
export const LETTER_DAYS = 30;
/* 오늘 도착한(열 수 있는) 편지 중 아직 안 읽은 가장 오래된 것 */
export function arrivedLetter(days, todayKey) {
  return Object.keys(days)
    .filter((k) => {
      const r = days[k];
      return r?.eventId === LETTER_ID && r.done && r.memo?.trim() && !r.letterRead && addDays(k, LETTER_DAYS) <= todayKey;
    })
    .sort()[0] || null;
}
/* 아직 열리지 않은 편지인지 (달력 · 지난 한 줄에서 내용 숨김) */
export const letterLocked = (key, rec, todayKey) => rec?.eventId === LETTER_ID && addDays(key, LETTER_DAYS) > todayKey;

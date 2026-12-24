/* 메뉴판 규칙 (화면과 상관없는 순수 함수) — 저장값 읽기 · 뽑기 규칙 */
import { ACTIVITIES, BY_ID, TIMES, type Activity, type PlaceFilter, type Time } from './activities';
import { getMonday, toDateKey } from './date';
import { KEY, isObject, readJSON, store, writeJSON } from './storage';

export const CHANGE_LIMIT = 3;   // 하루에 [다른 거] 횟수 (시간 탭 모두 합쳐서)
export const RECENT_SIZE = 3;    // 최근 뽑은 것 몇 개를 다시 안 나오게 할지

export interface Today { date: string; changesLeft: number; picks: Partial<Record<Time, string>> }
export type Recent = Record<Time, string[]>;
export interface Timer { id: string; title: string; desc: string; category: string; time: Time; startAt: number; duration: number; isDone: boolean }
export interface StampItem { date: string; id: string; title: string; time: Time; category: string }
export interface Stamps { weekStart: string; items: StampItem[] }

/* 저장값 불러오기 (날짜가 바뀌었으면 새로 시작) */
export function loadToday(now = new Date()): Today {
  const date = toDateKey(now);
  const saved = readJSON<Today>(KEY.today);
  if (isObject(saved) && saved.date === date && isObject(saved.picks)) {
    const left = Number(saved.changesLeft);
    return { date, changesLeft: Number.isInteger(left) ? Math.min(Math.max(left, 0), CHANGE_LIMIT) : CHANGE_LIMIT, picks: saved.picks };
  }
  const fresh: Today = { date, changesLeft: CHANGE_LIMIT, picks: {} };
  writeJSON(KEY.today, fresh);
  return fresh;
}

export function loadStamps(now = new Date()): Stamps {
  const weekStart = toDateKey(getMonday(now));
  const saved = readJSON<Stamps>(KEY.stamps);
  if (isObject(saved) && saved.weekStart === weekStart && Array.isArray(saved.items)) {
    return { weekStart, items: saved.items.filter((it) => isObject(it) && typeof it.title === 'string' && typeof it.date === 'string') };
  }
  const fresh: Stamps = { weekStart, items: [] };
  writeJSON(KEY.stamps, fresh);
  return fresh;
}

export function loadRecent(): Recent {
  const saved = readJSON<Recent>(KEY.recent);
  return Object.fromEntries(TIMES.map((t) => [t, isObject(saved) && Array.isArray(saved[t]) ? saved[t].slice(0, RECENT_SIZE) : []])) as Recent;
}

export function loadTimer(): Timer | null {
  const saved = readJSON<Timer>(KEY.timer);
  const isValid = isObject(saved) && typeof saved.title === 'string'
    && Number.isFinite(saved.startAt) && Number.isFinite(saved.duration) && TIMES.includes(saved.time);
  if (!isValid) store.remove(KEY.timer);
  return isValid ? saved : null;
}

export function loadPlace(): PlaceFilter {
  const saved = store.get(KEY.place);
  return saved === 'home' || saved === 'out' || saved === 'all' ? saved : 'all';
}

/* 뽑기: 장소에 맞는 것 중 최근 3개와 지금 카드는 빼고 하나 */
export function drawActivity(time: Time, place: PlaceFilter, today: Today, recent: Recent) {
  let pool = ACTIVITIES.filter((a) => a.time === time && (place === 'all' || a.place === place));
  if (!pool.length) pool = ACTIVITIES.filter((a) => a.time === time);
  const current = today.picks[time];
  const recentIds = recent[time];
  let candidates = pool.filter((a) => !recentIds.includes(a.id) && a.id !== current);
  if (!candidates.length) candidates = pool.filter((a) => a.id !== current);
  if (!candidates.length) candidates = pool;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];

  const nextToday: Today = { ...today, picks: { ...today.picks, [time]: pick.id } };
  const nextRecent: Recent = { ...recent, [time]: [pick.id, ...recentIds.filter((id) => id !== pick.id)].slice(0, RECENT_SIZE) };
  writeJSON(KEY.today, nextToday);
  writeJSON(KEY.recent, nextRecent);
  return { pick, today: nextToday, recent: nextRecent };
}

export const getPick = (today: Today | null, time: Time): Activity | null => {
  const id = today?.picks[time];
  return id ? BY_ID[id] ?? null : null;
};

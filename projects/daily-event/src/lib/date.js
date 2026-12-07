/* 날짜 도구 — 모두 이 기기의 현지 시간 기준 */
import { IS_EN } from '../i18n/index.js';

const WEEK = IS_EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['일', '월', '화', '수', '목', '금', '토'];
const WEEK_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key, n) {
  const date = fromKey(key);
  date.setDate(date.getDate() + n);
  return toKey(date);
}

/* 11월 24일 화요일 / Tuesday, Nov 24 */
export function formatLong(key) {
  const d = fromKey(key);
  if (IS_EN) return `${WEEK_LONG[d.getDay()]}, ${MONTH[d.getMonth()]} ${d.getDate()}`;
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`;
}

/* 12월 3일 / Dec 3 */
export function formatMonthDay(key) {
  const d = typeof key === 'string' ? fromKey(key) : key;
  return IS_EN ? `${MONTH[d.getMonth()]} ${d.getDate()}` : `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/* 2026년 12월 / December 2026 */
export function formatMonth(y, m) {
  return IS_EN ? `${MONTH_LONG[m]} ${y}` : `${y}년 ${m + 1}월`;
}

/* 12월 / December */
export function monthName(m) {
  return IS_EN ? MONTH_LONG[m] : `${m + 1}월`;
}

/* 화요일 / Tuesday */
export function weekdayLong(d) {
  return IS_EN ? WEEK_LONG[d.getDay()] : `${WEEK[d.getDay()]}요일`;
}

/* 11.24 */
export function formatDot(key) {
  const d = fromKey(key);
  return `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`;
}

/* 한 달 달력: 일요일 시작, 빈칸은 null */
export function monthWeeks(year, month) {
  const first = new Date(year, month, 1).getDay();
  const last = new Date(year, month + 1, 0).getDate();
  const cells = Array(first).fill(null);
  for (let day = 1; day <= last; day += 1) cells.push(toKey(new Date(year, month, day)));
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export const WEEKDAYS = WEEK;

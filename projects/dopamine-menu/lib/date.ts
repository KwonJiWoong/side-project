/* 날짜 · 시간 도우미 */
export const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];

const pad2 = (n: number) => String(n).padStart(2, '0');

export const toDateKey = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function getMonday(d: Date) {
  const day = (d.getDay() + 6) % 7; // 월=0 … 일=6
  return addDays(d, -day);
}

export const dayIndexOf = (dateKey: string) => (new Date(`${dateKey}T00:00:00`).getDay() + 6) % 7;

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

export function formatHour(ms: number) {
  const d = new Date(ms);
  const h = d.getHours();
  const half = h < 12 ? '오전' : '오후';
  return `${half} ${h % 12 === 0 ? 12 : h % 12}시 ${pad2(d.getMinutes())}분`;
}

export const formatMonthDay = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일`;
export const weekRange = (monday: Date) => `${formatMonthDay(monday)}(월) ~ ${formatMonthDay(addDays(monday, 6))}(일)`;

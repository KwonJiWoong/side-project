/* 주간 우체국 편지: 새 주(월요일 시작)에 처음 열면 지난주 소인을 모아 보여 줌.
   연속 기록이 아니라 '모인 개수'만 말하고, 소인이 0개면 편지를 보내지 않음 */
import { addDays, fromKey } from './date.js';
import { isSpecialId } from './pick.js';

const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];

/* 그 주 월요일 */
export function mondayOf(key) {
  const day = fromKey(key).getDay(); // 0 일요일
  return addDays(key, day === 0 ? -6 : 1 - day);
}

/* 보여 줄 편지 (없으면 null) */
export function weeklyLetter(days, todayKey, seen) {
  const start = addDays(mondayOf(todayKey), -7);
  if (seen === start) return null;
  const cells = DAY_NAMES.map((name, i) => {
    const key = addDays(start, i);
    const rec = days[key];
    return { key, name, done: Boolean(rec?.done), special: Boolean(rec?.done && isSpecialId(rec.eventId)) };
  });
  const count = cells.filter((c) => c.done).length;
  if (!count) return null;
  return { start, end: addDays(start, 6), cells, count };
}

/* 개수별 문구 */
export function weeklyText(count) {
  if (count >= 7) {
    return {
      title: '소소한 행복으로 일주일을 가득 채우셨네요',
      body: '일곱 칸이 모두 찬 우표 한 장이 완성됐어요. 이번 주도 천천히, 소소하게 가요.'
    };
  }
  if (count >= 3) {
    return {
      title: `지난주엔 소인 ${count}개가 모였어요`,
      body: '작은 행복이 차곡차곡 쌓이고 있어요. 이번 주도 하나씩 모아 봐요.'
    };
  }
  return {
    title: '바쁜 한 주에도 소인을 남겼네요',
    body: '바쁜 와중에 남긴 소인이라 더 반가워요. 이번 주도 천천히 가요.'
  };
}

/* 처음 온 사람 / 다시 온 사람 — 메인 아래 소개 · 질문 · 공유 띠를 다르게 보여 줌 (CSS: html[data-visit])
   다시 온 사람: 소인을 한 번이라도 찍었거나, 첫 방문일이 오늘이 아님 */
import { toKey } from './date.js';

const FIRST_KEY = 'daily-event-first';

function firstDay(today) {
  try {
    const saved = localStorage.getItem(FIRST_KEY);
    if (saved) return saved;
    localStorage.setItem(FIRST_KEY, today);
  } catch {
    /* 저장이 막혀 있으면 오늘을 첫날로 봄 */
  }
  return today;
}

export function visitState(data, today = toKey(new Date())) {
  const days = Object.entries(data.days || {});
  if (days.some(([key, rec]) => rec?.done || key < today)) return 'return';
  return firstDay(today) < today ? 'return' : 'new';
}

export function applyVisit(data) {
  const root = document.documentElement;
  root.dataset.visit = visitState(data);
  /* 3단계 안내 첫 그림: 고른 하루의 스티커 */
  const img = document.querySelector('[data-step-type]');
  if (img && ['student', 'worker', 'free'].includes(data.type)) img.src = `/stickers/type-${data.type}-sm.webp`;
}

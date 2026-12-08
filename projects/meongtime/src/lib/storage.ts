// ===== 브라우저 저장 (localStorage를 못 쓰면 조용히 건너뜀) =====
import type { SceneName } from './site';

export type Settings = {
  theme: SceneName;
  timer: number;
  sound: boolean;
  volume: number;
};

export const DEFAULT_SETTINGS: Settings = { theme: 'fire', timer: 10, sound: false, volume: 5 };

export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장 불가 */
  }
}

export function loadSettings(): Settings {
  const s = { ...DEFAULT_SETTINGS, ...load<Partial<Settings>>('meong:settings', {}) };
  if (!['fire', 'rain', 'snow'].includes(s.theme)) s.theme = 'fire';
  return s;
}

// ----- 멍때린 시간 기록 -----
type Log = Record<string, number>;

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addSeconds(sec: number): void {
  if (sec < 1) return;
  const log = load<Log>('meong:log', {});
  const key = dayKey(new Date());
  log[key] = (log[key] || 0) + Math.round(sec);
  // 60일 넘은 기록은 정리
  const limit = dayKey(new Date(Date.now() - 60 * 864e5));
  Object.keys(log).forEach((k) => {
    if (k < limit) delete log[k];
  });
  save('meong:log', log);
}

export function getStats(): { today: number; week: number } {
  const log = load<Log>('meong:log', {});
  const now = new Date();
  const today = log[dayKey(now)] || 0;
  // 이번 주는 월요일부터
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  let week = 0;
  for (let i = 0; i < 7; i++) {
    week += log[dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))] || 0;
  }
  return { today, week };
}

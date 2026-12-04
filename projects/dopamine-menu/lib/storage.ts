/* 브라우저 저장소 (localStorage). 쓸 수 없는 환경이면 메모리에만 보관
 * 키 이름은 예전 버전과 같아야 기존 이용자의 기록이 이어진다 */
export const KEY = {
  today: 'dopamine-today',
  recent: 'dopamine-recent',
  timer: 'dopamine-timer',
  stamps: 'dopamine-stamps',
  place: 'dopamine-place',
  intro: 'dopamine-intro',
  install: 'dopamine-install'
} as const;

const memory: Record<string, string> = {};
let checked = false;
let ok = true;

export function isStorageOk() {
  if (checked) return ok;
  checked = true;
  try {
    localStorage.setItem('dopamine-test', '1');
    localStorage.removeItem('dopamine-test');
  } catch {
    ok = false;
  }
  return ok;
}

export const store = {
  get(key: string): string | null {
    if (!isStorageOk()) return key in memory ? memory[key] : null;
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key: string, value: string) {
    if (!isStorageOk()) { memory[key] = value; return; }
    try { localStorage.setItem(key, value); } catch { /* 무시 */ }
  },
  remove(key: string) {
    if (!isStorageOk()) { delete memory[key]; return; }
    try { localStorage.removeItem(key); } catch { /* 무시 */ }
  }
};

export function readJSON<T = unknown>(key: string): T | null {
  try { return JSON.parse(store.get(key) ?? 'null') as T; } catch { return null; }
}

export function writeJSON(key: string, value: unknown) {
  store.set(key, JSON.stringify(value));
}

export const isObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object';

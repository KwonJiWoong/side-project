/* 사서함: 기록을 열쇠로 잠가서 서버(/api/box)에 보관 · 다른 기기에서 열기
   열쇠(88비트)는 기기에만 있고, 서버에는 열쇠에서 만든 번호와 잠긴 기록만 감 */
import { BOX } from '../config.js';
import { mergeDays } from './transfer.js';

const KEY_STORE = 'daily-event-box';
const enc = new TextEncoder();
const dec = new TextDecoder();

/* ---------- 켜짐 여부 (공개 전에는 주소 끝 ?box 로만 시험) ---------- */
export const boxEnabled = () => {
  if (BOX.enabled) return true;
  try {
    return /[?&]box\b/.test(location.search) || sessionStorage.getItem('box-test') === '1';
  } catch {
    return false;
  }
};

/* ---------- base64 ---------- */
const toB64 = (bytes) => btoa(String.fromCharCode(...bytes));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toB64Url = (bytes) => toB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64Url = (s) => fromB64(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const bigB64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

/* ---------- 열쇠 (11바이트 = 88비트 = 단어 8개) ---------- */
export const KEY_BYTES = 11;
export const WORD_COUNT = 8;

export function newKey() {
  return crypto.getRandomValues(new Uint8Array(KEY_BYTES));
}

/* 기기에 저장한 사서함 정보 { k: 열쇠(base64url), v: 서버 버전, at: 마지막 저장 시각 } */
export function loadBox() {
  try {
    const b = JSON.parse(localStorage.getItem(KEY_STORE) || 'null');
    if (b?.k && fromB64Url(b.k).length === KEY_BYTES) return b;
  } catch {
    /* 저장 공간을 못 쓰면 없음 */
  }
  return null;
}
export function saveBox(box) {
  try {
    localStorage.setItem(KEY_STORE, JSON.stringify(box));
  } catch {
    /* 저장 실패는 무시 (다음에 다시) */
  }
}
export function ensureBox() {
  const b = loadBox();
  if (b) return b;
  const box = { k: toB64Url(newKey()), v: 0, at: 0 };
  saveBox(box);
  return box;
}
export const keyBytes = (box) => fromB64Url(box.k);

/* 다른 사서함으로 바꾸기 전 열쇠 — 30일 동안 [예전 기록으로 되돌리기] */
const PREV_STORE = 'daily-event-box-prev';
const PREV_DAYS = 30;
export function savePrev(k) {
  try {
    localStorage.setItem(PREV_STORE, JSON.stringify({ k, until: Date.now() + PREV_DAYS * 86400000 }));
  } catch { /* 저장 실패는 무시 */ }
}
export function loadPrev() {
  try {
    const p = JSON.parse(localStorage.getItem(PREV_STORE) || 'null');
    if (p?.k && p.until > Date.now()) return p;
    localStorage.removeItem(PREV_STORE);
  } catch { /* 없음 */ }
  return null;
}
export function clearPrev() {
  try { localStorage.removeItem(PREV_STORE); } catch { /* 없음 */ }
}

/* 열쇠 ↔ 단어 8개 */
export async function keyToWords(bytes) {
  const { BOX_WORDS } = await import('../data/boxWords.js');
  let bits = '';
  bytes.forEach((b) => { bits += b.toString(2).padStart(8, '0'); });
  return Array.from({ length: WORD_COUNT }, (_, i) => BOX_WORDS[parseInt(bits.slice(i * 11, i * 11 + 11), 2)]);
}
/* 단어 → 열쇠. 모르는 단어가 있으면 { bad: [순서] } */
export async function wordsToKey(words) {
  const { BOX_WORDS } = await import('../data/boxWords.js');
  const list = words.map((w) => w.trim().normalize('NFC'));
  const bad = [];
  let bits = '';
  list.forEach((w, i) => {
    const n = BOX_WORDS.indexOf(w);
    if (n < 0) bad.push(i + 1);
    bits += (n < 0 ? 0 : n).toString(2).padStart(11, '0');
  });
  if (list.length !== WORD_COUNT || bad.length) return { bad: bad.length ? bad : [list.length + 1] };
  return { key: Uint8Array.from({ length: KEY_BYTES }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8), 2)) };
}

/* QR · 링크: https://tinyevent.kr/#box=<열쇠> (#뒤라 서버 · 통계로 가지 않음) */
export const boxLink = (box) => `${location.origin}/#box=${box.k}`;
export function readBoxHash() {
  const m = location.hash.match(/[#&]box=([A-Za-z0-9_-]{15})\b/);
  if (!m) return null;
  try {
    return fromB64Url(m[1]).length === KEY_BYTES ? m[1] : null;
  } catch {
    return null;
  }
}
export function clearBoxHash() {
  if (location.hash.includes('box=')) history.replaceState(null, '', location.pathname + location.search);
}
export const keyToB64Url = toB64Url;

/* ---------- 열쇠에서 번호 · 잠금 키 만들기 ---------- */
const cache = new Map();
async function derive(box) {
  if (cache.has(box.k)) return cache.get(box.k);
  const raw = keyBytes(box);
  const idBuf = await crypto.subtle.digest('SHA-256', new Uint8Array([...raw, ...enc.encode('box-id')]));
  const base = await crypto.subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveKey']);
  const aes = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('tinyevent-box-v1'), iterations: 210000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
  const out = { id: hex(idBuf), aes };
  cache.set(box.k, out);
  return out;
}

/* ---------- 잠그기 · 풀기 (가능하면 압축) ---------- */
async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}
async function lock(aes, obj) {
  let body = enc.encode(JSON.stringify(obj));
  let flag = 0;
  if (typeof CompressionStream === 'function') {
    body = await pipe(body, new CompressionStream('deflate-raw'));
    flag = 1;
  }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, new Uint8Array([flag, ...body])));
  return bigB64(new Uint8Array([...iv, ...ct]));
}
async function unlock(aes, blob) {
  const all = fromB64(blob);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, aes, all.slice(12)));
  const body = plain[0] === 1 ? await pipe(plain.slice(1), new DecompressionStream('deflate-raw')) : plain.slice(1);
  return JSON.parse(dec.decode(body));
}

/* ---------- 서버 ---------- */
async function api(payload) {
  const body = JSON.stringify(payload);
  const sha = hex(await crypto.subtle.digest('SHA-256', enc.encode(body)));
  const r = await fetch(BOX.api, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-amz-content-sha256': sha },
    body
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok && r.status !== 409) throw new Error(`box ${r.status}`);
  return { status: r.status, ...json };
}

/* 사서함에 보관하는 것: 고른 하루 + 날짜별 기록 */
const pick = (data) => ({ type: data.type || null, days: data.days || {}, stk: data.stk || {} });
/* 스티커 받은 날(data.stk) 합치기: 같은 스티커면 이른 날 */
const mergeStk = (a = {}, b = {}) => {
  const out = { ...b, ...a };
  Object.keys(b).forEach((k) => { if (a[k] && b[k] < a[k]) out[k] = b[k]; });
  return out;
};

/* 다른 사서함 미리 보기 (아직 바꾸지 않음) → { empty } | { cleared } | { remote, version } */
export async function peekBox(box) {
  const { id, aes } = await derive(box);
  const r = await api({ op: 'get', id });
  if (r.cleared) return { cleared: true };
  if (r.empty) return { empty: true };
  return { remote: await unlock(aes, r.blob), version: r.version };
}

/* 서버 기록 받아서 지금 기록과 합침 → { data(합친 것), changed(서버에 다시 올릴지), empty } */
export async function pullBox(box, data) {
  const { id, aes } = await derive(box);
  const r = await api({ op: 'get', id });
  if (r.cleared) return { cleared: true };
  if (r.empty) return { data, changed: Object.keys(data.days || {}).length > 0, empty: true, version: 0 };
  const remote = await unlock(aes, r.blob);
  const days = mergeDays(data.days || {}, remote.days || {});
  const merged = { ...data, type: data.type || remote.type, days, stk: mergeStk(data.stk, remote.stk) };
  const changed = JSON.stringify(pick(merged)) !== JSON.stringify(pick(remote));
  return { data: merged, changed, empty: false, version: r.version, remoteDays: Object.keys(remote.days || {}).length };
}

/* 올리기. 다른 기기가 먼저 올렸으면(409) 합쳐서 한 번 더 → { version, data } */
export async function pushBox(box, data) {
  const { id, aes } = await derive(box);
  let cur = data;
  let version = box.v || 0;
  for (let i = 0; i < 2; i += 1) {
    const r = await api({ op: 'put', id, blob: await lock(aes, pick(cur)), version });
    if (r.status !== 409) return { version: r.version, data: cur };
    if (r.cleared) return { cleared: true };
    if (r.empty) { version = 0; continue; }
    const remote = await unlock(aes, r.blob);
    cur = { ...cur, type: cur.type || remote.type, days: mergeDays(cur.days || {}, remote.days || {}), stk: mergeStk(cur.stk, remote.stk) };
    version = r.version;
  }
  throw new Error('box conflict');
}

export async function deleteBox(box) {
  const { id } = await derive(box);
  await api({ op: 'delete', id });
}

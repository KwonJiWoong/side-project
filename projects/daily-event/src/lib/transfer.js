/* 기록 옮기기: 기록을 링크(# 뒤)에 담아 다른 브라우저로 넘김. 서버로는 보내지 않음 */
const PREFIX = '#import=';
const TYPES = ['student', 'worker', 'free'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[a-z]{1,3}\d{1,4}$/;

/* 진행 단계: 열기 1 · 다른 초대장 2 · 도전 4 · 완료 8 · 미래 편지 읽음 16 */
const flagsOf = (r) => (r.opened ? 1 : 0) | (r.swapped ? 2 : 0) | (r.accepted ? 4 : 0) | (r.done ? 8 : 0) | (r.letterRead ? 16 : 0);

const toB64 = (bytes) => {
  let s = '';
  bytes.forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (str) => {
  const b = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

async function pipe(bytes, Stream) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw')));
  return new Uint8Array(await res.arrayBuffer());
}

/* 기록 → 링크 */
export async function makeTransferLink(data) {
  const d = Object.entries(data.days || {}).map(([date, r]) => {
    const t = TYPES.indexOf(r.type ?? data.type);
    return [date, r.eventId || '', r.firstId && r.firstId !== r.eventId ? r.firstId : '', flagsOf(r), r.memo || '', t];
  });
  const json = JSON.stringify({ v: 1, t: data.type, d });
  let bytes = new TextEncoder().encode(json);
  let mark = 'p';
  if (typeof CompressionStream === 'function') {
    try { bytes = await pipe(bytes, CompressionStream); mark = 'z'; } catch { /* 압축 없이 */ }
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${PREFIX}${mark}${toB64(bytes)}`;
}

export const hasTransfer = () => window.location.hash.startsWith(PREFIX);

/* 링크 → 기록 (형식이 이상한 값은 버림) */
export async function readTransfer() {
  const raw = window.location.hash.slice(PREFIX.length);
  const mark = raw[0];
  let bytes = fromB64(raw.slice(1));
  if (mark === 'z') {
    if (typeof DecompressionStream !== 'function') throw new Error('unsupported');
    bytes = await pipe(bytes, DecompressionStream);
  } else if (mark !== 'p') throw new Error('bad');
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  if (obj?.v !== 1 || !Array.isArray(obj.d)) throw new Error('bad');

  const days = {};
  obj.d.slice(0, 3660).forEach((row) => {
    if (!Array.isArray(row)) return;
    const [date, eventId, firstId, flags, memo, t] = row;
    if (!DATE_RE.test(date) || !ID_RE.test(eventId) || typeof flags !== 'number') return;
    days[date] = {
      type: TYPES[t] ?? (TYPES.includes(obj.t) ? obj.t : null),
      eventId,
      firstId: ID_RE.test(firstId) ? firstId : eventId,
      opened: Boolean(flags & 1),
      swapped: Boolean(flags & 2),
      accepted: Boolean(flags & 4),
      done: Boolean(flags & 8),
      letterRead: Boolean(flags & 16),
      memo: typeof memo === 'string' ? memo.slice(0, 30) : ''
    };
  });
  return { type: TYPES.includes(obj.t) ? obj.t : null, days };
}

/* 주소창에서 기록 지우기 (방문 기록에 남지 않게) */
export function clearTransferHash() {
  const url = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, '', url);
}

/* 합치기: 같은 날이면 더 진행된 쪽을 통째로 남김.
   한 줄 기록은 남긴 쪽 것을 따르고, 비어 있으면 같은 초대장일 때만 다른 쪽 기록으로 채움 */
const progress = (r) => (r.done ? 3 : r.accepted ? 2 : r.opened ? 1 : 0);
export function mergeDays(mine, incoming) {
  const out = { ...mine };
  Object.entries(incoming).forEach(([date, inc]) => {
    const cur = out[date];
    if (!cur) { out[date] = { ...inc }; return; }
    const [keep, other] = progress(inc) > progress(cur) ? [inc, cur] : [cur, inc];
    const merged = { ...keep };
    if (other.eventId === keep.eventId && (cur.memoAt || inc.memoAt)) {
      /* 같은 초대장이면 더 나중에 고친 한 줄 기록을 남김 (지운 것도 전해짐) */
      const newer = (inc.memoAt || 0) > (cur.memoAt || 0) ? inc : cur;
      merged.memo = newer.memo || '';
      merged.memoAt = newer.memoAt;
    } else if (!merged.memo && other.memo && other.eventId === keep.eventId) merged.memo = other.memo;
    merged.swapped = Boolean(cur.swapped || inc.swapped);
    if (cur.letterRead || inc.letterRead) merged.letterRead = true;
    out[date] = merged;
  });
  return out;
}

/* 겹치는 날짜 수 */
export const overlapCount = (mine, incoming) => Object.keys(incoming).filter((d) => mine[d]).length;

/* 카카오톡 앱 안에서 바깥 브라우저(Safari · Chrome)로 열기 */
export const IN_KAKAO = /KAKAOTALK/i.test(navigator.userAgent);
export const openInBrowser = (url) => {
  window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
};

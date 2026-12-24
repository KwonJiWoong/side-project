/* 사서함 동기화 훅: 처음 열 때 받아서 합치고, 기록이 바뀌면 3초 뒤 올림.
   다른 사서함을 열면 이 기기 기록을 그 사서함 기록으로 완전히 바꿈 (확인 단계 뒤) */
import { useCallback, useEffect, useRef, useState } from 'react';
import { boxEnabled, ensureBox, saveBox, loadBox, pullBox, pushBox, peekBox, deleteBox, savePrev, loadPrev, clearPrev, readBoxHash, clearBoxHash, keyToB64Url } from './box.js';
import { track } from './analytics.js';
import { withStk } from './stickers.js';
import { toKey } from './date.js';

/* 다른 기기에서 [기록 모두 지우기]를 했으면 이 기기도 지우고 새로 시작 */
const CLEARED_FLAG = 'box-cleared';
/* 기록만 비우고 설정(고른 하루 · 테마 등)은 남김. 열쇠는 새로 */
function resetLocal() {
  try {
    const d = JSON.parse(localStorage.getItem('daily-event') || '{}');
    /* 사서함에 함께 보관되는 것(고른 하루 · 기록 · 스티커)은 모두 비우고 처음부터. 화면 설정(테마 등)만 남김 */
    localStorage.setItem('daily-event', JSON.stringify({ ...d, type: null, days: {}, stk: {}, stkSeen: [], weeklySeen: null, boxKeySaved: false, boxNudgeStamp: false, boxIntroSeen: true }));
    localStorage.removeItem('daily-event-box');
  } catch { /* 없음 */ }
}
function wipeAndReload() {
  resetLocal();
  try { sessionStorage.setItem(CLEARED_FLAG, '1'); } catch { /* 없음 */ }
  location.replace(location.pathname + location.search);
}
/* 지운 뒤 다시 열 때 안내: '1' = 다른 기기에서 지움, 'self' = 이 기기에서 지움 */
const readClearedFlag = () => {
  try {
    const v = sessionStorage.getItem(CLEARED_FLAG) || false;
    sessionStorage.removeItem(CLEARED_FLAG);
    return v;
  } catch {
    return false;
  }
};

const snap = (data) => JSON.stringify({ type: data.type || null, days: data.days || {}, stk: data.stk || {} });

export default function useBox(data, setData) {
  const on = boxEnabled();
  const [box, setBox] = useState(() => (on ? ensureBox() : null));
  const [state, setState] = useState(on ? 'syncing' : 'off'); /* off | syncing | saved | offline */
  const [message, setMessage] = useState('');
  const [clearedElsewhere, setClearedElsewhere] = useState(readClearedFlag);
  /* 열쇠 보기를 다른 화면(안내 카드)에서 요청 */
  const [keyRequested, setKeyRequested] = useState(false);
  /* 다른 사서함으로 바꾸기 확인 대기 { k, remote, version, method, count } · QR로 왔을 때 오류 안내 */
  const [pending, setPending] = useState(null);
  const [qrNotice, setQrNotice] = useState('');
  const [appliedAt, setAppliedAt] = useState(0);
  const [prev, setPrev] = useState(() => (on ? loadPrev() : null));
  const ready = useRef(false);
  const lastSent = useRef('');
  const timer = useRef(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  const keep = useCallback((b) => { saveBox(b); setBox(b); }, []);

  /* 올리기 */
  const push = useCallback(async (b) => {
    const cur = dataRef.current;
    if (!Object.keys(cur.days || {}).length && !cur.type) { setState('saved'); return; }
    setState('syncing');
    try {
      const r = await pushBox(b, cur);
      if (r.cleared) { wipeAndReload(); return; }
      if (snap(r.data) !== snap(cur)) setData((prev) => ({ ...prev, type: r.data.type, days: r.data.days, stk: r.data.stk }));
      lastSent.current = snap(r.data);
      keep({ ...b, v: r.version, at: Date.now() });
      setState('saved');
    } catch {
      setState('offline');
    }
  }, [keep, setData]);

  /* 받아서 합치기 (같은 사서함을 쓰는 다른 기기 기록) */
  const pull = useCallback(async (b) => {
    setState('syncing');
    try {
      const r = await pullBox(b, dataRef.current);
      if (r.cleared) { wipeAndReload(); return; }
      const nb = { ...b, v: r.version };
      keep(nb);
      if (snap(r.data) !== snap(dataRef.current)) setData((prev) => ({ ...prev, type: r.data.type, days: r.data.days, stk: r.data.stk }));
      ready.current = true;
      dataRef.current = { ...dataRef.current, type: r.data.type, days: r.data.days, stk: r.data.stk };
      if (r.changed) await push(nb);
      else { lastSent.current = snap(r.data); keep({ ...nb, at: Date.now() }); setState('saved'); }
    } catch {
      ready.current = true;
      setState('offline');
    }
  }, [keep, push, setData]);

  /* 다른 사서함으로 완전히 바꾸기 */
  const apply = useCallback((p) => {
    track('box_open_other', { method: p.method, replaced_days: Object.keys(dataRef.current.days || {}).length });
    const next = { type: p.remote.type || dataRef.current.type, days: p.remote.days || {}, stk: p.remote.stk || {} };
    /* 바꾸기 전 열쇠를 30일 보관 (되돌리기용) */
    const before = loadBox();
    if (before?.k && before.k !== p.k) { savePrev(before.k); setPrev(loadPrev()); }
    setData((prev) => ({ ...prev, ...next, introSeen: true, boxKeySaved: false, boxNudgeStamp: false }));
    dataRef.current = { ...dataRef.current, ...next };
    lastSent.current = snap(next);
    keep({ k: p.k, v: p.version, at: Date.now() });
    ready.current = true;
    setState('saved');
    setPending(null);
    setAppliedAt(Date.now());
    setMessage(p.method === 'undo'
      ? `예전 기록 ${p.count}일치로 되돌렸어요.`
      : `사서함 기록 ${p.count}일치로 바꿨어요. 이제 이 기기도 이 열쇠를 써요. 잘못 바꿨다면 30일 동안 [예전 기록으로 되돌리기]를 누르면 돼요.`);
  }, [keep, setData]);

  /* 다른 사서함 열기 준비: 미리 받아 보고, 이 기기에 기록이 있으면 확인을 받음 → { error } | { pending } | { applied } */
  const prepareOther = useCallback(async (k, method) => {
    if (box && k === box.k) return { error: '지금 쓰고 있는 사서함이에요.' };
    try {
      const r = await peekBox({ k, v: 0, at: 0 });
      if (r.cleared) return { error: '이미 지워진 사서함이에요. 열쇠를 다시 확인해 주세요.' };
      if (r.empty) return { error: '빈 사서함이에요. 열쇠를 다시 확인해 주세요. 이 기기 기록은 그대로예요.' };
      const p = { k, remote: r.remote, version: r.version, method, count: Object.keys(r.remote.days || {}).length };
      if (method === 'undo') { setPending(p); return { pending: true }; }
      if (!Object.keys(dataRef.current.days || {}).length) { apply(p); return { applied: true }; }
      setPending(p);
      return { pending: true };
    } catch {
      return { error: '사서함을 열지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.' };
    }
  }, [box, apply]);

  /* 처음: 기기 열쇠로 받아서 합치고, QR 링크(#box=)로 왔으면 그 사서함으로 바꿀지 물음 */
  useEffect(() => {
    if (!on) return undefined;
    const fromQr = readBoxHash();
    clearBoxHash();
    const b = loadBox() || ensureBox();
    pull(b).then(async () => {
      if (!fromQr) return;
      const r = await prepareOther(fromQr, 'qr');
      if (r.error) setQrNotice(r.error);
    });
    const retry = () => pull(loadBox() || b);
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* 기록이 바뀌면 3초 모아서 한 번 */
  useEffect(() => {
    if (!on || !ready.current || !box) return undefined;
    if (snap(data) === lastSent.current) return undefined;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => push(loadBox() || box), 3000);
    return () => clearTimeout(timer.current);
  }, [on, data.type, data.days, box, push]);

  /* 30일 되돌리기: 바꾸기 전 사서함을 다시 열기 (확인 뒤) */
  const undoOther = useCallback(async () => {
    const pv = loadPrev();
    if (!pv) { setPrev(null); return { error: '되돌릴 수 있는 기간(30일)이 지났어요.' }; }
    const res = await prepareOther(pv.k, 'undo');
    if (res.error) return { error: res.error.replace('열쇠를 다시 확인해 주세요. ', '') };
    return res;
  }, [prepareOther]);

  /* 다른 사서함 열기 (단어 8개로 만든 열쇠) */
  const openOther = useCallback((keyBytes) => prepareOther(keyToB64Url(keyBytes), 'words'), [prepareOther]);

  /* 기록 모두 지우기: 서버 · 기기 모두, 새 열쇠 */
  const clearAll = useCallback(async () => {
    try {
      await deleteBox(box);
      /* 되돌리기용 예전 사서함도 함께 지움 */
      const pv = loadPrev();
      if (pv) await deleteBox({ k: pv.k, v: 0, at: 0 }).catch(() => {});
    } catch {
      return false;
    }
    clearPrev();
    track('box_clear');
    resetLocal();
    try { sessionStorage.setItem(CLEARED_FLAG, 'self'); } catch { /* 없음 */ }
    location.replace(location.pathname + location.search);
    return true;
  }, [box]);

  /* 열쇠를 저장했는지 (QR 저장 · 문구 복사) — 저장 권유를 그만 보이게 */
  const markKeySaved = useCallback(() => setData((prev) => withStk({ ...prev, boxKeySaved: true }, 'key', toKey(new Date()))), [setData]);

  return {
    on, box, state, message, setMessage, openOther, clearAll, markKeySaved,
    keyRequested, requestKey: () => setKeyRequested(true), keyShown: () => setKeyRequested(false),
    cleared: clearedElsewhere, clearedElsewhere: clearedElsewhere === '1', closeClearedNotice: () => setClearedElsewhere(false),
    pending, confirmOther: () => pending && apply(pending), cancelOther: () => setPending(null),
    qrNotice, closeQrNotice: () => setQrNotice(''), appliedAt,
    prev, undoOther
  };
}

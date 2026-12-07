/* 사서함 동기화 훅: 처음 열 때 받아서 합치고, 기록이 바뀌면 3초 뒤 올림 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { boxEnabled, ensureBox, saveBox, loadBox, pullBox, pushBox, deleteBox, readBoxHash, clearBoxHash, keyToB64Url } from './box.js';
import { track } from './analytics.js';

const snap = (data) => JSON.stringify({ type: data.type || null, days: data.days || {} });

export default function useBox(data, setData) {
  const on = boxEnabled();
  const [box, setBox] = useState(() => (on ? ensureBox() : null));
  const [state, setState] = useState(on ? 'syncing' : 'off'); /* off | syncing | saved | offline */
  const [message, setMessage] = useState('');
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
      if (snap(r.data) !== snap(cur)) setData((prev) => ({ ...prev, type: r.data.type, days: r.data.days }));
      lastSent.current = snap(r.data);
      keep({ ...b, v: r.version, at: Date.now() });
      setState('saved');
    } catch {
      setState('offline');
    }
  }, [keep, setData]);

  /* 받아서 합치기 (열쇠를 바꿀 때도) */
  const pull = useCallback(async (b, label) => {
    setState('syncing');
    try {
      const r = await pullBox(b, dataRef.current);
      const nb = { ...b, v: r.version };
      keep(nb);
      if (snap(r.data) !== snap(dataRef.current)) setData((prev) => ({ ...prev, type: r.data.type, days: r.data.days, introSeen: prev.introSeen || Boolean(r.data.type) }));
      ready.current = true;
      if (label) setMessage(r.empty ? '빈 사서함이에요. 지금 기록을 이 사서함에 보관했어요.' : `기록 ${r.remoteDays}일치를 가져와서 지금 기록과 합쳤어요.`);
      dataRef.current = { ...dataRef.current, type: r.data.type, days: r.data.days };
      if (r.changed) await push(nb);
      else { lastSent.current = snap(r.data); keep({ ...nb, at: Date.now() }); setState('saved'); }
      return true;
    } catch {
      ready.current = true;
      setState('offline');
      if (label) setMessage('사서함을 열지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
      return false;
    }
  }, [keep, push, setData]);

  /* 처음: QR 링크(#box=)로 왔으면 그 열쇠로, 아니면 기기 열쇠로 */
  useEffect(() => {
    if (!on) return;
    const fromQr = readBoxHash();
    clearBoxHash();
    const b = fromQr ? { k: fromQr, v: 0, at: 0 } : loadBox() || ensureBox();
    if (fromQr) track('box_open_other', { method: 'qr' });
    pull(b, fromQr ? 'qr' : '');
    const retry = () => pull(loadBox() || b, '');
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

  /* 다른 사서함 열기 (단어 8개로 만든 열쇠) */
  const openOther = useCallback(async (keyBytes) => {
    track('box_open_other', { method: 'words' });
    return pull({ k: keyToB64Url(keyBytes), v: 0, at: 0 }, 'words');
  }, [pull]);

  /* 기록 모두 지우기: 서버 · 기기 모두, 새 열쇠 */
  const clearAll = useCallback(async () => {
    try {
      await deleteBox(box);
    } catch {
      return false;
    }
    track('box_clear');
    try {
      localStorage.removeItem('daily-event-box');
      localStorage.removeItem('daily-event');
    } catch { /* 없음 */ }
    location.replace(location.pathname);
    return true;
  }, [box]);

  return { on, box, state, message, setMessage, openOther, clearAll };
}

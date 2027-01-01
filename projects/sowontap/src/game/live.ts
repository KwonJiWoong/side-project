// ===== 실시간으로 남이 쌓는 모습 주고받기 =====
// 서버 주소(config.ts의 WS_URL)가 있으면 서버(WebSocket)로, 없으면 같은 브라우저의 두 창끼리(BroadcastChannel) 통해요.
// 주고받는 내용은 같아요. 서버는 받은 것을 같은 계곡 사람에게 넘겨주기만 하고 저장하지 않아요.

export type LiveShape = { pts: number[]; color: string };
export type LiveMsg = {
  id: string;            // 보낸 창의 임시 번호 (새로 열 때마다 바뀜)
  key?: string;          // 돌 묶음이 바뀌면 달라지는 값
  t?: number[][];        // 돌마다 [x, y, z, qx, qy, qz, qw]
  shapes?: LiveShape[];  // 돌 모양 (가끔만 보냄)
  bye?: boolean;         // 나갈 때
};

export type LiveLink = {
  rate: number;          // 1초에 위치를 몇 번까지 보낼지
  alive: number;         // 가만히 있을 때 "나 있어요"를 몇 초마다 보낼지
  shapes: number;        // 돌 모양을 몇 초마다 다시 보낼지
  idle: () => boolean;   // 오래 손대지 않아 연결을 쉬는 중인지
  send: (m: LiveMsg) => void;
  close: () => void;
};

export function openLocalLink(onMsg: (m: LiveMsg) => void): LiveLink | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  let chan: BroadcastChannel;
  try { chan = new BroadcastChannel('sowontap-live'); } catch { return null; }
  chan.onmessage = (ev: MessageEvent<LiveMsg>) => { if (ev.data && typeof ev.data.id === 'string') onMsg(ev.data); };
  return { rate: 10, alive: 1, shapes: 1, idle: () => false, send: (m) => chan.postMessage(m), close: () => chan.close() };
}

// 서버로 주고받기. 보내는 만큼 요금이 들어서 1초에 2번까지만 보내고, 화면이 가려지면 끊었다가 돌아오면 다시 이어요.
// 화면을 켜 둔 채 자리를 비운 사람도 있어서, IDLE_MS 동안 손대지 않으면 끊고 다시 손대면 이어요
export const IDLE_MS = 10 * 60 * 1000;
export function openServerLink(url: string, onMsg: (m: LiveMsg) => void): LiveLink | null {
  if (typeof WebSocket === 'undefined') return null;
  let ws: WebSocket | null = null, closed = false, tries = 0, timer = 0, lastInput = Date.now(), idle = false;
  const open = () => {
    if (closed || ws || idle || document.hidden) return;
    let sock: WebSocket;
    try { sock = new WebSocket(url); } catch { return; }
    ws = sock;
    sock.onopen = () => { tries = 0; };
    sock.onmessage = (ev) => { try { const m = JSON.parse(String(ev.data)) as LiveMsg; if (m && typeof m.id === 'string') onMsg(m); } catch { /* 모르는 내용은 넘겨요 */ } };
    sock.onclose = () => {
      if (ws === sock) ws = null;
      if (!closed && !idle && !document.hidden) timer = window.setTimeout(open, Math.min(60000, 3000 * 2 ** tries++));
    };
  };
  const onVis = () => { if (document.hidden) { ws?.close(); ws = null; } else open(); };
  document.addEventListener('visibilitychange', onVis);
  const idleMs = Number(new URLSearchParams(location.search).get('idle')) * 1000 || IDLE_MS;   // 확인용: ?idle=20 이면 20초
  const onInput = () => { lastInput = Date.now(); if (idle) { idle = false; tries = 0; open(); } };
  const INPUTS = ['pointerdown', 'keydown', 'wheel'] as const;
  INPUTS.forEach((ev) => window.addEventListener(ev, onInput, { passive: true }));
  const idleTimer = window.setInterval(() => {
    if (!idle && Date.now() - lastInput > idleMs) { idle = true; clearTimeout(timer); ws?.close(); ws = null; }
  }, Math.min(30000, idleMs / 2));
  open();
  return {
    rate: 2, alive: 3, shapes: 4, idle: () => idle,
    send: (m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); },
    close: () => { closed = true; clearTimeout(timer); clearInterval(idleTimer); INPUTS.forEach((ev) => window.removeEventListener(ev, onInput)); document.removeEventListener('visibilitychange', onVis); ws?.close(); ws = null; },
  };
}

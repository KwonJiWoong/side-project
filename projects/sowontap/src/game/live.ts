// ===== 실시간으로 남이 쌓는 모습 주고받기 =====
// 지금은 같은 브라우저의 두 창끼리만 통해요 (BroadcastChannel). 서버(WebSocket)를 붙일 때는
// 이 파일에 openServerLink를 더하고 game.ts에서 고르기만 하면 돼요. 주고받는 내용은 같아요.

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
  send: (m: LiveMsg) => void;
  close: () => void;
};

export function openLocalLink(onMsg: (m: LiveMsg) => void): LiveLink | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  let chan: BroadcastChannel;
  try { chan = new BroadcastChannel('sowontap-live'); } catch { return null; }
  chan.onmessage = (ev: MessageEvent<LiveMsg>) => { if (ev.data && typeof ev.data.id === 'string') onMsg(ev.data); };
  return { rate: 10, send: (m) => chan.postMessage(m), close: () => chan.close() };
}

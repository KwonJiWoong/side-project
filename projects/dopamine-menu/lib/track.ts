/* 방문 통계 이벤트 (public/js/analytics.js가 만든 window.dopamineTrack으로 보냄. 꺼져 있으면 아무것도 안 함)
 * 이벤트 이름 · 값은 FRONTEND.md 표와 처리방침 4번에 맞춘다. 활동 이름 같은 내용은 보내지 않는다 */
type Params = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dopamineTrack?: (name: string, params?: Params) => void;
  }
}

export function track(name: string, params: Params = {}) {
  if (typeof window !== 'undefined' && typeof window.dopamineTrack === 'function') window.dopamineTrack(name, params);
}

/* 광고 스크립트(public/js/ads.js)에 화면이 바뀌었다고 알림 (타이머 · 첫 방문 소개 중에는 광고를 띄우지 않음) */
export function notifyScreenChange() {
  document.dispatchEvent(new CustomEvent('dopamine:screen-change'));
}

/* 방문 분석 (Google Analytics 4) — 실제 도메인에서만 켜짐. 한 줄 기록 같은 내용은 보내지 않음 */
import { GA } from '../config.js';

let ready = false;

export function initAnalytics() {
  if (ready || !GA.id || window.location.hostname !== GA.domain) return;
  ready = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  window.gtag('config', GA.id);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA.id}`;
  document.head.append(s);
}

/* 버튼 이벤트 기록 (분석이 꺼져 있으면 아무것도 안 함) */
export function track(name, params = {}) {
  if (ready && window.gtag) window.gtag('event', name, params);
}

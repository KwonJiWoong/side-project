/* 방문 분석 (Google Analytics 4) — 실제 도메인에서만 켜짐. 한 줄 기록 같은 내용은 보내지 않음 */
import { GA } from '../config.js';

let ready = false;

export function initAnalytics() {
  if (ready || !GA.id || window.location.hostname !== GA.domain) return;
  ready = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  /* 홈 화면 앱(PWA)으로 열었는지 · 브라우저로 열었는지 — 모든 이벤트에 붙음 */
  const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  window.gtag('set', { display_mode: standalone ? 'app' : 'browser' });
  window.gtag('config', GA.id);
  trackFaqOpens();
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA.id}`;
  document.head.append(s);
}

/* 버튼 이벤트 기록 (분석이 꺼져 있으면 아무것도 안 함) */
export function track(name, params = {}) {
  if (ready && window.gtag) window.gtag('event', name, params);
}

/* 자주 묻는 질문을 펼치면 어떤 질문인지 기록 (메인 · faq.html 공통) */
function trackFaqOpens() {
  document.addEventListener('toggle', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLDetailsElement) || !el.open || !el.classList.contains('faq__item')) return;
    const q = el.querySelector('summary')?.textContent.trim().slice(0, 60) || '';
    track('faq_open', { faq_question: q, page: window.location.pathname });
  }, true);
}

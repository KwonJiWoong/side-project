/* 방문 통계 (구글 애널리틱스 GA4)
 * - 측정 ID만 바꾸면 된다. 비우면 아무것도 불러오지 않는다
 * - START 날짜 전에는 켜지지 않는다 (처리방침 변경 공지 7일 지킴). 확인용으로는 주소 끝에 ?ga-test
 * - 내 컴퓨터(localhost)에서는 보내지 않는다
 * - 다른 스크립트는 window.dopamineTrack('이벤트', { ... })만 부른다. 활동 이름 같은 내용은 보내지 않는다
 */
(function () {
  'use strict';

  const GA = {
    id: 'G-S2J75GM9RS',
    start: '2026-12-08T00:00:00+09:00'
  };

  const queue = [];
  window.dopamineTrack = function (name, params) { queue.push([name, params || {}]); };

  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const isTest = new URLSearchParams(location.search).has('ga-test');
  const isStarted = Date.now() >= new Date(GA.start).getTime();
  if (!GA.id || isLocal || (!isStarted && !isTest)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('js', new Date());
  gtag('config', GA.id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    debug_mode: isTest
  });

  window.dopamineTrack = function (name, params) { gtag('event', name, params || {}); };
  queue.forEach(([name, params]) => window.dopamineTrack(name, params));

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA.id)}`;
  document.head.appendChild(script);
})();

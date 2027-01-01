/* 방문 통계 (구글 애널리틱스 GA4)
 * - 측정 ID만 바꾸면 된다. 비우면 아무것도 불러오지 않는다
 * - 주소 끝에 ?ga-test를 붙이면 GA DebugView에 보인다 (확인용)
 * - 내 컴퓨터(localhost)에서는 보내지 않는다
 * - 게임 쪽은 window.sowonTrack('이벤트', { ... })만 부른다. 소원 글과 소원 종류는 보내지 않는다
 * - 보내는 것을 바꾸면 처리방침(app/privacy/page.tsx)도 같이 고친다
 */
(function () {
  'use strict';

  const GA = {
    id: 'G-4KZSMN9THB'
  };

  const queue = [];
  window.sowonTrack = function (name, params) { queue.push([name, params || {}]); };

  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const isTest = new URLSearchParams(location.search).has('ga-test');
  if (!GA.id || isLocal) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('js', new Date());
  gtag('config', GA.id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    debug_mode: isTest
  });

  window.sowonTrack = function (name, params) { gtag('event', name, params || {}); };
  queue.forEach(function (item) { window.sowonTrack(item[0], item[1]); });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA.id);
  document.head.appendChild(script);
})();

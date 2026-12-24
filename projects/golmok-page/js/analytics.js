/* 방문 통계 (구글 애널리틱스 GA4)
 * - 측정 ID만 바꾸면 된다. 비우면 아무것도 불러오지 않는다
 * - 주소 끝에 ?ga-test를 붙이면 GA DebugView에 보인다 (확인용)
 * - 다른 페이지 안의 미리보기(iframe)에서는 보내지 않는다 (방문이 겹쳐 세어지는 것 방지)
 * - 내 컴퓨터(localhost)에서는 보내지 않는다
 * - my-visit/ 에서 [이 기기 빼기]를 누른 기기는 보내지 않는다 (운영자 방문 제외, ?ga-test는 예외)
 * - 광고 개인화·구글 신호는 끈다
 */
(function () {
  'use strict';

  const GA = {
    id: 'G-42JCX59Z9W'
  };

  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const isTest = new URLSearchParams(location.search).has('ga-test');
  const isPreview = window.self !== window.top;
  let isMine = false;
  try { isMine = localStorage.getItem('gp-no-stats') === '1'; } catch (e) { /* 저장소를 못 쓰면 일반 방문으로 */ }
  if (!GA.id || isLocal || isPreview || (isMine && !isTest)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('js', new Date());
  gtag('config', GA.id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    debug_mode: isTest
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA.id)}`;
  document.head.appendChild(script);
})();

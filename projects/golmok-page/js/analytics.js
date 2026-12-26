/* 방문 통계 (구글 애널리틱스 GA4)
 * - 측정 ID만 바꾸면 된다. 비우면 아무것도 불러오지 않는다
 * - 주소 끝에 ?ga-test를 붙이면 GA DebugView에 보인다 (확인용)
 * - 다른 페이지 안의 미리보기(iframe)에서는 보내지 않는다 (방문이 겹쳐 세어지는 것 방지)
 * - 내 컴퓨터(localhost)에서는 보내지 않는다
 * - my-visit/ 에서 [이 기기 빼기]를 누른 기기는 보내지 않는다 (운영자 방문 제외, ?ga-test는 예외)
 * - 광고 개인화·구글 신호는 끈다
 * - 사람이 직접 누른 행동만 따로 센다 (봇은 누르지 않아서 실제 이용자를 가려낼 수 있음)
 *   trial_action  사장님 체험 버튼 (오늘 쉬어요 · 가격 바꾸기 · 새 메뉴)
 *   shop_pick     첫 화면에서 예시 가게 고르기
 *   consult_click 상담 연결 (카톡 채널 · 메일 · 전화 · 문자)
 *   다른 스크립트에서는 window.gpTrack('이름', { 값 })으로 보낸다. 통계를 안 보내는 방문에서는 아무 일도 안 한다
 */
(function () {
  'use strict';

  const GA = {
    id: 'G-42JCX59Z9W'
  };

  window.gpTrack = function () {};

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

  window.gpTrack = function (name, params) { gtag('event', name, params || {}); };

  // 상담으로 이어지는 링크 누르기 (가게 페이지의 가게 전화는 세지 않는다)
  const isShop = /\/(demo|shops)\//.test(location.pathname);
  document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    let method = '';
    if (href.includes('pf.kakao.com/_NivDX')) method = 'kakao';
    else if (href.startsWith('mailto:')) method = 'mail';
    else if (!isShop && href.startsWith('tel:')) method = 'tel';
    else if (!isShop && href.startsWith('sms:')) method = 'sms';
    if (method) window.gpTrack('consult_click', { method: method });
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA.id)}`;
  document.head.appendChild(script);
})();

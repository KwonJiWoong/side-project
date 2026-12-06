/* 광고 자리 (구글 애드센스)
   - ADS.client · ADS.slots 를 채우고, 사이트 주소가 ADS.domain 일 때만 광고가 보임
     (비어 있으면 광고 자리는 숨겨진 채로 아무것도 불러오지 않음)
   - 자동 광고(화면 아래 고정 · 전면 광고)는 코드에서 막아 둠 (계산 중 잘못 누르기 쉬움). 애드센스 화면에서도 꺼 둘 것
   - 광고 자리 높이는 style.css(.ad__box)에서 미리 잡아 둠 (불러올 때 화면이 밀리지 않게) */
(() => {
  'use strict';
  const ADS = {
    client: '',          /* 예: 'ca-pub-1234567890123456' */
    domain: '',          /* 예: 'lifecalc.kr' (www 포함 여부 상관없음) */
    nonPersonalized: false,
    slots: {             /* 애드센스에서 만든 '디스플레이 광고' 단위 ID */
      top: '',           /* 광고 영역 2: 상단 띠 배너 */
      bottom: ''         /* 광고 영역 1: 계산 카드 아래 */
    }
  };

  const host = location.hostname.replace(/^www\./, '');
  if (!ADS.client || !ADS.domain || host !== ADS.domain.replace(/^www\./, '')) return;

  const boxes = Array.from(document.querySelectorAll('[data-ad]')).filter((el) => ADS.slots[el.dataset.ad]);
  if (!boxes.length) return;

  window.adsbygoogle = window.adsbygoogle || [];
  if (ADS.nonPersonalized) window.adsbygoogle.requestNonPersonalizedAds = 1;
  const s = document.createElement('script');
  s.async = true;
  /* client를 주소에 붙이지 않아야 '자동 광고'가 켜지지 않음. 정해 둔 자리에만 광고 */
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);

  boxes.forEach((box) => {
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle ad__unit';
    ins.dataset.adClient = ADS.client;
    ins.dataset.adSlot = ADS.slots[box.dataset.ad];
    ins.dataset.adFormat = box.dataset.ad === 'top' ? 'horizontal' : 'auto';
    ins.dataset.fullWidthResponsive = 'true';
    box.querySelector('.ad__box').appendChild(ins);
    box.hidden = false;
    try { window.adsbygoogle.push({}); } catch (e) { box.hidden = true; }
  });
})();

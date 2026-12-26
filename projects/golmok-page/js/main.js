'use strict';

document.documentElement.classList.add('js');

// ===== 휴대폰 틀 안 예시 페이지 크기 맞추기 (390px 화면을 틀 너비에 맞춰 줄임) =====
function initPhones() {
  const screens = document.querySelectorAll('[data-scale]');
  const fit = (el) => el.style.setProperty('--s', String(el.clientWidth / 390));
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
    screens.forEach((el) => ro.observe(el));
  } else {
    screens.forEach(fit);
    window.addEventListener('resize', () => screens.forEach(fit));
  }
}

// ===== 사장님 체험: 버튼을 누르면 휴대폰 틀 안 예시 가게 화면이 바뀐다 =====
// 예시 가게 페이지에 있는 체험 버튼(shop-kit/shop.js)을 대신 눌러 준다
function initTry() {
  const status = document.getElementById('try-status');
  const open = document.getElementById('try-open');
  const reset = document.getElementById('try-reset');
  const shops = [...document.querySelectorAll('.shop')];
  const acts = [...document.querySelectorAll('.act')];
  const frames = [...document.querySelectorAll('.phone__frame')];
  if (!status || !frames.length) return;

  const TEXT = {
    base: '지금은 평소 화면이에요.',
    closed: '빨간 띠가 떴어요. 사장님 폰에서 직접 넣어요.',
    price: '가격이 바뀌었어요. 카톡만 주시면 고쳐 드려요.',
    fresh: '새 메뉴가 올라왔어요. 사진만 보내 주세요.',
    wait: '예시 가게를 불러오는 중이에요.',
    fail: '예시 가게를 불러오지 못했어요. [예시 크게 보기]로 열어 보세요.',
  };
  const frameOf = (shop) => frames.find((f) => f.dataset.shop === shop);
  const current = () => document.body.dataset.shop;
  const mark = (act) => acts.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.act === act)));

  // 예시 가게 안의 체험 버튼 찾기 (다 불러온 뒤에만 있음)
  const trialBtn = (frame, name) => {
    try {
      const doc = frame.contentDocument;
      return doc && doc.readyState === 'complete' ? doc.querySelector(`[data-trial="${name}"]`) : null;
    } catch (e) {
      return null;
    }
  };
  // 불러오는 중이면 끝날 때까지 기다렸다가 누른다
  const press = (frame, name, done) => {
    const btn = trialBtn(frame, name);
    if (btn) { btn.click(); done(true); return; }
    status.textContent = TEXT.wait;
    const timer = setTimeout(() => done(false), 8000);
    frame.addEventListener('load', () => {
      clearTimeout(timer);
      const later = trialBtn(frame, name);
      if (later) later.click();
      done(Boolean(later));
    }, { once: true });
  };

  // 가게마다 할 수 있는 체험이 다르다 (새 메뉴 체험이 없는 가게도 있음)
  const showActs = (shop) => {
    const none = shop === 'restaurant';
    acts.forEach((b) => { if (b.dataset.act === 'fresh') b.hidden = none; });
  };

  shops.forEach((btn) => btn.addEventListener('click', () => {
    const shop = btn.dataset.shop;
    if (shop === current()) return;
    const before = frameOf(current());
    const back = trialBtn(before, 'reset');
    if (back) back.click();
    document.body.dataset.shop = shop;
    shops.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    frames.forEach((f) => { f.hidden = f.dataset.shop !== shop; });
    const frame = frameOf(shop);
    if (!frame.getAttribute('src')) frame.src = frame.dataset.src;
    open.href = `demo/${shop}/`;
    showActs(shop);
    mark('');
    status.textContent = TEXT.base;
    if (window.gpTrack) window.gpTrack('shop_pick', { shop });
  }));

  acts.forEach((btn) => btn.addEventListener('click', () => {
    const act = btn.dataset.act;
    const shop = current();
    if (window.gpTrack) window.gpTrack('trial_action', { action: act, shop, place: 'home' });
    press(frameOf(shop), act, (ok) => {
      if (shop !== current()) return;
      mark(ok ? act : '');
      status.textContent = ok ? TEXT[act] : TEXT.fail;
    });
  }));

  reset.addEventListener('click', () => {
    const shop = current();
    press(frameOf(shop), 'reset', (ok) => {
      if (shop !== current()) return;
      mark('');
      status.textContent = ok ? TEXT.base : TEXT.fail;
    });
  });

  showActs(current());
}

// ===== 요금 계산기 (요금 구역이 index.html 에서 주석으로 숨겨져 있는 동안은 아무 일도 안 함) =====
function initPrice() {
  const $ = (id) => document.getElementById(id);
  const plans = [...document.querySelectorAll('.seg__btn')];
  const lang = $('plan-lang');
  if (!plans.length || !lang) return;

  // 금액 단위: 만 원
  const PRICE = {
    basic: { make: 30, monthly: 2, edits: 4, desc: '메뉴·영업시간·길찾기·전화·QR' },
    reserve: { make: 35, monthly: 3, edits: 8, desc: '기본 + 네이버 예약·카톡 채널' },
    lang: { make: 10, monthly: 1 },
  };
  let plan = 'basic';
  let withLang = false;

  const render = () => {
    const p = PRICE[plan];
    const make = p.make + (withLang ? PRICE.lang.make : 0);
    const monthly = p.monthly + (withLang ? PRICE.lang.monthly : 0);
    $('plan-desc').textContent = p.desc;
    $('plan-make').textContent = make;
    $('plan-monthly').textContent = monthly;
    $('plan-year').textContent = make + monthly * 12;
    $('plan-edits').textContent = p.edits;
    $('plan-lang-tag').textContent = withLang ? '더했어요 ✓' : `+${PRICE.lang.make}만 · 월 +${PRICE.lang.monthly}만`;
    lang.setAttribute('aria-pressed', String(withLang));
    plans.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plan === plan)));
  };

  plans.forEach((b) => b.addEventListener('click', () => { plan = b.dataset.plan; render(); }));
  lang.addEventListener('click', () => { withLang = !withLang; render(); });
  render();
}

initPhones();
initTry();
initPrice();

// 가게 페이지 공용 스크립트 (모든 가게가 이 파일 하나를 함께 씀)
// 가게마다 다른 값은 shop.json → 페이지의 #shop-data 로 들어온다. 여기에 가게 정보를 적지 않는다
const SHOP = JSON.parse(document.getElementById('shop-data').textContent);
const HOURS = SHOP.hours; // 요일(0=일 ~ 6=토) → [[여는 시각, 닫는 시각]] 분 단위, 쉬는 날은 빈 배열
const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const DAY_SHORT = ['일', '월', '화', '수', '목', '금', '토'];

// 지금 (휴대폰 시간대와 상관없이 한국 시간)
function nowKST() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
}

// 분 → "오전 11시 30분"
function formatTime(min) {
  if (min === 24 * 60) return '밤 12시';
  const h = Math.floor(min / 60);
  const m = min % 60;
  const ampm = h < 12 ? '오전' : '오후';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${h12}시${m ? ` ${m}분` : ''}`;
}

// ===== 임시 휴무·일찍 닫는 날 =====
let CLOSURES = [];
let BASE_CLOSURES = []; // 체험하기로 바꾸기 전 값

function dateKey(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function dateLabel(key) {
  const [y, m, d] = key.split('-').map(Number);
  const w = new Date(y, m - 1, d).getDay();
  return `${m}월 ${d}일(${DAY_SHORT[w]})`;
}
function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}
function closureOn(d) {
  const key = dateKey(d);
  return CLOSURES.find((c) => key >= c.from && key <= (c.to || c.from));
}

// 그날의 실제 영업 구간 (임시 휴무·일찍 닫는 날 반영)
function rangesOn(d) {
  const base = HOURS[d.getDay()] || [];
  const c = closureOn(d);
  if (!c) return base;
  if (c.type === 'closed') return [];
  if (c.type === 'early' && c.until) {
    const until = toMin(c.until);
    return base.map(([o, cl]) => [o, Math.min(cl, until)]).filter(([o, cl]) => cl > o);
  }
  return base;
}

// 다음에 문 여는 날 (최대 30일 뒤까지)
function nextOpen(now) {
  for (let i = 1; i <= 30; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const r = rangesOn(d);
    if (r.length) return { date: d, after: i, open: r[0][0] };
  }
  return null;
}

// ===== 오늘 영업 상태 =====
function updateStatus() {
  const box = document.getElementById('open-status');
  if (!box) return;
  const text = box.querySelector('.status__text');
  const now = nowKST();
  const day = now.getDay();
  const min = now.getHours() * 60 + now.getMinutes();
  const today = rangesOn(now);
  const closure = closureOn(now);
  const current = today.find(([o, c]) => min >= o && min < c);
  const later = today.find(([o]) => min < o);
  let msg;

  if (current) {
    msg = `지금 영업 중 · ${formatTime(current[1])}까지`;
    if (closure && closure.type === 'early') msg = `오늘은 일찍 닫아요 · ${formatTime(current[1])}까지`;
  } else if (later && today.length && min >= today[0][1]) {
    msg = `쉬는 시간 · ${formatTime(later[0])}에 다시 열어요`;
  } else if (later) {
    msg = `준비 중 · 오늘 ${formatTime(later[0])}에 열어요`;
  } else {
    const next = nextOpen(now);
    let head = today.length ? '오늘 영업 끝' : '오늘은 쉬는 날';
    if (closure && closure.type === 'closed') head = '오늘은 임시 휴무';
    let when = '';
    if (next) {
      if (next.after === 1) when = '내일';
      else if (next.after < 7) when = DAY_NAMES[next.date.getDay()];
      else when = dateLabel(dateKey(next.date));
    }
    msg = next ? `${head} · ${when} ${formatTime(next.open)}에 열어요` : head;
  }

  text.textContent = msg;
  box.classList.toggle('status--open', Boolean(current));
  box.classList.toggle('status--closed', !current);
  // 오늘 임시 휴무면 아래 빨간 띠가 대신 알려 준다
  box.hidden = Boolean(closure && closure.type === 'closed');

  document.querySelectorAll('.hours tr[data-days]').forEach((row) => {
    row.classList.toggle('is-today', row.dataset.days.split(' ').includes(String(day)));
  });
}

// ===== 쉬는 날 안내 (오늘이면 큰 띠, 14일 안의 예정은 한 줄씩) =====
// 이번 주·다음 주 (월요일 시작)
function weekWord(now, key) {
  const [y, m, d] = key.split('-').map(Number);
  const monday = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7));
  const weeks = Math.round((monday(new Date(y, m - 1, d)) - monday(now)) / (7 * 24 * 60 * 60 * 1000));
  return weeks === 0 ? '이번 주 ' : weeks === 1 ? '다음 주 ' : '';
}

function renderClosureAlert() {
  const box = document.getElementById('closure-alert');
  if (!box) return;
  const now = nowKST();
  const todayKey = dateKey(now);
  const limitKey = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14));
  const todayItem = closureOn(now);
  const later = CLOSURES
    .filter((c) => c.from > todayKey && c.from <= limitKey)
    .sort((a, b) => a.from.localeCompare(b.from));

  const today = box.querySelector('.closure__today');
  today.hidden = !todayItem;
  if (todayItem) {
    const closed = todayItem.type === 'closed';
    const sub = [todayItem.message || ''];
    if (closed) {
      const next = nextOpen(now);
      if (next) sub.push(`${next.after === 1 ? '내일' : dateLabel(dateKey(next.date))} ${formatTime(next.open)}에 열어요.`);
    }
    today.querySelector('.closure__title').textContent = `${dateLabel(todayKey)} 오늘은 ${closed ? '쉬어요' : `${formatTime(toMin(todayItem.until))}까지만 열어요`}`;
    today.querySelector('.closure__sub').textContent = sub.filter(Boolean).join(' ');
  }

  const list = box.querySelector('.closure__list');
  list.innerHTML = '';
  later.forEach((c) => {
    const li = document.createElement('li');
    const strong = document.createElement('strong');
    const range = c.to && c.to !== c.from;
    strong.textContent = weekWord(now, c.from) + (range ? `${dateLabel(c.from)} ~ ${dateLabel(c.to)}` : dateLabel(c.from));
    li.appendChild(strong);
    const what = c.type === 'closed' ? '쉬어요' : `${formatTime(toMin(c.until))}에 일찍 닫아요`;
    li.appendChild(document.createTextNode(`은 ${what}${c.message ? ` · ${c.message}` : ''}`));
    list.appendChild(li);
  });
  list.hidden = !later.length;
  box.hidden = !todayItem && !later.length;
}

// 예시 가게: "다음 주 목요일"로 적은 휴무를 날짜로 바꾼다 (예시 날짜가 지나지 않게)
function resolveDemoDates(list) {
  const now = nowKST();
  const toNextMonday = 7 - ((now.getDay() + 6) % 7);
  return list.map((c) => {
    if (!c.nextWeekDay) return c;
    const offset = (DAY_SHORT.indexOf(c.nextWeekDay) + 6) % 7;
    const from = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + toNextMonday + offset));
    return { ...c, from };
  });
}

async function loadClosures() {
  CLOSURES = SHOP.closures;
  if (SHOP.demo) {
    CLOSURES = resolveDemoDates(CLOSURES);
    // 예시 가게: 같은 휴대폰의 관리 화면(admin)에서 넣은 휴무도 함께 보여 줌
    try { CLOSURES = CLOSURES.concat(JSON.parse(localStorage.getItem(`gp-demo-closures-${SHOP.id}`) || '[]')); } catch (e) { /* 무시 */ }
    // 확인용: 주소 끝에 ?closed 를 붙이면 오늘을 임시 휴무로 보여 줌
    if (new URLSearchParams(location.search).has('closed')) {
      CLOSURES = CLOSURES.concat({ from: dateKey(nowKST()), type: 'closed', message: '가게 사정이 있어요.' });
    }
  } else {
    // 사장님이 관리 화면에서 넣은 휴무 (서버에 못 닿으면 shop.json의 closures를 씀)
    try {
      const res = await fetch(`${SHOP.api}/shops/${SHOP.id}/closures`);
      if (res.ok) CLOSURES = (await res.json()).closures || [];
    } catch (e) { /* 위에서 넣어 둔 값 그대로 */ }
  }
  BASE_CLOSURES = CLOSURES;
  updateStatus();
  renderClosureAlert();
}

// ===== 사장님이 바꾼 가격 =====
// base는 바꿀 때 파일에 적혀 있던 가격. 그 뒤에 파일 가격을 새로 올렸으면 예전에 바꾼 값은 쓰지 않는다
async function loadPrices() {
  let changed = {};
  try {
    if (SHOP.demo) {
      changed = (JSON.parse(localStorage.getItem(`gp-demo-prices-${SHOP.id}`) || '{}')).prices || {};
    } else {
      const res = await fetch(`${SHOP.api}/shops/${SHOP.id}/prices`);
      if (res.ok) changed = (await res.json()).prices || {};
    }
  } catch (e) { return; /* 서버에 못 닿으면 파일에 적힌 가격 그대로 */ }
  (SHOP.prices || []).forEach((p) => {
    const c = changed[p.key];
    if (!c || c.base !== p.price || !Number.isInteger(c.price)) return;
    document.querySelectorAll('[data-price]').forEach((el) => {
      if (el.dataset.price === p.key) el.textContent = `${c.price.toLocaleString('ko-KR')}원`;
    });
  });
}

// ===== 사장님 체험하기 (예시 가게) =====
// 버튼을 누르면 손님 화면이 바로 바뀐다. 새로 고치면 처음으로 돌아간다
function initTrial() {
  const sheet = document.getElementById('trial');
  const toast = document.getElementById('trial-toast');
  if (!sheet || !toast || !sheet.showModal) return;
  const prices = new Map(); // 처음 가격 기억

  const show = (how, target) => {
    sheet.close();
    toast.querySelector('.trial-toast__how').textContent = how;
    toast.hidden = false;
    // scrollIntoView는 바깥 페이지까지 움직여서 직접 계산한다 (메인 페이지 휴대폰 틀 안에서도 쓰임)
    window.scrollTo(0, target ? target.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2 : 0);
  };
  const setFresh = (on) => {
    document.querySelectorAll('[data-fresh]').forEach((el) => { el.hidden = !on; });
    document.querySelectorAll('[data-fresh-out]').forEach((el) => { el.hidden = on; });
  };
  const actions = {
    closed(btn) {
      CLOSURES = BASE_CLOSURES.concat({ from: dateKey(nowKST()), type: 'closed', message: btn.dataset.message });
      updateStatus();
      renderClosureAlert();
      show('휴무는 휴대폰에서 직접 넣어요.');
    },
    price(btn) {
      const tags = [...document.querySelectorAll('[data-price]')].filter((el) => el.dataset.price === btn.dataset.name);
      tags.forEach((el) => {
        if (!prices.has(el)) prices.set(el, el.textContent);
        el.textContent = btn.dataset.to;
        el.classList.add('is-changed');
      });
      show('가격은 휴대폰에서 직접 바꿔요.', tags.find((el) => el.offsetParent));
    },
    fresh() {
      setFresh(true);
      show('카톡만 주시면 저희가 올려요.', [...document.querySelectorAll('[data-fresh]')].find((el) => el.offsetParent));
    },
    reset() {
      CLOSURES = BASE_CLOSURES;
      updateStatus();
      renderClosureAlert();
      prices.forEach((text, el) => { el.textContent = text; el.classList.remove('is-changed'); });
      prices.clear();
      setFresh(false);
      sheet.close();
      toast.hidden = true;
      window.scrollTo(0, 0);
    },
  };

  document.querySelectorAll('[data-trial-open]').forEach((btn) => btn.addEventListener('click', () => sheet.showModal()));
  sheet.querySelector('[data-trial-close]').addEventListener('click', () => sheet.close());
  // 바깥(어두운 곳)을 누르면 닫기
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
  sheet.querySelectorAll('[data-trial]').forEach((btn) => btn.addEventListener('click', () => {
    const name = btn.dataset.trial;
    // 첫 화면 휴대폰 틀 안에서는 gpTrack이 아무 일도 안 해서 두 번 세지 않는다
    if (name !== 'reset' && window.gpTrack) window.gpTrack('trial_action', { action: name, place: 'shop' });
    actions[name](btn);
  }));
}

// ===== 예시 링크 안내 =====
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
}

function initDemoLinks() {
  document.querySelectorAll('[data-demo]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('예시 페이지라 실제로 연결되지 않아요. 실제 가게 페이지에서는 바로 열려요.');
    });
  });
}

updateStatus();
loadClosures();
loadPrices();
setInterval(updateStatus, 60 * 1000);
// 다른 페이지의 휴대폰 틀 안에 들어가 있으면 체험 버튼·알림을 숨긴다 (바깥에서 대신 누름)
if (window.self !== window.top) document.documentElement.classList.add('is-embedded');

initTrial();
initDemoLinks();

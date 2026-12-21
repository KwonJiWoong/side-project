// ===== 영업시간 (요일: 0=일 ~ 6=토, [여는 시각, 닫는 시각] 분 단위, 쉬는 시간은 구간을 나눔) =====
const WEEKDAY = [[11 * 60 + 30, 15 * 60], [17 * 60, 21 * 60 + 30]];
const HOURS = { 0: null, 1: WEEKDAY, 2: WEEKDAY, 3: WEEKDAY, 4: WEEKDAY, 5: WEEKDAY, 6: WEEKDAY };
const DAY_NAMES = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const DAY_SHORT = ['일', '월', '화', '수', '목', '금', '토'];

// 분 → "오전 11시 30분"
function formatTime(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const ampm = h < 12 ? '오전' : '오후';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${h12}시${m ? ` ${m}분` : ''}`;
}

// ===== 임시 휴무·일찍 닫는 날 =====
// 서버(services/golmok-api)를 올리면 API_BASE에 주소를 넣기. 비워 두면 data/closures.json + 예시 모드
const API_BASE = '';
const SHOP_ID = 'demo-restaurant';
let CLOSURES = [];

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
  const now = new Date();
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

  const row = document.querySelector(`.hours tr[data-day="${day}"]`);
  if (row) row.classList.add('is-today');
}

// ===== 임시 휴무 알림 띠 (오늘부터 14일 안의 일정) =====
function renderClosureAlert() {
  const box = document.getElementById('closure-alert');
  if (!box) return;
  const now = new Date();
  const todayKey = dateKey(now);
  const limitKey = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14));
  const items = CLOSURES
    .filter((c) => (c.to || c.from) >= todayKey && c.from <= limitKey)
    .sort((a, b) => a.from.localeCompare(b.from));
  if (!items.length) { box.hidden = true; return; }

  const todayItem = closureOn(now);
  let title = '미리 알려 드려요';
  if (todayItem && todayItem.type === 'closed') title = '오늘은 임시 휴무예요';
  else if (todayItem && todayItem.type === 'early') title = `오늘은 ${formatTime(toMin(todayItem.until))}까지만 열어요`;
  box.querySelector('.alert__text').textContent = title;

  const list = box.querySelector('.alert__list');
  list.innerHTML = '';
  items.forEach((c) => {
    const li = document.createElement('li');
    const when = c.to && c.to !== c.from ? `${dateLabel(c.from)} ~ ${dateLabel(c.to)}` : dateLabel(c.from);
    const what = c.type === 'closed' ? '쉬어요' : `${formatTime(toMin(c.until))}까지만 열어요`;
    const strong = document.createElement('strong');
    strong.textContent = `${when} ${what}`;
    li.appendChild(strong);
    if (c.message) li.appendChild(document.createTextNode(` · ${c.message}`));
    list.appendChild(li);
  });
  box.hidden = false;
}

async function loadClosures() {
  let fromServer = false;
  if (API_BASE) {
    // 사장님이 관리 화면에서 넣은 휴무 (서버)
    try {
      const res = await fetch(`${API_BASE}/shops/${SHOP_ID}/closures`);
      if (res.ok) { CLOSURES = (await res.json()).closures || []; fromServer = true; }
    } catch (e) { /* 서버에 못 닿으면 아래 파일로 */ }
  }
  if (!fromServer) {
    try {
      const res = await fetch('data/closures.json', { cache: 'no-store' });
      if (res.ok) CLOSURES = (await res.json()).closures || [];
    } catch (e) { /* 파일이 없거나 못 읽으면 평소 영업시간으로 */ }
  }
  if (!API_BASE) {
    // 예시 모드: 같은 휴대폰의 관리 화면(admin)에서 넣은 휴무도 함께 보여 줌
    try { CLOSURES = CLOSURES.concat(JSON.parse(localStorage.getItem(`gp-demo-closures-${SHOP_ID}`) || '[]')); } catch (e) { /* 무시 */ }
  }
  // 확인용: 주소 끝에 ?closed 를 붙이면 오늘을 임시 휴무로 보여 줌
  if (new URLSearchParams(location.search).has('closed')) {
    CLOSURES.push({ from: dateKey(new Date()), type: 'closed', message: '가게 사정이 있어요.' });
  }
  updateStatus();
  renderClosureAlert();
}

// ===== 메뉴 탭 (화살표 키 이동) =====
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;

  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      select(next);
      next.focus();
    });
  });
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

loadClosures();
setInterval(updateStatus, 60 * 1000);
initTabs();
initDemoLinks();

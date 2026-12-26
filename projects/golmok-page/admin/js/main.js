'use strict';

// ===== 설정 =====
// 휴무 서버(services/golmok-api) 주소. 비워 두면 모든 가게가 예시 모드(이 휴대폰에만 저장)
const API_BASE = 'https://u3tny8gba7.execute-api.ap-southeast-2.amazonaws.com';
// 예시 가게의 페이지 주소. 실제 가게는 ../shops/<가게 코드>/ 로 자동 연결
const SHOP_PAGES = {
  'demo-cafe': '../demo/cafe/',
  'demo-restaurant': '../demo/restaurant/',
};
// 예시 가게: 서버가 있어도 항상 이 휴대폰에만 저장 (비밀번호가 공개돼 있어서)
const DEMO_SHOPS = {
  'demo-cafe': '모래시계 커피',
  'demo-restaurant': '솥밥집 고요',
};
const DEMO_PIN = '000000';
const isDemo = (shop) => !API_BASE || Boolean(DEMO_SHOPS[shop]);

const $ = (id) => document.getElementById(id);
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* 저장 안 돼도 계속 */ } },
  del(key) { try { localStorage.removeItem(key); } catch (e) { /* 무시 */ } },
};

// ===== 보기 설정 (글자 크기 3단계 · 고대비) =====
const SIZE_NAMES = ['보통', '크게', '아주 크게'];
function initView() {
  const root = document.documentElement;
  const sizeBtn = $('size-btn');
  const contrastBtn = $('contrast-btn');
  let size = Number(root.getAttribute('data-size')) || 0;
  const paintSize = () => {
    $('size-label').textContent = `글자 ${SIZE_NAMES[size]}`;
    sizeBtn.setAttribute('aria-label', `글자 ${SIZE_NAMES[size]}, 눌러서 크기 바꾸기`);
  };
  sizeBtn.addEventListener('click', () => {
    size = (size + 1) % 3;
    if (size) root.setAttribute('data-size', String(size)); else root.removeAttribute('data-size');
    store.set('gp-size', String(size));
    paintSize();
  });
  paintSize();
  contrastBtn.setAttribute('aria-pressed', String(root.getAttribute('data-contrast') === 'high'));
  contrastBtn.addEventListener('click', () => {
    const on = contrastBtn.getAttribute('aria-pressed') !== 'true';
    contrastBtn.setAttribute('aria-pressed', String(on));
    if (on) root.setAttribute('data-contrast', 'high'); else root.removeAttribute('data-contrast');
    store.set('gp-contrast', on ? '1' : '0');
  });
}

// ===== 알림 =====
let toastTimer;
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
}

// ===== 날짜 =====
const DAY_SHORT = ['일', '월', '화', '수', '목', '금', '토'];
function dateKey(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + n));
}
function dateLabel(key) {
  const [y, m, d] = key.split('-').map(Number);
  return `${m}월 ${d}일(${DAY_SHORT[new Date(y, m - 1, d).getDay()]})`;
}
function timeLabel(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h < 12 ? '오전' : '오후'} ${h12}시${m ? ` ${m}분` : ''}`;
}
function describe(c) {
  const when = c.to && c.to !== c.from ? `${dateLabel(c.from)} ~ ${dateLabel(c.to)}` : dateLabel(c.from);
  const what = c.type === 'closed' ? '쉬어요' : `${timeLabel(c.until)}까지만 열어요`;
  return { when, what };
}

// ===== 서버 / 예시 모드 =====
const demoKey = (shop) => `gp-demo-closures-${shop}`;
function demoList(shop) {
  try { return JSON.parse(store.get(demoKey(shop)) || '[]'); } catch (e) { return []; }
}

const api = {
  async login(shop, pin) {
    if (isDemo(shop)) {
      if (!DEMO_SHOPS[shop] || pin !== DEMO_PIN) throw new Error('가게 코드나 비밀번호가 맞지 않아요.');
      return { token: 'demo', name: DEMO_SHOPS[shop] };
    }
    return request('POST', `/shops/${shop}/login`, { pin });
  },
  async list(session) {
    if (isDemo(session.shop)) {
      const today = dateKey(new Date());
      return demoList(session.shop).filter((c) => (c.to || c.from) >= today).sort((a, b) => a.from.localeCompare(b.from));
    }
    return (await request('GET', `/shops/${session.shop}/closures`)).closures;
  },
  async add(session, closure) {
    if (isDemo(session.shop)) {
      const all = demoList(session.shop);
      const item = { ...closure, id: Math.random().toString(36).slice(2, 10) };
      all.push(item);
      store.set(demoKey(session.shop), JSON.stringify(all));
      return item;
    }
    return (await request('POST', `/shops/${session.shop}/closures`, closure, session.token)).closure;
  },
  async remove(session, id) {
    if (isDemo(session.shop)) {
      store.set(demoKey(session.shop), JSON.stringify(demoList(session.shop).filter((c) => c.id !== id)));
      return;
    }
    await request('DELETE', `/shops/${session.shop}/closures/${encodeURIComponent(id)}`, null, session.token);
  },
};

async function request(method, path, body, token) {
  let res;
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch (e) {
    throw new Error('인터넷 연결을 확인해 주세요.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { logout(); throw new Error('다시 들어와 주세요.'); }
  if (!res.ok || data.ok === false) throw new Error(data.message || '잠시 문제가 생겼어요. 다시 해 주세요.');
  return data;
}

// ===== 확인 창 =====
function confirmBox(title, text, okLabel) {
  const dlg = $('confirm');
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  $('confirm-ok').textContent = okLabel;
  if (typeof dlg.showModal !== 'function') return Promise.resolve(window.confirm(`${title}\n${text}`));
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true });
    dlg.returnValue = '';
    dlg.showModal();
  });
}

// ===== 화면 =====
let session = null;

function showLogin() {
  $('demo-banner').hidden = true;
  $('manage-screen').hidden = true;
  $('login-screen').hidden = false;
}

async function showManage() {
  $('demo-banner').hidden = !isDemo(session.shop);
  $('login-screen').hidden = true;
  $('manage-screen').hidden = false;
  $('shop-name').textContent = session.name;
  $('page-link').href = SHOP_PAGES[session.shop] || `../shops/${session.shop}/`;
  $('shop-name').focus();
  await refresh();
}

async function refresh() {
  const list = $('list');
  $('loading').hidden = false;
  $('empty').hidden = true;
  try {
    const items = await api.list(session);
    list.innerHTML = '';
    items.forEach((c) => {
      const { when, what } = describe(c);
      const li = document.createElement('li');
      li.className = 'item';
      const text = document.createElement('div');
      const w = document.createElement('p');
      w.className = 'item__when';
      w.textContent = when;
      const d = document.createElement('p');
      d.className = 'item__what';
      const tag = document.createElement('span');
      tag.className = `item__tag${c.type === 'early' ? ' item__tag--early' : ''}`;
      tag.textContent = c.type === 'closed' ? '휴무' : '일찍 닫음';
      d.append(tag, what + (c.message ? ` · ${c.message}` : ''));
      text.append(w, d);
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'item__del';
      del.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg>지우기';
      del.setAttribute('aria-label', `${when} ${what} 지우기`);
      del.addEventListener('click', () => onDelete(c));
      li.append(text, del);
      list.appendChild(li);
    });
    $('empty').hidden = items.length > 0;
  } catch (e) {
    list.innerHTML = '';
    showToast(e.message);
  } finally {
    $('loading').hidden = true;
  }
}

async function submitClosure(closure) {
  const { when, what } = describe(closure);
  const ok = await confirmBox('이대로 알릴까요?', `${when} ${what}${closure.message ? `\n"${closure.message}"` : ''}`, '네, 알릴게요');
  if (!ok) return false;
  try {
    await api.add(session, closure);
    showToast(`알렸어요: ${when} ${what}`);
    await refresh();
    return true;
  } catch (e) {
    showToast(e.message);
    return false;
  }
}

async function onDelete(c) {
  const { when, what } = describe(c);
  const ok = await confirmBox('이 일정을 지울까요?', `${when} ${what}\n지우면 가게 페이지에서 바로 사라져요.`, '네, 지울게요');
  if (!ok) return;
  try {
    await api.remove(session, c.id);
    showToast('지웠어요');
    await refresh();
  } catch (e) {
    showToast(e.message);
  }
}

// ===== 빠르게 알리기 / 날짜 고르기 =====
function openPick(type, from) {
  const form = $('pick-form');
  form.reset();
  form.querySelector(`input[name="type"][value="${type}"]`).checked = true;
  $('from-date').value = from;
  $('from-date').min = dateKey(new Date());
  $('to-date').min = from;
  paintPick();
  $('pick-error').hidden = true;
  form.hidden = false;
  $('pick-title').focus();
  if (type === 'early') $('until-time').focus();
}
function paintPick() {
  const type = $('pick-form').querySelector('input[name="type"]:checked').value;
  $('until-field').hidden = type !== 'early';
  $('to-field').hidden = type === 'early';
}
function pickError(msg) {
  const e = $('pick-error');
  e.textContent = msg;
  e.hidden = false;
}

async function onQuick(kind) {
  const today = dateKey(new Date());
  if (kind === 'today') await submitClosure({ from: today, type: 'closed' });
  else if (kind === 'tomorrow') await submitClosure({ from: addDays(today, 1), type: 'closed' });
  else if (kind === 'early') openPick('early', today);
  else openPick('closed', today);
}

async function onPickSubmit(e) {
  e.preventDefault();
  const type = $('pick-form').querySelector('input[name="type"]:checked').value;
  const from = $('from-date').value;
  const to = $('to-date').value;
  const until = $('until-time').value;
  const message = $('message').value.trim();
  if (!from) return pickError('날짜를 골라 주세요.');
  if (from < dateKey(new Date())) return pickError('지난 날짜는 고를 수 없어요.');
  if (type === 'closed' && to && to < from) return pickError('마지막 날이 시작 날보다 빨라요.');
  if (type === 'early' && !until) return pickError('몇 시에 닫는지 골라 주세요.');
  const closure = { from, type };
  if (type === 'closed' && to && to !== from) closure.to = to;
  if (type === 'early') closure.until = until;
  if (message) closure.message = message;
  if (await submitClosure(closure)) $('pick-form').hidden = true;
}

// ===== 들어가기 / 나가기 =====
async function onLogin(e) {
  e.preventDefault();
  const shop = $('shop-code').value.trim().toLowerCase();
  const pin = $('shop-pin').value.trim();
  const err = $('login-error');
  err.hidden = true;
  if (!/^[a-z0-9-]{3,40}$/.test(shop)) { err.textContent = '가게 코드를 확인해 주세요.'; err.hidden = false; return; }
  if (!/^\d{6}$/.test(pin)) { err.textContent = '비밀번호 숫자 6자리를 넣어 주세요.'; err.hidden = false; return; }
  try {
    const res = await api.login(shop, pin);
    session = { shop, token: res.token, name: res.name };
    store.set('gp-admin', JSON.stringify(session));
    $('shop-pin').value = '';
    await showManage();
  } catch (ex) {
    err.textContent = ex.message;
    err.hidden = false;
  }
}

function logout() {
  session = null;
  store.del('gp-admin');
  showLogin();
}

// ===== 시작 =====
initView();
$('demo-hint').hidden = false;
$('login-form').addEventListener('submit', onLogin);
$('pick-form').addEventListener('submit', onPickSubmit);
$('pick-cancel').addEventListener('click', () => { $('pick-form').hidden = true; });
$('pick-form').querySelectorAll('input[name="type"]').forEach((r) => r.addEventListener('change', paintPick));
$('from-date').addEventListener('change', () => { $('to-date').min = $('from-date').value; });
document.querySelectorAll('[data-quick]').forEach((b) => b.addEventListener('click', () => onQuick(b.dataset.quick)));
$('logout-btn').addEventListener('click', async () => {
  if (await confirmBox('나갈까요?', '다음에 들어올 때 비밀번호를 다시 넣어야 해요.', '나가기')) logout();
});

try { session = JSON.parse(store.get('gp-admin') || 'null'); } catch (e) { session = null; }
if (session && session.shop) showManage(); else showLogin();

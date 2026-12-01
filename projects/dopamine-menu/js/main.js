(() => {
  'use strict';

  /* 기본 요소 */
  const TIMES = [5, 15, 30];
  const PLACES = { all: '어디서든', home: '집 안에서', out: '밖에 나가서' };
  const CHANGE_LIMIT = 3;
  const RECENT_SIZE = 3;
  const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];
  const PAGE_TITLE = document.title;
  const KEY = {
    today: 'dopamine-today',
    recent: 'dopamine-recent',
    timer: 'dopamine-timer',
    stamps: 'dopamine-stamps',
    place: 'dopamine-place',
    intro: 'dopamine-intro',
    install: 'dopamine-install'
  };
  const INSTALL_AGAIN_DAYS = 7;
  const INTRO_CHAR_MS = 60;

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const el = {
    storageNote: $('storageNote'),
    intro: $('intro'), introPages: Array.from(document.querySelectorAll('[data-intro-page]')),
    introDots: Array.from(document.querySelectorAll('#introDots li')), introStatus: $('introStatus'),
    introNext: $('introNext'), introNextText: $('introNextText'), introSkip: $('introSkip'), introAgain: $('introAgain'),
    order: $('order'), orderTitle: $('orderTitle'),
    tabs: Array.from(document.querySelectorAll('[role="tab"]')),
    tablist: document.querySelector('[role="tablist"]'),
    placeSet: $('placeSet'),
    panel: $('orderPanel'), lead: $('orderLead'),
    loadError: $('loadError'), retry: $('retryBtn'),
    ticket: $('ticket'), ticketInner: $('ticketInner'), front: $('ticketFront'), back: $('ticketBack'),
    ticketMeta: $('ticketMeta'), ticketTitle: $('ticketTitle'), ticketDesc: $('ticketDesc'),
    draw: $('drawBtn'), start: $('startBtn'), change: $('changeBtn'), changeLeft: $('changeLeft'), limitNote: $('limitNote'),
    timer: $('timer'), timerTitle: $('timerTitle'), timerHeading: $('timerHeading'),
    timerWhat: $('timerWhat'), timerDesc: $('timerDesc'), timerLeft: $('timerLeft'),
    timerProgress: $('timerProgress'), timerEnd: $('timerEnd'), timerDone: $('timerDone'),
    stamp: $('stampBtn'), quit: $('quitBtn'),
    boardTitle: $('boardTitle'), boardRange: $('boardRange'), boardDays: $('boardDays'),
    boardEmpty: $('boardEmpty'), boardListTitle: $('boardListTitle'), boardTotal: $('boardTotal'), boardList: $('boardList'),
    share: $('shareBtn'),
    install: $('install'), installSteps: $('installSteps'), installBtn: $('installBtn'), installLater: $('installLater'),
    notice: $('notice')
  };

  /* 저장소 (사용 불가 환경이면 메모리에만 보관) */
  const store = (() => {
    let isOk = true;
    const memory = {};
    try {
      localStorage.setItem('dopamine-test', '1');
      localStorage.removeItem('dopamine-test');
    } catch (e) {
      isOk = false;
    }
    return {
      isOk,
      get(key) {
        if (!isOk) return key in memory ? memory[key] : null;
        try { return localStorage.getItem(key); } catch (e) { return null; }
      },
      set(key, value) {
        if (!isOk) { memory[key] = value; return; }
        try { localStorage.setItem(key, value); } catch (e) { /* 무시 */ }
      },
      remove(key) {
        if (!isOk) { delete memory[key]; return; }
        try { localStorage.removeItem(key); } catch (e) { /* 무시 */ }
      }
    };
  })();

  function readJSON(key) {
    try { return JSON.parse(store.get(key)); } catch (e) { return null; }
  }
  function writeJSON(key, value) { store.set(key, JSON.stringify(value)); }

  /* 방문 통계 (analytics.js가 없거나 꺼져 있으면 아무것도 안 함) */
  const track = (name, params) => { if (typeof window.dopamineTrack === 'function') window.dopamineTrack(name, params); };

  /* 도우미 함수 */
  const pad2 = (n) => String(n).padStart(2, '0');
  const toDateKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const isObject = (v) => v !== null && typeof v === 'object';

  function getMonday(d) {
    const day = (d.getDay() + 6) % 7; // 월=0 … 일=6
    return addDays(d, -day);
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  }

  function formatHour(ms) {
    const d = new Date(ms);
    const h = d.getHours();
    const half = h < 12 ? '오전' : '오후';
    return `${half} ${h % 12 === 0 ? 12 : h % 12}시 ${pad2(d.getMinutes())}분`;
  }

  const formatMonthDay = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`;
  const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

  /* 상태 */
  const state = {
    status: 'loading',            // loading | ready | error
    activities: [],
    byId: {},
    categories: {},
    time: 5,
    today: null,                  // { date, changesLeft, picks: { 5: id } }
    recent: { 5: [], 15: [], 30: [] },
    timer: null,                  // { id, title, desc, category, time, startAt, duration, isDone }
    stamps: null,                 // { weekStart, items: [] }
    place: 'all',                 // all | home | out
    newStampDate: null
  };
  let ticker = null;

  /* 저장값 불러오기 */
  function ensureToday() {
    const key = toDateKey(new Date());
    if (state.today && state.today.date === key) return;
    const saved = readJSON(KEY.today);
    if (isObject(saved) && saved.date === key && isObject(saved.picks)) {
      const left = Number(saved.changesLeft);
      state.today = {
        date: key,
        changesLeft: Number.isInteger(left) ? Math.min(Math.max(left, 0), CHANGE_LIMIT) : CHANGE_LIMIT,
        picks: saved.picks
      };
    } else {
      state.today = { date: key, changesLeft: CHANGE_LIMIT, picks: {} };
      writeJSON(KEY.today, state.today);
    }
  }

  function ensureWeek() {
    const weekStart = toDateKey(getMonday(new Date()));
    if (state.stamps && state.stamps.weekStart === weekStart) return;
    const saved = readJSON(KEY.stamps);
    if (isObject(saved) && saved.weekStart === weekStart && Array.isArray(saved.items)) {
      state.stamps = { weekStart, items: saved.items.filter((it) => isObject(it) && typeof it.title === 'string' && typeof it.date === 'string') };
    } else {
      state.stamps = { weekStart, items: [] };
      writeJSON(KEY.stamps, state.stamps);
    }
  }

  function loadRecent() {
    const saved = readJSON(KEY.recent);
    TIMES.forEach((t) => {
      state.recent[t] = isObject(saved) && Array.isArray(saved[t]) ? saved[t].slice(0, RECENT_SIZE) : [];
    });
  }

  function loadTimer() {
    const saved = readJSON(KEY.timer);
    const isValid = isObject(saved) && typeof saved.title === 'string'
      && Number.isFinite(saved.startAt) && Number.isFinite(saved.duration) && TIMES.includes(saved.time);
    state.timer = isValid ? saved : null;
    if (!isValid) store.remove(KEY.timer);
  }

  /* 데이터 */
  async function loadActivities() {
    state.status = 'loading';
    renderOrder();
    try {
      const res = await fetch('data/activities.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error('응답 오류');
      const data = await res.json();
      const items = Array.isArray(data.activities) ? data.activities.filter((a) =>
        isObject(a) && typeof a.id === 'string' && typeof a.title === 'string' && TIMES.includes(a.time)) : [];
      if (!items.length) throw new Error('빈 데이터');
      state.activities = items;
      state.byId = Object.fromEntries(items.map((a) => [a.id, a]));
      state.categories = isObject(data.categories) ? data.categories : {};
      state.status = 'ready';
    } catch (e) {
      state.status = 'error';
    }
    renderOrder();
  }

  const getPlace = (a) => (a.place === 'out' ? 'out' : 'home');
  const getPool = (time) => state.activities.filter((a) => a.time === time
    && (state.place === 'all' || getPlace(a) === state.place));
  const getPick = (time) => state.byId[state.today.picks[time]] || null;
  const getCategoryLabel = (key) => state.categories[key] || '딴짓';

  function drawActivity(time) {
    let pool = getPool(time);
    if (!pool.length) pool = state.activities.filter((a) => a.time === time);
    const current = state.today.picks[time];
    const recent = state.recent[time];
    let candidates = pool.filter((a) => !recent.includes(a.id) && a.id !== current);
    if (!candidates.length) candidates = pool.filter((a) => a.id !== current);
    if (!candidates.length) candidates = pool;
    const pick = pickRandom(candidates);

    state.today.picks[time] = pick.id;
    state.recent[time] = [pick.id, ...recent.filter((id) => id !== pick.id)].slice(0, RECENT_SIZE);
    writeJSON(KEY.today, state.today);
    writeJSON(KEY.recent, state.recent);
    return pick;
  }

  /* 알림 */
  function say(message) {
    el.notice.textContent = '';
    requestAnimationFrame(() => { el.notice.textContent = message; });
  }

  /* 그리기: 메뉴판 */
  function renderTabs() {
    el.tabs.forEach((tab) => {
      const isSelected = Number(tab.dataset.time) === state.time;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });
    el.panel.setAttribute('aria-labelledby', `tab${state.time}`);
  }

  function setFace(isFlipped) {
    el.ticket.dataset.flipped = String(isFlipped);
    el.front.inert = isFlipped;
    el.front.setAttribute('aria-hidden', String(isFlipped));
    el.back.inert = !isFlipped;
    el.back.setAttribute('aria-hidden', String(!isFlipped));
  }

  function fillTicket(pick) {
    el.ticketMeta.textContent = `${getCategoryLabel(pick.category)} · ${pick.time}분${getPlace(pick) === 'out' && pick.category !== 'outside' ? ' · 밖에서' : ''}`;
    el.ticketTitle.textContent = pick.title;
    el.ticketDesc.textContent = pick.desc || '';
  }

  function renderOrder() {
    renderTabs();
    el.order.hidden = Boolean(state.timer);

    const isReady = state.status === 'ready';
    el.loadError.hidden = state.status !== 'error';
    el.ticket.hidden = state.status === 'error';
    el.lead.hidden = state.status !== 'loading';

    if (!isReady) {
      el.lead.textContent = '메뉴를 불러오고 있어요.';
      setFace(false);
      el.draw.hidden = state.status === 'error';
      el.draw.disabled = true;
      el.start.hidden = true;
      el.change.hidden = true;
      el.limitNote.hidden = true;
      return;
    }

    const pick = getPick(state.time);
    const left = state.today.changesLeft;

    if (pick) fillTicket(pick);
    setFace(Boolean(pick));
    el.draw.hidden = Boolean(pick);
    el.draw.disabled = false;
    el.start.hidden = !pick;
    el.change.hidden = !pick || left === 0;
    el.changeLeft.textContent = String(left);
    el.limitNote.hidden = !pick || left > 0;
  }

  /* 그리기: 타이머 */
  function getRemaining() {
    return state.timer.startAt + state.timer.duration - Date.now();
  }

  function renderClock() {
    const t = state.timer;
    const remaining = t.isDone ? 0 : getRemaining();
    const passed = Math.min(Math.max(1 - remaining / t.duration, 0), 1);
    el.timerLeft.textContent = formatClock(remaining);
    el.timerProgress.value = Math.round(passed * 100);
    el.timerProgress.textContent = `${Math.round(passed * 100)}%`;
    document.title = t.isDone ? `다 했어요! · ${PAGE_TITLE}` : `${formatClock(remaining)} 남음 · ${PAGE_TITLE}`;
  }

  function renderTimer() {
    const t = state.timer;
    el.timer.hidden = !t;
    /* 타이머 화면(폰을 내려놓는 화면)에는 광고를 두지 않음 */
    const timerFlag = t ? 'on' : undefined;
    if (root.dataset.timer !== timerFlag) {
      if (timerFlag) root.dataset.timer = timerFlag;
      else delete root.dataset.timer;
      document.dispatchEvent(new CustomEvent('dopamine:screen-change'));
    }
    if (!t) {
      document.title = PAGE_TITLE;
      syncTicker();
      return;
    }
    el.timerWhat.textContent = t.title;
    el.timerDesc.textContent = t.desc || '';
    el.timerHeading.textContent = t.isDone ? '다 했어요!' : '지금 하는 중이에요';
    el.timerEnd.textContent = t.isDone ? '' : `${t.time}분 · 끝나는 시각 ${formatHour(t.startAt + t.duration)}`;
    el.timerEnd.hidden = t.isDone;
    el.timerDone.hidden = !t.isDone;
    renderClock();
    syncTicker();
  }

  function syncTicker() {
    const isRunning = Boolean(state.timer) && !state.timer.isDone;
    if (isRunning && !ticker) ticker = setInterval(tickTimer, 1000);
    if (!isRunning && ticker) {
      clearInterval(ticker);
      ticker = null;
    }
  }

  function finishTimer(message) {
    state.timer.isDone = true;
    writeJSON(KEY.timer, state.timer);
    renderTimer();
    say(message);
  }

  function tickTimer() {
    if (!state.timer || state.timer.isDone) return;
    if (getRemaining() <= 0) finishTimer('시간이 다 됐어요. 다 했어요, 도장 찍기 버튼을 눌러 주세요.');
    else renderClock();
  }

  /* 그리기: 도장판 */
  function makeSvg(className, href) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    use.setAttribute('href', href);
    svg.appendChild(use);
    return svg;
  }

  function makeText(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function renderBoard() {
    ensureWeek();
    const monday = getMonday(new Date());
    const todayKey = toDateKey(new Date());
    const items = state.stamps.items;

    el.boardRange.textContent = `${formatMonthDay(monday)}(월) ~ ${formatMonthDay(addDays(monday, 6))}(일)`;

    const days = document.createDocumentFragment();
    DAY_NAMES.forEach((name, i) => {
      const key = toDateKey(addDays(monday, i));
      const count = items.filter((it) => it.date === key).length;
      const li = document.createElement('li');
      li.className = 'board__day';
      if (key === todayKey) li.setAttribute('aria-current', 'date');

      li.appendChild(makeText('span', 'board__dayname', name));
      if (count > 0) {
        li.appendChild(makeSvg(`board__stamp${key === state.newStampDate ? ' board__stamp--new' : ''}`, '#s-done'));
        li.appendChild(makeText('span', 'board__count', `${count}개`));
        li.appendChild(makeText('span', 'sr-only', ' 도장'));
      } else {
        li.appendChild(makeText('span', 'board__slot', ''));
        li.appendChild(makeText('span', 'sr-only', '도장 없음'));
      }
      if (key === todayKey) li.appendChild(makeText('span', 'board__today', '오늘'));
      days.appendChild(li);
    });
    el.boardDays.replaceChildren(days);

    const hasItems = items.length > 0;
    el.boardEmpty.hidden = hasItems;
    el.boardListTitle.hidden = !hasItems;
    el.boardList.hidden = !hasItems;
    el.boardTotal.textContent = hasItems ? `(${items.length}개)` : '';
    el.share.hidden = !hasItems;

    const list = document.createDocumentFragment();
    items.slice().reverse().forEach((it) => {
      const dayIndex = (new Date(`${it.date}T00:00:00`).getDay() + 6) % 7;
      const li = document.createElement('li');
      li.className = 'board__item';
      li.appendChild(makeText('span', 'board__when', `${DAY_NAMES[dayIndex]} · ${it.time}분`));
      li.appendChild(makeText('span', 'board__what', it.title));
      list.appendChild(li);
    });
    el.boardList.replaceChildren(list);
    state.newStampDate = null;
  }

  function renderAll() {
    renderOrder();
    renderTimer();
    renderBoard();
  }

  /* 동작 */
  function selectTab(time, shouldFocus) {
    state.time = time;
    renderOrder();
    if (shouldFocus) el.tabs.find((tab) => Number(tab.dataset.time) === time).focus();
  }

  function onDraw() {
    ensureToday();
    if (state.status !== 'ready') return;
    const pick = drawActivity(state.time);
    track('draw_menu', { menu_time: state.time, place: state.place, category: pick.category });
    renderOrder();
    el.ticketTitle.focus();
    say(`오늘의 추천은 ${pick.title}이에요. ${pick.desc}`);
  }

  function onChange() {
    ensureToday();
    if (state.status !== 'ready' || state.today.changesLeft <= 0) {
      renderOrder();
      return;
    }
    state.today.changesLeft -= 1;
    const pick = drawActivity(state.time);
    track('change_menu', { menu_time: state.time, changes_left: state.today.changesLeft });
    el.ticketInner.classList.remove('ticket__inner--spin');
    void el.ticketInner.offsetWidth; // 애니메이션 다시 시작
    el.ticketInner.classList.add('ticket__inner--spin');
    renderOrder();
    const left = state.today.changesLeft;
    if (left > 0) el.change.focus();
    else el.ticketTitle.focus();
    say(`다른 메뉴로 바꿨어요. ${pick.title}. 오늘 남은 변경은 ${left}번이에요.`);
  }

  function onStart() {
    ensureToday();
    const pick = getPick(state.time);
    if (!pick) return;
    state.timer = {
      id: pick.id, title: pick.title, desc: pick.desc || '', category: pick.category, time: pick.time,
      startAt: Date.now(), duration: pick.time * 60 * 1000, isDone: false
    };
    writeJSON(KEY.timer, state.timer);
    track('start_activity', { menu_time: pick.time, category: pick.category });
    renderOrder();
    renderTimer();
    el.timerTitle.focus();
    say(`${pick.time}분 타이머를 시작했어요. 화면을 꺼도 시간은 계속 흘러가요.`);
  }

  function onStamp() {
    if (!state.timer) return;
    ensureToday();
    ensureWeek();
    const t = state.timer;
    const todayKey = toDateKey(new Date());
    state.stamps.items.push({ date: todayKey, id: t.id, title: t.title, time: t.time, category: t.category });
    writeJSON(KEY.stamps, state.stamps);
    track('stamp', { menu_time: t.time, category: t.category, week_total: state.stamps.items.length, timer_finished: t.isDone || getRemaining() <= 0 });

    if (state.today.picks[t.time] === t.id) {
      delete state.today.picks[t.time];
      writeJSON(KEY.today, state.today);
    }
    state.timer = null;
    store.remove(KEY.timer);
    state.newStampDate = todayKey;
    state.time = t.time;

    renderAll();
    el.boardTitle.focus();
    const hasInstall = offerInstall();
    say(`오늘 칸에 도장을 찍었어요. 이번 주 도장은 모두 ${state.stamps.items.length}개예요.${hasInstall ? ' 도장판 아래에 홈 화면에 추가하는 안내가 있어요.' : ''}`);
  }

  /* 도장판 공유 이미지 (서버 없이 canvas로 그려서 공유 · 저장) */
  const SHARE = { w: 1080, h: 1350, bg: '#ffffff', soft: '#f4f3f0', text: '#18181b', sub: '#45434a', primary: '#a51d14', line: '#c9c6c0' };
  const FONT = "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
    return `${t}…`;
  }

  // 로고와 같은 도장 (64칸 기준 좌표를 크기에 맞춰 그림)
  function drawStamp(ctx, cx, cy, size, color) {
    const s = size / 64;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-12 * Math.PI / 180);
    ctx.translate(-32 * s, -32 * s);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.arc(32 * s, 32 * s, 28 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.arc(32 * s, 32 * s, 22.5 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(20 * s, 33 * s); ctx.lineTo(28 * s, 41 * s); ctx.lineTo(44 * s, 24 * s); ctx.stroke();
    ctx.restore();
  }

  function drawShareImage() {
    const monday = getMonday(new Date());
    const items = state.stamps.items;
    const canvas = document.createElement('canvas');
    canvas.width = SHARE.w;
    canvas.height = SHARE.h;
    const ctx = canvas.getContext('2d');
    const left = 120;
    const right = SHARE.w - 120;

    ctx.fillStyle = SHARE.bg;
    ctx.fillRect(0, 0, SHARE.w, SHARE.h);
    ctx.fillStyle = SHARE.soft;
    roundRect(ctx, 60, 60, SHARE.w - 120, SHARE.h - 120, 48);
    ctx.fill();

    ctx.textBaseline = 'alphabetic';
    drawStamp(ctx, left + 24, 172, 52, SHARE.primary);
    ctx.fillStyle = SHARE.text;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText('도파민 메뉴판', left + 66, 186);

    ctx.font = `800 92px ${FONT}`;
    ctx.fillText(`이번 주 도장 ${items.length}개`, left, 340);
    ctx.fillStyle = SHARE.sub;
    ctx.font = `700 38px ${FONT}`;
    ctx.fillText(`${formatMonthDay(monday)}(월) ~ ${formatMonthDay(addDays(monday, 6))}(일)`, left, 402);

    // 요일 7칸
    const cellW = (right - left) / 7;
    DAY_NAMES.forEach((name, i) => {
      const cx = left + cellW * i + cellW / 2;
      const key = toDateKey(addDays(monday, i));
      const count = items.filter((it) => it.date === key).length;
      ctx.fillStyle = SHARE.bg;
      roundRect(ctx, cx - cellW / 2 + 6, 460, cellW - 12, 210, 28);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = SHARE.text;
      ctx.font = `800 36px ${FONT}`;
      ctx.fillText(name, cx, 522);
      if (count > 0) {
        drawStamp(ctx, cx, 584, 76, SHARE.primary);
        ctx.fillStyle = SHARE.primary;
        ctx.font = `800 26px ${FONT}`;
        ctx.fillText(`${count}개`, cx, 652);
      } else {
        ctx.strokeStyle = SHARE.line;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(cx, 590, 32, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.textAlign = 'left';
    });

    // 한 일 (최근 5개)
    ctx.fillStyle = SHARE.text;
    ctx.font = `800 44px ${FONT}`;
    ctx.fillText('이번 주에 한 딴짓', left, 780);
    const shown = items.slice().reverse().slice(0, 5);
    shown.forEach((it, i) => {
      const y = 860 + i * 66;
      const dayIndex = (new Date(`${it.date}T00:00:00`).getDay() + 6) % 7;
      const when = `${DAY_NAMES[dayIndex]} · ${it.time}분`;
      ctx.fillStyle = SHARE.primary;
      ctx.font = `800 34px ${FONT}`;
      ctx.fillText(when, left, y);
      ctx.fillStyle = SHARE.text;
      ctx.font = `700 36px ${FONT}`;
      ctx.fillText(fitText(ctx, it.title, right - left - 190), left + 190, y);
    });
    if (items.length > shown.length) {
      ctx.fillStyle = SHARE.sub;
      ctx.font = `700 32px ${FONT}`;
      ctx.fillText(`외 ${items.length - shown.length}개`, left, 860 + shown.length * 66);
    }

    ctx.fillStyle = SHARE.sub;
    ctx.font = `700 34px ${FONT}`;
    ctx.fillText('숏폼 대신 딴짓 한 판 · phonedownplz.com', left, SHARE.h - 130);
    return canvas;
  }

  async function onShare() {
    el.share.disabled = true;
    try {
      if (document.fonts) await document.fonts.ready;
      const canvas = drawShareImage();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('blob');
      const file = new File([blob], `dopamine-menu-${toDateKey(getMonday(new Date()))}.png`, { type: 'image/png' });
      const text = `이번 주 숏폼 대신 딴짓 도장 ${state.stamps.items.length}개 찍었어요. https://phonedownplz.com/`;
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '이번 주 도장판 | 도파민 메뉴판', text });
          track('share_board', { method: 'share' });
          say('도장판 이미지를 공유했어요.');
        } catch (e) {
          if (e.name !== 'AbortError') throw e;
        }
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      track('share_board', { method: 'download' });
      say('도장판 이미지를 저장했어요. 사진이나 다운로드 폴더에서 볼 수 있어요.');
    } catch (e) {
      say('이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    } finally {
      el.share.disabled = false;
    }
  }

  /* 홈 화면에 추가 안내 */
  let installPrompt = null;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function isInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  }

  function shouldOfferInstall() {
    if (isInstalled() || !window.matchMedia('(pointer: coarse)').matches) return false;
    const saved = store.get(KEY.install);
    if (saved === 'done') return false;
    const laterAt = Number(saved);
    return !laterAt || Date.now() - laterAt > INSTALL_AGAIN_DAYS * 86400000;
  }

  function offerInstall() {
    if (!shouldOfferInstall()) return false;
    el.installSteps.hidden = true;
    el.installBtn.hidden = false;
    el.installBtn.textContent = installPrompt ? '홈 화면에 추가' : '추가하는 방법 보기';
    el.install.hidden = false;
    track('install_prompt', { step: 'shown' });
    return true;
  }

  function closeInstall(value) {
    store.set(KEY.install, value);
    el.install.hidden = true;
  }

  async function onInstall() {
    if (installPrompt) {
      const promptEvent = installPrompt;
      installPrompt = null;
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      track('install_prompt', { step: choice.outcome });
      if (choice.outcome === 'accepted') {
        closeInstall('done');
        say('홈 화면에 추가했어요.');
      } else {
        el.installBtn.textContent = '추가하는 방법 보기';
      }
      return;
    }
    el.installSteps.textContent = isIos
      ? 'Safari 아래쪽 [공유] 버튼을 누르고, [홈 화면에 추가]를 눌러 주세요.'
      : '브라우저 오른쪽 위 메뉴(⋮)에서 [홈 화면에 추가] 또는 [앱 설치]를 눌러 주세요.';
    el.installSteps.hidden = false;
    track('install_prompt', { step: 'steps' });
    el.installBtn.hidden = true;
    el.installLater.textContent = '확인했어요';
    el.installLater.focus();
  }

  function onQuit() {
    if (state.timer) track('quit_activity', { menu_time: state.timer.time });
    state.timer = null;
    store.remove(KEY.timer);
    renderOrder();
    renderTimer();
    if (!el.start.hidden) el.start.focus();
    else el.orderTitle.focus();
    say('타이머를 멈추고 메뉴로 돌아왔어요.');
  }

  /* 첫 방문 소개 */
  let introFrame = 0;
  let introOpener = null;
  let introPage = 0;
  const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function prepareIntro() {
    el.introPages.forEach((page) => {
      const head = page.querySelector('[data-intro-head]');
      const text = head.textContent.trim();
      const visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      const typed = makeText('span', 'welcome__typed', '');
      const rest = makeText('span', 'welcome__rest', text);
      typed.dataset.introTyped = '';
      rest.dataset.introRest = '';
      visual.append(typed, rest);
      head.dataset.text = text;
      head.replaceChildren(makeText('span', 'sr-only', text), visual);
    });
  }

  function finishTyping(page) {
    cancelAnimationFrame(introFrame);
    const head = page.querySelector('[data-intro-head]');
    head.querySelector('[data-intro-typed]').textContent = head.dataset.text;
    head.querySelector('[data-intro-rest]').textContent = '';
    page.dataset.ready = 'true';
  }

  function typeIntro(page) {
    const head = page.querySelector('[data-intro-head]');
    const text = head.dataset.text;
    const typed = head.querySelector('[data-intro-typed]');
    const rest = head.querySelector('[data-intro-rest]');
    page.dataset.ready = 'false';
    typed.textContent = '';
    rest.textContent = text;
    if (isReducedMotion()) {
      finishTyping(page);
      return;
    }
    const startAt = performance.now();
    const step = (now) => {
      const count = Math.min(text.length, Math.floor((now - startAt) / INTRO_CHAR_MS));
      typed.textContent = text.slice(0, count);
      rest.textContent = text.slice(count);
      if (count < text.length) introFrame = requestAnimationFrame(step);
      else page.dataset.ready = 'true';
    };
    cancelAnimationFrame(introFrame);
    introFrame = requestAnimationFrame(step);
  }

  function showIntroPage(index) {
    const last = el.introPages.length - 1;
    introPage = index;
    el.introPages.forEach((page, i) => { page.hidden = i !== index; });
    el.introDots.forEach((dot, i) => { dot.dataset.on = String(i === index); });
    el.introNextText.textContent = index === last ? '메뉴판 열기' : '다음';
    const page = el.introPages[index];
    el.introStatus.textContent = `${index + 1}/${last + 1}. ${page.querySelector('[data-intro-head]').dataset.text} ${page.querySelector('[data-intro-text]').textContent}`;
    typeIntro(page);
  }

  function openIntro() {
    if (typeof el.intro.showModal !== 'function') return;
    introOpener = document.activeElement;
    root.dataset.intro = 'open';
    showIntroPage(0);
    el.intro.showModal();
    $('introLabel').focus();
  }

  /* 이벤트 */
  el.introNext.addEventListener('click', () => {
    const page = el.introPages[introPage];
    if (page.dataset.ready !== 'true') {
      finishTyping(page);
      return;
    }
    if (introPage === el.introPages.length - 1) el.intro.close();
    else showIntroPage(introPage + 1);
  });
  el.introSkip.addEventListener('click', () => el.intro.close());
  el.introAgain.addEventListener('click', openIntro);
  el.intro.addEventListener('close', () => {
    cancelAnimationFrame(introFrame);
    store.set(KEY.intro, 'seen');
    delete root.dataset.intro;
    document.dispatchEvent(new CustomEvent('dopamine:screen-change'));
    const back = introOpener && introOpener !== document.body ? introOpener : (state.timer ? el.timerTitle : el.orderTitle);
    back.focus();
    introOpener = null;
  });

  el.placeSet.addEventListener('change', (e) => {
    if (!(e.target.value in PLACES)) return;
    state.place = e.target.value;
    store.set(KEY.place, state.place);
    const pick = state.status === 'ready' ? getPick(state.time) : null;
    const isMismatch = pick && state.place !== 'all' && getPlace(pick) !== state.place;
    say(`${PLACES[state.place]} 할 수 있는 딴짓으로 뽑을게요.${isMismatch ? ' 지금 카드는 그대로라, 바꾸려면 다른 거를 눌러 주세요.' : ''}`);
  });

  el.tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(Number(tab.dataset.time), false);
  });
  el.tablist.addEventListener('keydown', (e) => {
    const index = TIMES.indexOf(state.time);
    const last = TIMES.length - 1;
    const moves = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    selectTab(TIMES[moves[e.key]], true);
  });

  el.retry.addEventListener('click', () => {
    loadActivities().then(() => {
      if (state.status === 'ready') el.draw.focus();
      say(state.status === 'ready' ? '메뉴를 불러왔어요.' : '아직 메뉴를 불러오지 못했어요.');
    });
  });
  el.draw.addEventListener('click', onDraw);
  el.change.addEventListener('click', onChange);
  el.start.addEventListener('click', onStart);
  el.ticketInner.addEventListener('animationend', () => el.ticketInner.classList.remove('ticket__inner--spin'));

  el.stamp.addEventListener('click', onStamp);
  el.share.addEventListener('click', onShare);
  el.installBtn.addEventListener('click', onInstall);
  el.installLater.addEventListener('click', () => {
    closeInstall(String(Date.now()));
    track('install_prompt', { step: 'later' });
    el.installLater.textContent = '다음에';
    el.boardTitle.focus();
  });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    if (!el.install.hidden && el.installSteps.hidden) el.installBtn.textContent = '홈 화면에 추가';
  });
  window.addEventListener('appinstalled', () => closeInstall('done'));
  el.quit.addEventListener('click', onQuit);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const before = state.today.date;
    ensureToday();
    if (before !== state.today.date) renderOrder();
    renderBoard();
    tickTimer();
  });

  /* 시작 */
  el.storageNote.hidden = store.isOk;

  const savedPlace = store.get(KEY.place);
  state.place = savedPlace in PLACES ? savedPlace : 'all';
  el.placeSet.querySelector(`[value="${state.place}"]`).checked = true;

  ensureToday();
  ensureWeek();
  loadRecent();
  loadTimer();
  if (state.timer) state.time = state.timer.time;
  renderAll();
  tickTimer();
  loadActivities();

  prepareIntro();
  if (store.get(KEY.intro) !== 'seen') openIntro();
})();

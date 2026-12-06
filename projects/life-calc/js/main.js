'use strict';

/* 공통 도우미 */
const $ = (sel) => document.querySelector(sel);
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_MS = 86400000;

const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';
const fmt = (n, digits = 2) => n.toLocaleString('ko-KR', { maximumFractionDigits: digits });

// 빈 값이면 null, 숫자가 아니면 NaN
const readNum = (input) => {
  const v = input.value.trim();
  if (v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

// 날짜는 'YYYY-MM-DD' 문자열을 {y, m, d}로 다룬다 (시간대 영향 없음)
const readDate = (input) => {
  if (!input.value) return null;
  const [y, m, d] = input.value.split('-').map(Number);
  return y && m && d ? { y, m, d } : NaN;
};
const toUTC = (o) => Date.UTC(o.y, o.m - 1, o.d);
const fromUTC = (t) => {
  const dt = new Date(t);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
};
const diffDays = (from, to) => Math.round((toUTC(to) - toUTC(from)) / DAY_MS);
const addDays = (o, n) => fromUTC(toUTC(o) + n * DAY_MS);
const today = () => {
  const t = new Date();
  return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() };
};
const toValue = (o) => `${o.y}-${String(o.m).padStart(2, '0')}-${String(o.d).padStart(2, '0')}`;
const fmtDate = (o) => `${o.y}년 ${o.m}월 ${o.d}일 (${WEEK[new Date(toUTC(o)).getUTCDay()]})`;

/* 결과 표시 */
function showMsg(el, text, type = 'empty') {
  el.className = `result result--${type}`;
  el.textContent = text;
}

function showRows(el, rows) {
  el.className = 'result';
  const list = document.createElement('dl');
  list.className = 'result__list';
  rows.forEach(([label, value, main]) => {
    const row = document.createElement('div');
    row.className = main ? 'result__row result__row--main' : 'result__row';
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  });
  el.replaceChildren(list);
}

/* 탭 */
const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(tab, moveFocus = false) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (moveFocus) tab.focus();
  history.replaceState(null, '', `#${tab.dataset.key}`);
  try { localStorage.setItem('lifeCalcTab', tab.dataset.key); } catch (e) { /* 저장 불가 시 무시 */ }
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const last = tabs.length - 1;
    const keys = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowDown: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      ArrowUp: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    selectTab(tabs[keys[e.key]], true);
  });
});

// 주소의 #이름 > 지난번 탭 > 첫 탭 순서로 연다
(function initTab() {
  let key = location.hash.slice(1);
  if (!key) {
    try { key = localStorage.getItem('lifeCalcTab') || ''; } catch (e) { key = ''; }
  }
  const found = tabs.find((t) => t.dataset.key === key);
  if (found) selectTab(found);
})();

/* 할인가 */
const dPrice = $('#discount-price');
const dRate = $('#discount-rate');
const dOut = $('#discount-result');

function calcDiscount() {
  const price = readNum(dPrice);
  const rate = readNum(dRate);
  if (price === null || rate === null) return showMsg(dOut, '가격과 할인율을 넣으면 바로 계산해요.');
  if (Number.isNaN(price) || price < 0) return showMsg(dOut, '가격은 0원 이상 숫자로 넣어 주세요.', 'error');
  if (Number.isNaN(rate) || rate < 0 || rate > 100) return showMsg(dOut, '할인율은 0부터 100 사이 숫자로 넣어 주세요.', 'error');
  const off = (price * rate) / 100;
  showRows(dOut, [
    ['할인되는 금액', won(off)],
    ['내야 할 금액', won(price - off), true],
  ]);
}

/* 몇 퍼센트 */
const pPart = $('#percent-part');
const pWhole = $('#percent-whole');
const pOut = $('#percent-result');

function calcPercent() {
  const part = readNum(pPart);
  const whole = readNum(pWhole);
  if (part === null || whole === null) return showMsg(pOut, 'A와 B를 넣으면 A가 B의 몇 %인지 알려 드려요.');
  if (Number.isNaN(part) || Number.isNaN(whole)) return showMsg(pOut, '숫자만 넣어 주세요.', 'error');
  if (whole === 0) return showMsg(pOut, '전체 값(B)은 0이 아닌 숫자로 넣어 주세요.', 'error');
  showRows(pOut, [[`${fmt(part)}은(는) ${fmt(whole)}의`, `${fmt((part / whole) * 100)}%`, true]]);
}

/* 평수 */
const PYEONG = 400 / 121; // 1평 = 3.3057…㎡
const aPy = $('#area-pyeong');
const aM2 = $('#area-m2');
const aOut = $('#area-result');

function calcArea(from) {
  const src = from === 'pyeong' ? aPy : aM2;
  const dst = from === 'pyeong' ? aM2 : aPy;
  const v = readNum(src);
  if (v === null) {
    dst.value = '';
    return showMsg(aOut, '평이나 ㎡ 중 한 곳에 넣어 주세요.');
  }
  if (Number.isNaN(v) || v < 0) {
    dst.value = '';
    return showMsg(aOut, '0 이상 숫자로 넣어 주세요.', 'error');
  }
  const py = from === 'pyeong' ? v : v / PYEONG;
  const m2 = from === 'pyeong' ? v * PYEONG : v;
  dst.value = String(Number((from === 'pyeong' ? m2 : py).toFixed(2)));
  showRows(aOut, [[`${fmt(py)}평은`, `${fmt(m2)}㎡`, true]]);
}

/* D-day */
const ddTarget = $('#dday-target');
const ddOut = $('#dday-result');

function calcDday() {
  const target = readDate(ddTarget);
  if (target === null) return showMsg(ddOut, '목표 날짜를 고르면 남은 날을 알려 드려요.');
  if (Number.isNaN(target)) return showMsg(ddOut, '날짜를 다시 골라 주세요.', 'error');
  const n = diffDays(today(), target);
  const label = n === 0 ? 'D-Day' : n > 0 ? `D-${n.toLocaleString('ko-KR')}` : `D+${(-n).toLocaleString('ko-KR')}`;
  const abs = Math.abs(n);
  const rows = [[fmtDate(target), label, true]];
  if (abs >= 7) rows.push([n > 0 ? '남은 기간' : '지난 기간', `${Math.floor(abs / 7)}주 ${abs % 7}일`]);
  showRows(ddOut, rows);
}

/* 날짜 더하기 */
const adStart = $('#add-start');
const adDays = $('#add-days');
const adFirst = $('#add-first');
const adOut = $('#add-result');

function calcAdd() {
  const start = readDate(adStart);
  const days = readNum(adDays);
  if (start === null || days === null) return showMsg(adOut, '시작 날짜와 날 수를 넣으면 그날이 언제인지 알려 드려요.');
  if (Number.isNaN(start)) return showMsg(adOut, '시작 날짜를 다시 골라 주세요.', 'error');
  if (Number.isNaN(days) || days < 0 || !Number.isInteger(days)) return showMsg(adOut, '날 수는 0 이상 정수로 넣어 주세요.', 'error');
  if (adFirst.checked && days === 0) return showMsg(adOut, '시작일을 1일로 셀 때는 1일 이상 넣어 주세요.', 'error');
  const result = addDays(start, adFirst.checked ? days - 1 : days);
  const left = diffDays(today(), result);
  const rows = [[`${days.toLocaleString('ko-KR')}일째 되는 날`, fmtDate(result), true]];
  rows.push(['오늘부터', left === 0 ? '바로 오늘이에요' : left > 0 ? `${left.toLocaleString('ko-KR')}일 남았어요` : `${(-left).toLocaleString('ko-KR')}일 지났어요`]);
  showRows(adOut, rows);
}

/* 만 나이 */
const agBirth = $('#age-birth');
const agBase = $('#age-base');
const agOut = $('#age-result');

function calcAge() {
  const birth = readDate(agBirth);
  const base = readDate(agBase);
  if (birth === null || base === null) return showMsg(agOut, '생년월일을 고르면 만 나이를 알려 드려요.');
  if (Number.isNaN(birth) || Number.isNaN(base)) return showMsg(agOut, '날짜를 다시 골라 주세요.', 'error');
  if (toUTC(birth) > toUTC(base)) return showMsg(agOut, '생년월일이 기준 날짜보다 늦어요. 날짜를 확인해 주세요.', 'error');

  // 기준일이 올해 생일 전이면 한 살 빼기
  const beforeBirthday = base.m < birth.m || (base.m === birth.m && base.d < birth.d);
  const age = base.y - birth.y - (beforeBirthday ? 1 : 0);

  // 다음 생일 (2월 29일생은 평년에 3월 1일)
  let next = fromUTC(Date.UTC(base.y, birth.m - 1, birth.d));
  if (toUTC(next) < toUTC(base)) next = fromUTC(Date.UTC(base.y + 1, birth.m - 1, birth.d));
  const toNext = diffDays(base, next);

  showRows(agOut, [
    ['만 나이', `${age}세`, true],
    ['연 나이 (병역·청소년 기준)', `${base.y - birth.y}세`],
    ['예전 세는 나이', `${base.y - birth.y + 1}살`],
    ['다음 생일', toNext === 0 ? '오늘이 생일이에요' : `${toNext.toLocaleString('ko-KR')}일 남았어요`],
  ]);
}

/* 이벤트 연결 */
const forms = {
  'form-discount': calcDiscount,
  'form-percent': calcPercent,
  'form-dday': calcDday,
  'form-add': calcAdd,
  'form-age': calcAge,
};

Object.entries(forms).forEach(([id, calc]) => {
  const form = document.getElementById(id);
  form.addEventListener('input', calc);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(calc)); // 지운 뒤 상태 갱신
});

const areaForm = $('#form-area');
aPy.addEventListener('input', () => calcArea('pyeong'));
aM2.addEventListener('input', () => calcArea('m2'));
areaForm.addEventListener('submit', (e) => e.preventDefault());
areaForm.addEventListener('reset', () => setTimeout(() => showMsg(aOut, '평이나 ㎡ 중 한 곳에 넣어 주세요.')));

// 빠른 입력 버튼: 값 넣고 input 이벤트로 계산
document.querySelectorAll('.chips__btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    input.value = btn.dataset.value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

// 오늘 날짜를 기본값으로 (지우기 해도 오늘로 돌아감)
const todayValue = toValue(today());
[adStart, agBase].forEach((input) => {
  input.defaultValue = todayValue;
  input.value = todayValue;
});

// 첫 화면 안내 문구
calcDiscount();
calcPercent();
showMsg(aOut, '평이나 ㎡ 중 한 곳에 넣어 주세요.');
calcDday();
calcAdd();
calcAge();

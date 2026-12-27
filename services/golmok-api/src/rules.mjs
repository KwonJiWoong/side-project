/* 입력 검사 · 날짜 계산 (한국 시간 기준) */
export const MAX_UPCOMING = 40;      // 가게 하나에 남겨 둘 수 있는 일정 수
export const MAX_AHEAD_DAYS = 180;   // 얼마나 먼 날까지 등록할 수 있나
export const MAX_SPAN_DAYS = 31;     // 한 번에 쉬는 최대 일수
export const MAX_MESSAGE = 60;
export const MIN_PRICE = 100;
export const MAX_PRICE = 1000000;
export const MAX_CHANGES = 60;      // 한 번에 바꿀 수 있는 가격 수
export const MAX_PRICES = 200;      // 가게 하나에 남겨 둘 수 있는 바꾼 가격 수

export const validShop = (id) => typeof id === 'string' && /^[a-z0-9-]{3,40}$/.test(id);
export const validPin = (pin) => typeof pin === 'string' && /^\d{6}$/.test(pin);

/* 한국 시간 기준 오늘 (YYYY-MM-DD) */
export function todayKST(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function parseDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
  return t;
}
export const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);
export function addDays(s, n) {
  return new Date(parseDate(s) + n * 86400000).toISOString().slice(0, 10);
}

/* 휴무 한 건 검사 → { closure } 또는 { error } */
export function validClosure(input, now = new Date()) {
  if (!input || typeof input !== 'object') return { error: '보낸 내용을 읽을 수 없어요.' };
  const today = todayKST(now);
  const from = input.from;
  if (!parseDate(from)) return { error: '날짜를 골라 주세요.' };
  if (from < today) return { error: '지난 날짜는 등록할 수 없어요.' };
  if (daysBetween(today, from) > MAX_AHEAD_DAYS) return { error: '6개월 안의 날짜만 등록할 수 있어요.' };

  let to = input.to || from;
  if (!parseDate(to)) return { error: '마지막 날짜가 올바르지 않아요.' };
  if (to < from) return { error: '마지막 날짜가 시작 날짜보다 빨라요.' };
  if (daysBetween(from, to) + 1 > MAX_SPAN_DAYS) return { error: '한 번에 31일까지 등록할 수 있어요.' };

  const type = input.type;
  if (type !== 'closed' && type !== 'early') return { error: '쉬는 날인지, 일찍 닫는지 골라 주세요.' };
  let until;
  if (type === 'early') {
    if (typeof input.until !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.until)) return { error: '닫는 시각을 골라 주세요.' };
    until = input.until;
    if (to !== from) return { error: '일찍 닫는 날은 하루씩 등록해 주세요.' };
  }

  let message = typeof input.message === 'string' ? input.message : '';
  message = message.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (message.length > MAX_MESSAGE) return { error: `안내 문구는 ${MAX_MESSAGE}자까지 쓸 수 있어요.` };

  const closure = { from, type };
  if (to !== from) closure.to = to;
  if (until) closure.until = until;
  if (message) closure.message = message;
  return { closure };
}

/* 가격 바꾸기 검사 → { changes } 또는 { error }
   key: 메뉴 이름 (크기가 있으면 "이름|소"), price: 새 가격, base: 가게 페이지 파일(shop.json)에 적힌 가격 */
export function validPrices(input) {
  const list = input && input.changes;
  if (!Array.isArray(list) || !list.length) return { error: '바꾼 가격이 없어요.' };
  if (list.length > MAX_CHANGES) return { error: `한 번에 ${MAX_CHANGES}개까지 바꿀 수 있어요.` };
  const okPrice = (n) => Number.isInteger(n) && n >= MIN_PRICE && n <= MAX_PRICE;
  const seen = new Set();
  const changes = [];
  for (const c of list) {
    if (!c || typeof c.key !== 'string' || !c.key.trim() || c.key.length > 60 || /[\u0000-\u001f\u007f<>]/.test(c.key) || seen.has(c.key)) return { error: '메뉴를 찾을 수 없어요. 화면을 새로 열어 주세요.' };
    if (!okPrice(c.price)) return { error: '가격은 100원부터 100만 원까지 넣을 수 있어요.' };
    if (c.price % 10) return { error: '가격은 10원 단위로 넣어 주세요.' };
    if (!Number.isInteger(c.base) || c.base < 0 || c.base > MAX_PRICE) return { error: '메뉴를 찾을 수 없어요. 화면을 새로 열어 주세요.' };
    seen.add(c.key);
    changes.push({ key: c.key, price: c.price, base: c.base });
  }
  return { changes };
}

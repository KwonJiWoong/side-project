/* 입력 검사 · 날짜 계산 (한국 시간 기준) */
export const MAX_UPCOMING = 40;      // 가게 하나에 남겨 둘 수 있는 일정 수
export const MAX_AHEAD_DAYS = 180;   // 얼마나 먼 날까지 등록할 수 있나
export const MAX_SPAN_DAYS = 31;     // 한 번에 쉬는 최대 일수
export const MAX_MESSAGE = 60;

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

/* 골목페이지 휴무 · 가격 API
   GET    /shops/{shop}/closures          누구나: 오늘 이후 휴무 목록 (가게 페이지가 읽음)
   POST   /shops/{shop}/login             { pin } → { token, name }
   POST   /shops/{shop}/closures          (토큰) 휴무 등록
   DELETE /shops/{shop}/closures/{id}     (토큰) 휴무 지우기
   GET    /shops/{shop}/prices            누구나: 사장님이 바꾼 가격 (가게 페이지가 읽음)
   POST   /shops/{shop}/prices            (토큰) 가격 바꾸기 { changes } 또는 방금 바꾼 것 되돌리기 { undo: true } */
import { randomBytes } from 'node:crypto';
import { validShop, validPin, validClosure, validPrices, todayKST, addDays, MAX_UPCOMING, MAX_PRICES } from './rules.mjs';
import { checkPin, makeToken, readToken, MAX_FAILS, LOCK_MINUTES } from './auth.mjs';
import * as db from './db.mjs';

const MAX_BODY = 16 * 1024;

const reply = (status, body, cache = 'no-store') => ({
  statusCode: status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  body: JSON.stringify(body || {})
});
const fail = (status, message) => reply(status, { ok: false, message });

function readBody(event) {
  let raw = event.body || '';
  if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
  if (!raw || raw.length > MAX_BODY) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}

/* 밖에 보여 줄 모양 (내부 키 빼기) */
const publicOf = (c) => {
  const out = { id: c.id, from: c.from, type: c.type };
  if (c.to) out.to = c.to;
  if (c.until) out.until = c.until;
  if (c.message) out.message = c.message;
  return out;
};

/* 아직 안 끝난 휴무만, 날짜 순 */
async function upcoming(shop, now) {
  const today = todayKST(now);
  return (await db.listClosures(shop))
    .filter((c) => (c.to || c.from) >= today)
    .sort((a, b) => a.from.localeCompare(b.from));
}

async function authShop(event, shop) {
  const header = (event.headers && (event.headers.authorization || event.headers.Authorization)) || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const data = readToken(token, process.env.TOKEN_SECRET);
  if (!data || data.s !== shop) return null;
  const meta = await db.getShop(shop);
  if (!meta || (meta.tokenVersion || 1) !== data.v) return null;
  return meta;
}

/* 가격: base(파일에 적힌 가격)를 같이 둔다.
   나중에 파일의 가격을 새로 고쳐 올리면 base와 달라져서, 예전에 바꾼 가격은 저절로 쓰이지 않는다 */
const pricesOf = (p) => ({ ok: true, prices: p.items || {}, last: p.last || [] });
function applyPrices(old, changes) {
  const items = { ...(old.items || {}) };
  const last = changes.map((c) => ({ key: c.key, before: items[c.key] || null, after: { price: c.price, base: c.base } }));
  changes.forEach((c) => { if (c.price === c.base) delete items[c.key]; else items[c.key] = { price: c.price, base: c.base }; });
  return { items, last };
}
function undoPrices(old) {
  const items = { ...(old.items || {}) };
  old.last.forEach((c) => { if (c.before) items[c.key] = c.before; else delete items[c.key]; });
  return { items, last: [] };
}

/* Lambda는 (event, context, callback)으로 부르므로 시각은 따로 받는다 */
export const handler = (event) => route(event, new Date());

export async function route(event, now = new Date()) {
  const route = event.routeKey || '';
  const shop = event.pathParameters && event.pathParameters.shop;
  if (!validShop(shop)) return fail(404, '가게를 찾을 수 없어요.');

  try {
    if (route === 'GET /shops/{shop}/closures') {
      const list = await upcoming(shop, now);
      return reply(200, { ok: true, closures: list.map(publicOf) }, 'public, max-age=30');
    }

    if (route === 'POST /shops/{shop}/login') {
      const body = readBody(event);
      if (!body || !validPin(body.pin)) return fail(400, '비밀번호 6자리를 넣어 주세요.');
      const meta = await db.getShop(shop);
      if (!meta) return fail(401, '가게 코드나 비밀번호가 맞지 않아요.');
      const nowSec = Math.floor(now.getTime() / 1000);
      if (meta.lockUntil && meta.lockUntil > nowSec) {
        const min = Math.ceil((meta.lockUntil - nowSec) / 60);
        return fail(429, `여러 번 틀려서 잠시 잠겼어요. ${min}분 뒤에 다시 해 주세요.`);
      }
      if (!checkPinSafe(body.pin, meta)) {
        const fails = (meta.fails || 0) + 1;
        const lock = fails >= MAX_FAILS ? nowSec + LOCK_MINUTES * 60 : 0;
        await db.setLoginState(shop, lock ? 0 : fails, lock);
        return fail(401, lock ? `여러 번 틀려서 ${LOCK_MINUTES}분 동안 잠겼어요.` : `가게 코드나 비밀번호가 맞지 않아요. (${fails}/${MAX_FAILS})`);
      }
      if (meta.fails || meta.lockUntil) await db.setLoginState(shop, 0, 0);
      const token = makeToken(shop, meta.tokenVersion || 1, process.env.TOKEN_SECRET, now.getTime());
      return reply(200, { ok: true, token, name: meta.name });
    }

    if (route === 'POST /shops/{shop}/closures') {
      const meta = await authShop(event, shop);
      if (!meta) return fail(401, '다시 들어와 주세요.');
      const checked = validClosure(readBody(event), now);
      if (checked.error) return fail(400, checked.error);
      const list = await upcoming(shop, now);
      if (list.length >= MAX_UPCOMING) return fail(400, `일정은 ${MAX_UPCOMING}개까지 둘 수 있어요. 지난 일정을 지워 주세요.`);
      const c = checked.closure;
      const lastDay = c.to || c.from;
      const item = {
        ...c,
        id: randomBytes(6).toString('base64url'),
        createdAt: now.toISOString(),
        expireAt: Math.floor(Date.parse(addDays(lastDay, 2) + 'T00:00:00+09:00') / 1000)
      };
      await db.putClosure(shop, item);
      return reply(200, { ok: true, closure: publicOf(item) });
    }

    if (route === 'DELETE /shops/{shop}/closures/{id}') {
      const meta = await authShop(event, shop);
      if (!meta) return fail(401, '다시 들어와 주세요.');
      const id = event.pathParameters.id;
      if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{4,20}$/.test(id)) return fail(400, '지울 일정을 찾을 수 없어요.');
      const target = (await db.listClosures(shop)).find((c) => c.id === id);
      if (!target) return fail(404, '이미 지워진 일정이에요.');
      await db.deleteClosure(shop, target.sk);
      return reply(200, { ok: true });
    }

    if (route === 'GET /shops/{shop}/prices') {
      return reply(200, pricesOf(await db.getPrices(shop)), 'public, max-age=30');
    }

    if (route === 'POST /shops/{shop}/prices') {
      const meta = await authShop(event, shop);
      if (!meta) return fail(401, '다시 들어와 주세요.');
      const body = readBody(event);
      const undo = Boolean(body && body.undo === true);
      const checked = undo ? {} : validPrices(body);
      if (checked.error) return fail(400, checked.error);
      const old = await db.getPrices(shop);
      if (undo && !(old.last || []).length) return fail(400, '되돌릴 가격이 없어요.');
      const next = undo ? undoPrices(old) : applyPrices(old, checked.changes);
      if (Object.keys(next.items).length > MAX_PRICES) return fail(400, '바꾼 가격이 너무 많아요. 골목페이지에 알려 주세요.');
      next.updatedAt = now.toISOString();
      if (!await db.putPrices(shop, next, old.rev || 0)) return fail(409, '다른 휴대폰에서 먼저 바꿨어요. 화면을 새로 열어 주세요.');
      return reply(200, pricesOf(next));
    }

    return fail(404, '없는 주소예요.');
  } catch (err) {
    console.error(JSON.stringify({ route, error: err.name }));
    return fail(500, '잠시 문제가 생겼어요. 조금 뒤에 다시 해 주세요.');
  }
}

function checkPinSafe(pin, meta) {
  try { return checkPin(pin, meta.pinSalt, meta.pinHash); } catch (e) { return false; }
}

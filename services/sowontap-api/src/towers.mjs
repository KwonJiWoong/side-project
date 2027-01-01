// 탑 저장 · 둘러보기 · 다시 보기 · 내 탑 지우기
//   POST   /towers          { anon, day, kinds, stones, replay? } → { id, cm }
//   GET    /towers          → { towers: [{ id, day, kinds, stones, hasReplay }] }   (30초 캐시)
//   GET    /replay?day=&id= → { shapes, frames }
//   GET    /stats?day=      → { now: 지금 접속한 사람 수, today: 그날 남겨진 탑 수, best: 그날 가장 높은 탑(cm) }   (30초 캐시)
//   DELETE /towers          { anon } → { deleted }
import { cleanTower, makeStore, isAnon, isDay } from './lib.mjs';

const json = (statusCode, body, extra = {}) => ({ statusCode, headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(body) });

export function makeHandler(db, now = () => Date.now()) {
  const store = makeStore(db);
  return async (event) => {
    const method = event.requestContext?.http?.method, path = event.rawPath || '';
    let body = null;
    if (event.body) {
      const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
      if (raw.length > 200000) return json(413, { error: 'too big' });
      try { body = JSON.parse(raw); } catch { return json(400, { error: 'json' }); }
    }
    if (method === 'POST' && path === '/towers') {
      const t = cleanTower(body, now());
      if (t.error) return json(400, { error: t.error });
      return json(200, await store.putTower(t, now()));      // { id, cm }
    }
    if (method === 'GET' && path === '/towers') {
      return json(200, { towers: await store.recentTowers(now(), 24) }, { 'cache-control': 'public, max-age=30' });
    }
    if (method === 'GET' && path === '/stats') {
      const day = (event.queryStringParameters || {}).day;
      if (!isDay(day)) return json(400, { error: 'query' });
      return json(200, await store.stats(day), { 'cache-control': 'public, max-age=30' });
    }
    if (method === 'GET' && path === '/replay') {
      const q = event.queryStringParameters || {};
      if (!isDay(q.day) || !/^[0-9a-f]{16}$/.test(q.id || '')) return json(400, { error: 'query' });
      const r = await store.replay(q.day, q.id);
      return r ? json(200, r, { 'cache-control': 'public, max-age=300' }) : json(404, { error: 'none' });
    }
    if (method === 'DELETE' && path === '/towers') {
      if (!body || !isAnon(body.anon)) return json(400, { error: 'anon' });
      return json(200, { deleted: await store.deleteMine(body.anon, now()) });
    }
    return json(404, { error: 'not found' });
  };
}

let real;
export const handler = async (event) => {
  real ??= makeHandler((await import('./db.mjs')).db);
  return real(event);
};

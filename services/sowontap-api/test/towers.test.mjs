import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHandler } from '../src/towers.mjs';
import { pubId } from '../src/lib.mjs';

function fakeDb() {
  const m = new Map();
  return { m, put: async (it) => void m.set(it.pk + '|' + it.sk, it), get: async (pk, sk) => m.get(pk + '|' + sk) ?? null, del: async (pk, sk) => void m.delete(pk + '|' + sk),
    query: async (pk) => [...m.values()].filter((x) => x.pk === pk), count: async (pk) => [...m.values()].filter((x) => x.pk === pk).length, cms: async (pk) => [...m.values()].filter((x) => x.pk === pk).map((x) => x.cm || 0) };
}
const NOW = Date.parse('2027-01-01T03:00:00Z');
const anon = '0123456789abcdef0123456789abcdef';
const stone = (y) => ({ pts: Array.from({ length: 78 }, (_, i) => (i % 7) / 10 - 0.3), color: '#8b938f', t: [0, y, 0, 0, 0, 0, 1] });
const call = (h, method, path, body, q) => h({ requestContext: { http: { method } }, rawPath: path, body: body && JSON.stringify(body), queryStringParameters: q }).then((r) => ({ ...r, json: JSON.parse(r.body) }));
const tower = (over = {}) => ({ anon, day: '2027-01-01', kinds: ['health', 'nope', 'pass'], stones: [stone(0.1), stone(0.3), stone(0.5)], ...over });

test('탑을 올리고, 목록에서 보고, 지운다', async () => {
  const db = fakeDb(), h = makeHandler(db, () => NOW);
  const frames = [[0, 0, 0, 0.1, 0, 0, 0, 0, 1, 1, 1, 0.1, 0, 0, 0, 0, 1], [5, 1, 0, 0.3, 0, 0, 0, 0, 1]];
  const up = await call(h, 'POST', '/towers', tower({ replay: { shapes: [stone(0), stone(0)], frames } }));
  assert.equal(up.statusCode, 200); assert.equal(up.json.id, pubId(anon, '2027-01-01'));
  const list = await call(h, 'GET', '/towers');
  assert.equal(list.json.towers.length, 1);
  assert.deepEqual(list.json.towers[0].kinds, ['health', 'pass']);
  assert.equal(list.json.towers[0].hasReplay, true);
  assert.ok(!JSON.stringify(list.json).includes(anon), '익명 번호는 내보내지 않는다');
  const rp = await call(h, 'GET', '/replay', null, { day: '2027-01-01', id: up.json.id });
  assert.equal(rp.json.frames.length, 2);
  await call(h, 'POST', '/towers', tower());                       // 같은 날 다시 올리면 바뀐다 (다시 보기는 사라짐)
  assert.equal((await call(h, 'GET', '/towers')).json.towers.length, 1);
  assert.equal((await call(h, 'GET', '/replay', null, { day: '2027-01-01', id: up.json.id })).statusCode, 404);
  const del = await call(h, 'DELETE', '/towers', { anon });
  assert.equal(del.json.deleted, 1); assert.equal(db.m.size, 0);
});
test('틀린 입력은 받지 않는다', async () => {
  const h = makeHandler(fakeDb(), () => NOW);
  for (const bad of [tower({ anon: 'x' }), tower({ day: '2026-11-01' }), tower({ stones: [stone(0.1)] }), tower({ stones: [stone(0.1), stone(0.2), { ...stone(0.3), t: [99, 0, 0, 0, 0, 0, 1] }] }), tower({ stones: Array(9).fill(stone(0.2)) })])
    assert.equal((await call(h, 'POST', '/towers', bad)).statusCode, 400);
  const weird = await call(h, 'POST', '/towers', tower({ replay: { shapes: [stone(0)], frames: [[0, 5, 0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 0, 1]] } }));
  assert.equal(weird.statusCode, 200);                               // 다시 보기만 틀리면 탑은 받고 다시 보기는 버린다
  assert.equal((await call(h, 'GET', '/towers')).json.towers[0].hasReplay, false);
});
test('저장 기한은 30일', async () => {
  const db = fakeDb(), h = makeHandler(db, () => NOW);
  await call(h, 'POST', '/towers', tower());
  assert.equal([...db.m.values()][0].expireAt, Math.floor(NOW / 1000) + 30 * 86400);
});
test('지금 사람 수와 오늘 탑 수', async () => {
  const db = fakeDb(), h = makeHandler(db, () => NOW);
  await db.put({ pk: 'CONN', sk: 'a', room: 'r' }); await db.put({ pk: 'CONN', sk: 'b', room: 'r' });
  await call(h, 'POST', '/towers', tower());
  const up = await call(h, 'POST', '/towers', tower({ anon: 'a'.repeat(32), stones: [stone(0.1), stone(0.3), stone(1.0)] }));
  assert.equal(up.json.cm, 39);                                       // 가장 높은 돌: 자리 1.0 + 위로 0.3 = 1.3 → 39cm
  assert.deepEqual((await call(h, 'GET', '/stats', null, { day: '2027-01-01' })).json, { now: 2, today: 2, best: 39 });
  assert.equal((await call(h, 'GET', '/stats', null, {})).statusCode, 400);
});

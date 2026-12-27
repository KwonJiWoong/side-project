import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mockClient } from 'aws-sdk-client-mock';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { route } from '../api.mjs';
import { hashPin, makeToken } from '../auth.mjs';
import { validPrices } from '../rules.mjs';

const NOW = new Date('2026-12-28T03:00:00Z');
const ddb = mockClient(DynamoDBDocumentClient);
const { salt, hash } = hashPin('123456');
let saved;
let conflict;

beforeEach(() => {
  ddb.reset();
  saved = undefined;
  conflict = false;
  ddb.on(GetCommand).callsFake((i) => (i.Key.sk === 'META' ? { Item: { name: '가게', pinSalt: salt, pinHash: hash, tokenVersion: 1 } } : { Item: saved }));
  ddb.on(PutCommand).callsFake((i) => {
    if (conflict || (saved && saved.rev !== i.ExpressionAttributeValues[':r'])) { const e = new Error('x'); e.name = 'ConditionalCheckFailedException'; throw e; }
    saved = i.Item;
    return {};
  });
});
const token = makeToken('test-shop', 1, process.env.TOKEN_SECRET, NOW.getTime());
const call = async (method, body, t = token, shop = 'test-shop') => {
  const r = await route({ routeKey: `${method} /shops/{shop}/prices`, pathParameters: { shop }, headers: t ? { authorization: `Bearer ${t}` } : {}, body: body && JSON.stringify(body) }, NOW);
  return { status: r.statusCode, ...JSON.parse(r.body) };
};
const A = { key: '코다리조림|소', price: 33000, base: 32000 };

test('바꾸기 → 누구나 읽기 → 되돌리기', async () => {
  assert.equal((await call('POST', { changes: [A] })).status, 200);
  const got = await call('GET', null, '');
  assert.deepEqual(got.prices, { '코다리조림|소': { price: 33000, base: 32000 } });
  assert.equal(got.pk, undefined);
  const undone = await call('POST', { undo: true });
  assert.deepEqual(undone.prices, {});
  assert.equal((await call('POST', { undo: true })).status, 400, '두 번은 못 되돌림');
});

test('두 번 바꾼 뒤 되돌리면 바로 전 가격으로', async () => {
  await call('POST', { changes: [A] });
  await call('POST', { changes: [{ ...A, price: 34000 }] });
  assert.equal((await call('POST', { undo: true })).prices[A.key].price, 33000);
});

test('원래 가격으로 바꾸면 바꾼 기록을 지움', async () => {
  await call('POST', { changes: [A] });
  assert.deepEqual((await call('POST', { changes: [{ ...A, price: 32000 }] })).prices, {});
});

test('토큰이 없거나 다른 가게 토큰이면 못 바꿈', async () => {
  assert.equal((await call('POST', { changes: [A] }, '')).status, 401);
  assert.equal((await call('POST', { changes: [A] }, token, 'other-shop')).status, 401);
  assert.equal(saved, undefined);
});

test('다른 휴대폰이 먼저 바꿨으면 알려 줌', async () => {
  conflict = true;
  assert.equal((await call('POST', { changes: [A] })).status, 409);
});

test('잘못된 가격은 막기', () => {
  for (const price of [0, 99, -1000, 1000001, 3200.5, '3200', null, NaN, 3205]) assert.ok(validPrices({ changes: [{ ...A, price }] }).error, String(price));
  for (const key of ['', ' ', '<b>', 'x'.repeat(61), 3]) assert.ok(validPrices({ changes: [{ ...A, key }] }).error, String(key));
  assert.ok(validPrices({ changes: [A, A] }).error, '같은 메뉴 두 번');
  assert.ok(validPrices({ changes: [] }).error);
  assert.ok(validPrices(null).error);
  assert.ok(validPrices({ changes: [A] }).changes);
});

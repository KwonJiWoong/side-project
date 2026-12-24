import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mockClient } from 'aws-sdk-client-mock';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { route } from '../api.mjs';
import { hashPin } from '../auth.mjs';

const NOW = new Date('2026-12-18T03:00:00Z');
const ddb = mockClient(DynamoDBDocumentClient);
const { salt, hash } = hashPin('123456');
let meta;
let closures;

beforeEach(() => {
  ddb.reset();
  meta = { pk: 'SHOP#demo-cafe', sk: 'META', name: '모래시계 커피', pinSalt: salt, pinHash: hash, fails: 0, lockUntil: 0, tokenVersion: 1 };
  closures = [];
  ddb.on(GetCommand).callsFake(() => ({ Item: meta }));
  ddb.on(UpdateCommand).callsFake((input) => {
    meta.fails = input.ExpressionAttributeValues[':f'];
    meta.lockUntil = input.ExpressionAttributeValues[':l'];
    return {};
  });
  ddb.on(QueryCommand).callsFake(() => ({ Items: closures }));
  ddb.on(PutCommand).callsFake((input) => { closures.push(input.Item); return {}; });
  ddb.on(DeleteCommand).callsFake((input) => { closures = closures.filter((c) => c.sk !== input.Key.sk); return {}; });
});

const ev = (routeKey, { shop = 'demo-cafe', id, body, token } = {}) => ({
  routeKey,
  pathParameters: { shop, ...(id ? { id } : {}) },
  headers: token ? { authorization: 'Bearer ' + token } : {},
  body: body ? JSON.stringify(body) : undefined
});
const call = async (...a) => { const r = await route(ev(...a), NOW); return { status: r.statusCode, ...JSON.parse(r.body) }; };

async function login() {
  const r = await call('POST /shops/{shop}/login', { body: { pin: '123456' } });
  assert.equal(r.status, 200);
  return r.token;
}

test('로그인 → 등록 → 목록 → 지우기', async () => {
  const token = await login();
  const add = await call('POST /shops/{shop}/closures', { token, body: { from: '2026-12-24', type: 'early', until: '18:00', message: '크리스마스 이브예요.' } });
  assert.equal(add.status, 200);
  assert.ok(add.closure.id);

  const list = await call('GET /shops/{shop}/closures');
  assert.equal(list.closures.length, 1);
  assert.equal(list.closures[0].until, '18:00');
  assert.equal(list.closures[0].pk, undefined, '내부 키는 안 보임');

  const del = await call('DELETE /shops/{shop}/closures/{id}', { token, id: add.closure.id });
  assert.equal(del.status, 200);
  assert.equal((await call('GET /shops/{shop}/closures')).closures.length, 0);
});

test('토큰 없이는 등록할 수 없음', async () => {
  const r = await call('POST /shops/{shop}/closures', { body: { from: '2026-12-24', type: 'closed' } });
  assert.equal(r.status, 401);
});

test('다른 가게 토큰으로는 안 됨', async () => {
  const token = await login();
  meta.pk = 'SHOP#other-shop';
  const r = await call('POST /shops/{shop}/closures', { shop: 'other-shop', token, body: { from: '2026-12-24', type: 'closed' } });
  assert.equal(r.status, 401);
});

test('비밀번호를 바꾸면 예전 토큰은 거절', async () => {
  const token = await login();
  meta.tokenVersion = 2;
  const r = await call('POST /shops/{shop}/closures', { token, body: { from: '2026-12-24', type: 'closed' } });
  assert.equal(r.status, 401);
});

test('5번 틀리면 15분 잠금', async () => {
  for (let i = 0; i < 5; i += 1) {
    const r = await call('POST /shops/{shop}/login', { body: { pin: '000000' } });
    assert.equal(r.status, 401);
  }
  assert.ok(meta.lockUntil > 0);
  const locked = await call('POST /shops/{shop}/login', { body: { pin: '123456' } });
  assert.equal(locked.status, 429);
});

test('지난 휴무는 목록에서 빠짐', async () => {
  closures.push({ pk: 'SHOP#demo-cafe', sk: 'C#2026-12-10#old', id: 'old', from: '2026-12-10', type: 'closed' });
  closures.push({ pk: 'SHOP#demo-cafe', sk: 'C#2026-12-16#long', id: 'long', from: '2026-12-16', to: '2026-12-20', type: 'closed' });
  const list = await call('GET /shops/{shop}/closures');
  assert.deepEqual(list.closures.map((c) => c.id), ['long']);
});

test('잘못된 가게 코드', async () => {
  const r = await call('GET /shops/{shop}/closures', { shop: '../x' });
  assert.equal(r.status, 404);
});

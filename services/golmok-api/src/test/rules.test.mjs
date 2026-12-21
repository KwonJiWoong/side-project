import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validClosure, todayKST, validShop, validPin } from '../rules.mjs';
import { hashPin, checkPin, makeToken, readToken } from '../auth.mjs';

const NOW = new Date('2026-12-18T03:00:00Z'); // 한국 12월 18일 낮 12시

test('한국 시간 기준 오늘', () => {
  assert.equal(todayKST(new Date('2026-12-18T16:00:00Z')), '2026-12-19'); // 한국은 이미 19일 새벽
});

test('쉬는 날 하루 · 여러 날', () => {
  assert.deepEqual(validClosure({ from: '2026-12-24', type: 'closed' }, NOW).closure, { from: '2026-12-24', type: 'closed' });
  const r = validClosure({ from: '2027-01-01', to: '2027-01-02', type: 'closed', message: ' 새해  연휴예요 ' }, NOW);
  assert.deepEqual(r.closure, { from: '2027-01-01', to: '2027-01-02', type: 'closed', message: '새해 연휴예요' });
});

test('일찍 닫는 날은 시각이 필요하고 하루만', () => {
  assert.ok(validClosure({ from: '2026-12-24', type: 'early' }, NOW).error);
  assert.ok(validClosure({ from: '2026-12-24', to: '2026-12-25', type: 'early', until: '15:00' }, NOW).error);
  assert.equal(validClosure({ from: '2026-12-24', type: 'early', until: '15:00' }, NOW).closure.until, '15:00');
});

test('막아야 하는 입력', () => {
  assert.ok(validClosure({ from: '2026-12-17', type: 'closed' }, NOW).error, '지난 날짜');
  assert.ok(validClosure({ from: '2026-02-30', type: 'closed' }, NOW).error, '없는 날짜');
  assert.ok(validClosure({ from: '2027-12-01', type: 'closed' }, NOW).error, '너무 먼 날짜');
  assert.ok(validClosure({ from: '2026-12-24', to: '2026-12-20', type: 'closed' }, NOW).error, '거꾸로');
  assert.ok(validClosure({ from: '2026-12-24', type: 'open' }, NOW).error, '종류');
  assert.ok(validClosure({ from: '2026-12-24', type: 'closed', message: '가'.repeat(61) }, NOW).error, '긴 문구');
  assert.equal(validClosure({ from: '2026-12-24', type: 'closed', message: '<b>쉬어요</b>' }, NOW).closure.message, 'b 쉬어요 /b');
});

test('가게 코드 · 비밀번호 모양', () => {
  assert.ok(validShop('demo-cafe'));
  assert.ok(!validShop('Demo Cafe'));
  assert.ok(validPin('123456'));
  assert.ok(!validPin('12345'));
});

test('PIN 해시 · 토큰', () => {
  const { salt, hash } = hashPin('123456');
  assert.ok(checkPin('123456', salt, hash));
  assert.ok(!checkPin('654321', salt, hash));
  const t = makeToken('demo-cafe', 2, 'secret', NOW.getTime());
  assert.equal(readToken(t, 'secret', NOW.getTime()).s, 'demo-cafe');
  assert.equal(readToken(t, 'other', NOW.getTime()), null, '서명이 다르면 거절');
  assert.equal(readToken(t, 'secret', NOW.getTime() + 31 * 86400000), null, '30일 지나면 만료');
});

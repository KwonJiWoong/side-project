/* 가게 등록 · 비밀번호 바꾸기 (내 PC에서 실행, AWS 로그인 필요)
   node add-shop.mjs --table <테이블 이름> --shop demo-cafe --name "모래시계 커피" --pin 123456
   같은 가게 코드로 다시 실행하면 비밀번호가 바뀌고, 이전에 로그인한 휴대폰은 다시 들어와야 해요. */
import { parseArgs } from 'node:util';
import { validShop, validPin } from './rules.mjs';
import { hashPin } from './auth.mjs';

const { values } = parseArgs({ options: { table: { type: 'string' }, shop: { type: 'string' }, name: { type: 'string' }, pin: { type: 'string' } } });
if (!values.table || !validShop(values.shop) || !values.name || !validPin(values.pin)) {
  console.error('사용법: node add-shop.mjs --table <테이블> --shop <영문 소문자·숫자·- 3~40자> --name "<가게 이름>" --pin <숫자 6자리>');
  process.exit(1);
}
process.env.TABLE_NAME = values.table;
const db = await import('./db.mjs');
const old = await db.getShop(values.shop);
const { salt, hash } = hashPin(values.pin);
await db.putShop(values.shop, {
  name: values.name,
  pinSalt: salt,
  pinHash: hash,
  fails: 0,
  lockUntil: 0,
  tokenVersion: old ? (old.tokenVersion || 1) + 1 : 1,
  createdAt: old ? old.createdAt : new Date().toISOString()
});
console.log(old ? `"${values.name}" 비밀번호를 바꿨어요.` : `"${values.name}" 가게를 등록했어요.`);

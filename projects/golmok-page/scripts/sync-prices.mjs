#!/usr/bin/env node
/* 사장님이 관리 화면에서 바꾼 가격을 shop.json에 옮겨 적기 (검색에는 파일에 적힌 가격이 읽히기 때문)
   node scripts/sync-prices.mjs   → 바뀐 게 있으면 node scripts/build-shops.mjs 실행 → 머지 → 배포 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { API_BASE } from './shop-config.mjs';
import { priceKey } from './shop-template.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../shops');
const API = process.env.API_BASE || API_BASE;
let total = 0;
for (const folder of existsSync(ROOT) ? readdirSync(ROOT).sort() : []) {
  const file = join(ROOT, folder, 'shop.json');
  if (!existsSync(file)) continue;
  const shop = JSON.parse(readFileSync(file, 'utf8'));
  const res = await fetch(`${API}/shops/${shop.id}/prices`);
  if (!res.ok) { console.error(`✗ ${folder}: 서버 응답 ${res.status}`); process.exitCode = 1; continue; }
  const { prices } = await res.json();
  let n = 0;
  const apply = (target, key) => {
    const c = prices[key];
    if (!c || c.base !== target.price) return;
    console.log(`  ${key.replace('|', ' ')}: ${target.price} → ${c.price}`);
    target.price = c.price;
    n += 1;
  };
  shop.menu.categories.flatMap((c) => c.items).forEach((m) => (m.sizes ? m.sizes.forEach((z) => apply(z, priceKey(m, z))) : apply(m, priceKey(m))));
  if (n) writeFileSync(file, `${JSON.stringify(shop, null, 2)}\n`);
  console.log(`${n ? '✓' : '·'} ${folder}: ${n}개`);
  total += n;
}
if (total) console.log('이제 node scripts/build-shops.mjs 를 실행하세요.');

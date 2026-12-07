// 영어 사전(src/i18n/en.js)에 빠진 화면 문구 찾기: node scripts/check-i18n.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import EN from '../src/i18n/en.js';

const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk('src').filter((f) => /\.(jsx?|mjs)$/.test(f) && !f.includes('i18n'));
const keys = new Set();
const re = /\b(?:t|T|tr\(\s*\w+\s*,)\s*\(?\s*'((?:[^'\\]|\\.)*)'/g;
for (const f of files) {
  const s = readFileSync(f, 'utf-8');
  for (const m of s.matchAll(re)) keys.add(m[1].replace(/\\'/g, "'"));
  /* 메뉴 · 푸터 · 탭 목록의 label · desc */
  if (/menu\.js|footer\.js|nav\.js/.test(f)) for (const m of s.matchAll(/(?:label|desc): '([^']+)'/g)) keys.add(m[1]);
}
/* 초대장 분류 · 난이도 이름 */
const ev = JSON.parse(readFileSync('public/data/events.json', 'utf-8')).events;
ev.forEach((e) => { keys.add(e.category); keys.add(e.level); });
const missing = [...keys].filter((k) => /[가-힣]/.test(k) && !(k in EN));
console.log(missing.length ? `빠진 문구 ${missing.length}개:\n${missing.join('\n')}` : '빠진 문구 없음');
process.exitCode = missing.length ? 1 : 0;

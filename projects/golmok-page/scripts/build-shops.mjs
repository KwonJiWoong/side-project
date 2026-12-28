#!/usr/bin/env node
/* 가게 페이지 만들기: demo/*·shops/* 의 shop.json → index.html
   node scripts/build-shops.mjs                          모든 가게 다시 만들기
   node scripts/build-shops.mjs --new <가게코드> [navy|sign|paper]   새 가게 폴더 만들기 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderShop, priceKey, DAYS, toMin } from './shop-template.mjs';
import { THEMES } from './shop-config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/* shop.json 검사: 틀린 곳을 쉬운 말로 모아서 돌려준다 */
function check(shop, dir, folder, parent) {
  const bad = [];
  const need = (v, name) => { if (typeof v !== 'string' || !v.trim() || v.includes('여기에')) bad.push(`${name}: 내용을 채워 주세요`); };
  const url = (v, name) => { if (v && !/^https:\/\//.test(v)) bad.push(`${name}: https:// 로 시작하는 주소여야 해요`); };
  const file = (v, name) => { if (!v || !existsSync(join(dir, v))) bad.push(`${name}: 파일이 없어요 (${v || '비어 있음'})`); };
  const photo = (p, name) => { if (p) { file(p.src, name); need(p.alt, `${name}.alt (사진 설명)`); } };

  if (!/^[a-z0-9-]{3,40}$/.test(shop.id || '')) bad.push('id: 영어 소문자·숫자·- 로 3~40자');
  if (parent === 'shops' && shop.id !== folder) bad.push(`id: 폴더 이름(${folder})과 같아야 해요`);
  if (parent === 'shops' && shop.demo) bad.push('demo: 실제 가게에는 쓰지 않아요');
  need(shop.name, 'name');
  need(shop.phone, 'phone');
  if (!['cafe', 'restaurant'].includes(shop.type)) bad.push('type: cafe 또는 restaurant');
  if (!THEMES[shop.theme]) bad.push(`theme: ${Object.keys(THEMES).join(' 또는 ')}`);
  need(shop.hero?.desc, 'hero.desc');
  photo(shop.hero?.photo, 'hero.photo');
  if (shop.hero?.art) file(shop.hero.art, 'hero.art');
  need(shop.place?.address, 'place.address');
  photo(shop.place?.photo, 'place.photo');
  if (!shop.demo) need(shop.business, 'business (사업자 정보)');
  if (shop.shareImage) file(shop.shareImage, 'shareImage');
  file('images/favicon.svg', '파비콘');

  Object.entries(shop.links || {}).forEach(([k, v]) => url(v, `links.${k}`));
  if (!shop.links?.naverMap && !shop.links?.kakaoMap) bad.push('links: naverMap이나 kakaoMap 중 하나는 있어야 해요');
  if (shop.reserve) { need(shop.reserve.lead, 'reserve.lead'); need(shop.reserve.url, 'reserve.url'); url(shop.reserve.url, 'reserve.url'); }
  (shop.gallery || []).forEach((g, i) => photo(g, `gallery ${i + 1}번째`));
  if (shop.callout) { need(shop.callout.title, 'callout.title'); need(shop.callout.text, 'callout.text'); }

  // 영업시간
  DAYS.forEach((d) => {
    if (!shop.hours || !(d in shop.hours)) { bad.push(`hours.${d}: 빠졌어요 (쉬는 날은 [])`); return; }
    if (!Array.isArray(shop.hours[d])) { bad.push(`hours.${d}: ["10:00-21:00"] 모양이어야 해요 (쉬는 날은 [])`); return; }
    let prev = -1;
    shop.hours[d].forEach((r) => {
      const [a, b, more] = String(r).split('-');
      if (more !== undefined || !TIME.test(a) || !(TIME.test(b) || b === '24:00')) { bad.push(`hours.${d}: "${r}" → "10:00-21:00"처럼 적어 주세요`); return; }
      if (toMin(b) <= toMin(a)) bad.push(`hours.${d}: "${r}" 닫는 시각이 여는 시각보다 빨라요 (밤 12시를 넘는 영업은 아직 못 넣어요, 24:00까지)`);
      if (toMin(a) < prev) bad.push(`hours.${d}: 시간이 겹치거나 순서가 바뀌었어요`);
      prev = toMin(b);
    });
  });
  if (shop.lastOrderMinutes !== undefined && !(Number.isInteger(shop.lastOrderMinutes) && shop.lastOrderMinutes > 0)) bad.push('lastOrderMinutes: 분 단위 숫자 (예: 30)');

  // 메뉴
  if (!shop.menu?.categories?.length) bad.push('menu.categories: 하나 이상 있어야 해요');
  (shop.menu?.categories || []).forEach((c) => {
    need(c.name, 'menu 종류 이름');
    if (!c.items?.length) bad.push(`menu ${c.name}: 메뉴가 없어요`);
    (c.items || []).forEach((m) => {
      need(m.name, `menu ${c.name} 메뉴 이름`);
      const okPrice = (v) => (Number.isInteger(v) && v >= 0) || (typeof v === 'string' && v.trim());
      if (m.sizes) {
        if (!Array.isArray(m.sizes) || m.sizes.length < 2 || m.sizes.length > 4) bad.push(`menu ${m.name}: sizes는 2~4개 (예: [{ "label": "소", "price": 32000 }])`);
        else m.sizes.forEach((z) => { if (!z.label || !okPrice(z.price)) bad.push(`menu ${m.name}: sizes마다 label과 price가 있어야 해요`); });
        if (m.price !== undefined) bad.push(`menu ${m.name}: sizes가 있으면 price는 빼 주세요`);
        if (m.trial) bad.push(`menu ${m.name}: sizes 메뉴에는 trial을 못 써요`);
        if (m.image) file(m.image, `menu ${m.name} 사진`);
        return;
      }
      if (!okPrice(m.price)) bad.push(`menu ${m.name}: 가격은 4000 같은 숫자나 "무료" 같은 글자`);
      if (m.image) file(m.image, `menu ${m.name} 사진`);
      if (m.trial && !shop.demo) bad.push(`menu ${m.name}: trial은 예시 가게에만 써요`);
    });
  });
  const keys = (shop.menu?.categories || []).flatMap((c) => c.items || []).flatMap((m) => (Array.isArray(m.sizes) ? m.sizes.map((z) => priceKey(m, z)) : [priceKey(m)]));
  keys.filter((k, i) => keys.indexOf(k) !== i).forEach((k) => bad.push(`menu ${k.replace('|', ' ')}: 같은 이름이 두 번 있어요 (가격을 바꿀 때 헷갈려요)`));
  keys.filter((k) => k.length > 60).forEach((k) => bad.push(`menu ${k}: 이름은 60자까지`));
  photo(shop.menu?.photo, 'menu.photo');

  // 메뉴판형
  if (shop.menu?.layout !== undefined) {
    if (shop.menu.layout !== 'board') bad.push('menu.layout: "board"만 쓸 수 있어요');
    if (shop.theme !== 'navy') bad.push('menu.layout: 메뉴판형은 아직 navy 테마에서만 써요');
    if (shop.menu.featured?.length) bad.push('menu.layout: 메뉴판형에서는 featured를 빼 주세요 (같은 메뉴가 두 번 나와요)');
    if (shop.trial) bad.push('menu.layout: 메뉴판형에서는 trial을 아직 못 써요');
  }

  // 많이 찾는 메뉴·사장님 체험
  const items = (shop.menu?.categories || []).flatMap((c) => c.items || []);
  const item = (name) => items.find((m) => m.name === name);
  (shop.menu?.featured || []).forEach((name) => {
    const m = item(name);
    if (!m) bad.push(`menu.featured: "${name}" 메뉴가 없어요`);
    else if (!m.image) bad.push(`menu.featured: "${name}"에 사진(image)이 있어야 해요`);
    else if (m.trial) bad.push(`menu.featured: "${name}"은 체험용 새 메뉴라 넣을 수 없어요`);
  });
  if ((shop.menu?.featured || []).length > 4) bad.push('menu.featured: 4개까지만 넣어요');
  const t = shop.trial;
  if (t && !shop.demo) bad.push('trial: 예시 가게에만 써요');
  if (t?.price && (!item(t.price.name) || !Number.isInteger(t.price.to))) bad.push('trial.price: name은 있는 메뉴 이름, to는 숫자');
  if (t?.fresh) {
    const m = item(t.fresh.name);
    need(t.fresh.label, 'trial.fresh.label');
    if (!m || !m.trial) bad.push('trial.fresh.name: "trial": true 로 적어 둔 메뉴 이름이어야 해요');
    if (t.fresh.replaces && !(shop.menu?.featured || []).includes(t.fresh.replaces)) bad.push('trial.fresh.replaces: menu.featured에 있는 이름이어야 해요');
    if (t.fresh.replaces && m && !m.image) bad.push('trial.fresh: 많이 찾는 메뉴에 넣으려면 새 메뉴에 사진이 있어야 해요');
  }
  if (items.some((m) => m.trial) && !t?.fresh) bad.push('menu: "trial": true 메뉴가 있으면 trial.fresh가 필요해요');

  // 휴무
  (shop.closures || []).forEach((c) => {
    const date = /^\d{4}-\d{2}-\d{2}$/;
    // 예시 가게는 "다음 주 목요일"처럼 요일로 적을 수 있다 (날짜가 지나지 않게)
    if (c.nextWeekDay) {
      if (!shop.demo || !DAYS.includes(c.nextWeekDay) || c.from) bad.push('closures nextWeekDay: 예시 가게에만, 월~일 중 하나로 (from과 함께 쓰지 않아요)');
    } else if (!date.test(c.from || '') || (c.to && (!date.test(c.to) || c.to < c.from))) bad.push(`closures ${c.from}: 날짜를 확인해 주세요 (2026-12-24 모양)`);
    if (!['closed', 'early'].includes(c.type)) bad.push(`closures ${c.from}: type은 closed(쉼) 또는 early(일찍 닫음)`);
    if (c.type === 'early' && !TIME.test(c.until || '')) bad.push(`closures ${c.from}: until에 닫는 시각이 필요해요`);
  });
  return bad;
}

function build() {
  const icons = readFileSync(join(ROOT, 'scripts/shop-icons.svg'), 'utf8');
  const pages = [];
  const ids = new Map();
  let failed = false;
  for (const parent of ['demo', 'shops']) {
    if (!existsSync(join(ROOT, parent))) continue;
    for (const folder of readdirSync(join(ROOT, parent)).sort()) {
      const dir = join(ROOT, parent, folder);
      const src = join(dir, 'shop.json');
      if (folder.startsWith('_') || !existsSync(src)) continue;
      const path = `${parent}/${folder}`;
      let shop;
      let bad;
      try { shop = JSON.parse(readFileSync(src, 'utf8')); bad = check(shop, dir, folder, parent); } catch (e) { bad = [`shop.json을 읽을 수 없어요: ${e.message}`]; }
      if (shop && ids.has(shop.id)) bad.push(`id: ${ids.get(shop.id)}와 같아요`);
      if (bad.length) { failed = true; console.error(`✗ ${path}\n${bad.map((b) => `   - ${b}`).join('\n')}`); continue; }
      ids.set(shop.id, path);
      const art = shop.hero.art ? readFileSync(join(dir, shop.hero.art), 'utf8') : '';
      pages.push([join(dir, 'index.html'), renderShop(shop, { path, icons, art }), path]);
    }
  }
  // 하나라도 틀리면 아무것도 쓰지 않는다
  if (failed) { console.error('\n고친 뒤 다시 실행해 주세요. 바뀐 파일은 없어요.'); process.exit(1); }
  pages.forEach(([file, html, path]) => {
    const same = existsSync(file) && readFileSync(file, 'utf8') === html;
    if (!same) writeFileSync(file, html);
    console.log(`${same ? '·' : '✓'} ${path}${same ? ' (그대로)' : ''}`);
  });
}

function create(id, theme = 'navy') {
  if (!/^[a-z0-9-]{3,40}$/.test(id || '')) { console.error('가게 코드는 영어 소문자·숫자·- 로 3~40자예요. 예) --new haetsal-cafe'); process.exit(1); }
  if (!THEMES[theme]) { console.error(`테마는 ${Object.keys(THEMES).join(', ')} 중 하나예요.`); process.exit(1); }
  const dir = join(ROOT, 'shops', id);
  if (existsSync(dir)) { console.error(`shops/${id} 폴더가 이미 있어요.`); process.exit(1); }
  mkdirSync(join(dir, 'images'), { recursive: true });
  copyFileSync(join(ROOT, 'images/favicon.svg'), join(dir, 'images/favicon.svg'));
  const starter = JSON.parse(readFileSync(join(ROOT, 'scripts/shop-starter.json'), 'utf8'));
  writeFileSync(join(dir, 'shop.json'), `${JSON.stringify({ ...starter, id, theme }, null, 2)}\n`);
  console.log(`shops/${id}/shop.json 을 만들었어요. "여기에"라고 적힌 곳을 채우고 node scripts/build-shops.mjs 를 실행하세요.`);
}

const [flag, id, theme] = process.argv.slice(2);
if (flag === '--new') create(id, theme); else build();

// 인스타 게시용 초대장 이미지 생성기 (A안 · 초대장 카드)
// 실행: node scripts/gen-ig-images.mjs
// 결과: public/ig/001.jpg … + public/ig/manifest.json (게시 순서 · 캡션)
// 필요: npm i -D playwright @fontsource/gowun-batang pretendard && npx playwright install chromium

import { chromium } from 'playwright';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public/ig');
const W = 1080;
const H = 1350;

// ---------- 데이터 ----------
const { meta, events } = JSON.parse(await readFile(path.join(ROOT, 'public/data/events.json'), 'utf8'));

const TYPE_COLOR = { student: '#0e5a60', worker: '#24407a', free: '#5a3d8a', common: '#24407a' };
const COMMON_SLOT = { morning: '아침', day: '낮', evening: '저녁' };

// 분류별 우표 그림 (24×24, 선 2px)
const ICON = {
  '길 바꾸기': '<path d="M12 21v-9M12 12 6 6M12 12l6-6M6 6h4M6 6v4M18 6h-4M18 6v4"/>',
  '먹어보기': '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M8 8c0-1.5 1-2 1-3.5M12 8c0-1.5 1-2 1-3.5M16 8c0-1.5 1-2 1-3.5"/>',
  '관찰하기': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  '말 걸기': '<path d="M4 5h16v11H9l-5 4Z"/>',
  '기록하기': '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m14 6 4 4"/>',
};
const STAR = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>';

const kindOf = (e) => (e.types.length > 1 ? 'common' : e.types[0]);
const slotName = (e) => (kindOf(e) === 'common' ? COMMON_SLOT[e.slot] : meta.slots[e.types[0]][e.slot]);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- 게시 순서: 같은 분류가 이틀 연속 나오지 않게 섞기 (매번 같은 결과) ----------
function postOrder(list) {
  const kindRank = { common: 0, student: 1, worker: 2, free: 3 };
  const buckets = new Map();
  for (const e of list) {
    if (!buckets.has(e.category)) buckets.set(e.category, []);
    buckets.get(e.category).push(e);
  }
  // 분류 안에서는 유형을 번갈아
  for (const [cat, arr] of buckets) {
    const byKind = {};
    for (const e of arr) (byKind[kindOf(e)] ??= []).push(e);
    const kinds = Object.keys(byKind).sort((a, b) => kindRank[a] - kindRank[b]);
    const mixed = [];
    while (mixed.length < arr.length) for (const k of kinds) if (byKind[k].length) mixed.push(byKind[k].shift());
    buckets.set(cat, mixed);
  }
  const out = [];
  let prev = null;
  while (out.length < list.length) {
    const cand = [...buckets.entries()]
      .filter(([c, a]) => a.length && c !== prev)
      .sort((x, y) => y[1].length - x[1].length || meta.categories.indexOf(x[0]) - meta.categories.indexOf(y[0]));
    const [cat, arr] = cand[0] ?? [...buckets.entries()].find(([, a]) => a.length);
    out.push(arr.shift());
    prev = cat;
  }
  return out;
}

// ---------- 캡션 ----------
function caption(e, no) {
  const who = kindOf(e) === 'common' ? '누구나' : meta.types[e.types[0]];
  const tag = e.category.replace(/\s/g, '');
  return [
    `💌 오늘의 초대장 No.${no}`,
    '',
    e.title,
    e.desc,
    '',
    `${who} · ${slotName(e)} · ${e.category} · ${e.level}`,
    '',
    '해낸 날엔 소인 하나 찍어 두세요.',
    '매일 새 초대장은 프로필 링크(tinyevent.kr)에서 받을 수 있어요.',
    '',
    `#소소우체국 #오늘의초대장 #작은변화 #일상기록 #하루한줄 #소확행 #${tag}`,
  ].join('\n');
}

// ---------- 카드 HTML (A안) ----------
function fontCss() {
  const gb = path.join(ROOT, 'node_modules/@fontsource/gowun-batang');
  const pre = path.join(ROOT, 'node_modules/pretendard/dist/web/static/woff2');
  return readFile(path.join(gb, '700.css'), 'utf8').then((css) =>
    css.replace(/url\(\.\/files\//g, `url(${pathToFileURL(gb).href}/files/`) +
    `@font-face{font-family:'Pretendard';font-weight:400;src:url(${pathToFileURL(pre).href}/Pretendard-Regular.woff2) format('woff2')}` +
    `@font-face{font-family:'Pretendard';font-weight:700;src:url(${pathToFileURL(pre).href}/Pretendard-Bold.woff2) format('woff2')}`
  );
}

function cardHtml(e, no, fonts) {
  const c = TYPE_COLOR[kindOf(e)];
  const titleSize = e.title.length > 14 ? 60 : e.title.length > 10 ? 66 : 72;
  const tags = [slotName(e), e.category, e.level]
    .map((t) => `<span class="tag">${t === '살짝 용기' ? STAR : ''}${esc(t)}</span>`).join('');
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
${fonts}
*{box-sizing:border-box}
body{margin:0;width:${W}px;height:${H}px;background:#f7f3ea;color:#23201b;font-family:'Pretendard',sans-serif;word-break:keep-all}
.page{width:${W}px;height:${H}px;padding:80px 96px;display:flex;flex-direction:column;justify-content:space-between}
.top,.bottom{display:flex;justify-content:space-between;font-size:30px}
.top{font-weight:700;align-items:center}
.top span:last-child{font-weight:400;color:#55504a;font-variant-numeric:tabular-nums}
.bottom{align-items:flex-end;font-size:28px;color:#55504a;line-height:1.5}
.bottom b{color:#23201b}
.edge{padding:14px;background:radial-gradient(circle at 14px 14px,#f7f3ea 8px,transparent 8.5px) -14px -14px/28px 28px,#fffdf8;box-shadow:0 16px 48px rgba(35,32,27,.08)}
.card{position:relative;background:#fffdf8;padding:64px;display:flex;flex-direction:column;gap:28px}
.stamp{position:absolute;top:48px;right:48px;width:104px;height:124px;border:3px dashed ${c};display:flex;align-items:center;justify-content:center}
.label{margin:0;font-size:28px;font-weight:700;color:${c};letter-spacing:.04em}
h1{margin:0;font-family:'Gowun Batang',serif;font-weight:700;font-size:${titleSize}px;line-height:1.3;padding-right:120px}
.desc{margin:0;font-size:34px;line-height:1.6;color:#55504a}
.tags{display:flex;gap:14px;flex-wrap:wrap}
.tag{display:inline-flex;align-items:center;gap:6px;font-size:26px;padding:10px 24px;border-radius:999px;background:color-mix(in srgb,${c} 12%,#fffdf8)}
.cut{border-top:3px dashed #8c857a;margin-top:12px}
.foot{display:flex;justify-content:space-between;align-items:center;gap:24px}
.foot p{margin:0;font-size:30px;line-height:1.5;color:#55504a}
.spot{width:150px;height:150px;flex-shrink:0;border-radius:50%;border:3px dashed #8c857a;display:flex;align-items:center;justify-content:center;font-size:24px;color:#55504a}
</style></head><body><div class="page">
<div class="top"><span>소소 우체국</span><span>No.${no}</span></div>
<div class="edge"><div class="card">
<div class="stamp"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[e.category]}</svg></div>
<p class="label">오늘의 초대장</p>
<h1>${esc(e.title)}</h1>
<p class="desc">${esc(e.desc)}</p>
<div class="tags">${tags}</div>
<div class="cut"></div>
<div class="foot"><p>해낸 날엔<br>소인 하나 쾅.</p><div class="spot">소인 자리</div></div>
</div></div>
<div class="bottom"><span>오늘은 어제와<br>딱 하나만 다르게</span><b>tinyevent.kr</b></div>
</div></body></html>`;
}

// ---------- 실행 ----------
const order = postOrder(events);
const fonts = await fontCss();
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const tmp = path.join(tmpdir(), 'ig-card.html');
const manifest = [];

for (const [i, e] of order.entries()) {
  const no = String(i + 1).padStart(2, '0');
  const file = `${String(i + 1).padStart(3, '0')}.jpg`;
  await writeFile(tmp, cardHtml(e, no, fonts));
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.body.scrollHeight > innerHeight);
  if (overflow) console.warn(`⚠ ${e.id} 내용이 넘쳐요: ${e.title}`);
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 92 });
  manifest.push({ no: i + 1, id: e.id, file: `ig/${file}`, caption: caption(e, no) });
}
await browser.close();
await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify({ count: manifest.length, posts: manifest }, null, 2));
console.log(`완료: ${manifest.length}장 → public/ig/`);

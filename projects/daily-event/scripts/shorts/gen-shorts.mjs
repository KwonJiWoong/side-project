// 유튜브 쇼츠 생성기 (봉투 → 초대장 → 소인, 1080×1920 · 30fps · 11.4초 · 무음)
// 실행: node scripts/shorts/gen-shorts.mjs   (daily-event 폴더에서)
// 결과: marketing/shorts/out/001.mp4 … + manifest.json (올리는 순서 · 제목 · 설명)
// 필요: playwright, ffmpeg, Gowun Batang · Pretendard 글꼴 설치
//   PW=플레이라이트 경로, CHROME_PATH=크롬 경로, ONLY=3 (한 편만), WORKERS=2
//   SCENE=scene-v3.html (장면 틀, 기본 scene.html), AUDIO=배경음.m4a (넣으면 소리 합침), OUT_DIR=marketing/shorts/out-v3

import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PW ?? 'playwright');
const ROOT = process.cwd();
const OUT = path.join(ROOT, process.env.OUT_DIR ?? 'marketing/shorts/out');
const SCENE = process.env.SCENE ?? 'scene.html';
const AUDIO = process.env.AUDIO ? path.resolve(process.env.AUDIO) : null;
const FPS = 30;
const DUR_V2 = 11.4; // scene.html 길이. 다른 틀은 페이지의 window.DUR

// ---------- 데이터 (순서 · 색 · 우표는 gen-ig-images.mjs와 같게) ----------
const { meta, events } = JSON.parse(await readFile(path.join(ROOT, 'public/data/events.json'), 'utf8'));
const TPL = await readFile(path.join(ROOT, 'scripts/shorts', SCENE), 'utf8');

const TYPE_COLOR = { student: '#0e5a60', worker: '#24407a', free: '#5a3d8a', common: '#24407a' };
const COMMON_SLOT = { morning: '아침', day: '낮', evening: '저녁' };
const ICON = {
  '길 바꾸기': '<path d="M12 21v-9M12 12 6 6M12 12l6-6M6 6h4M6 6v4M18 6h-4M18 6v4"/>',
  '먹어보기': '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M8 8c0-1.5 1-2 1-3.5M12 8c0-1.5 1-2 1-3.5M16 8c0-1.5 1-2 1-3.5"/>',
  '관찰하기': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  '말 걸기': '<path d="M4 5h16v11H9l-5 4Z"/>',
  '기록하기': '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m14 6 4 4"/>',
};
const STAR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>';

const kindOf = (e) => (e.types.length > 1 ? 'common' : e.types[0]);
const slotName = (e) => (kindOf(e) === 'common' ? COMMON_SLOT[e.slot] : meta.slots[e.types[0]][e.slot]);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 같은 분류가 이틀 연속 나오지 않게 (gen-ig-images.mjs postOrder와 같은 규칙)
function postOrder(list) {
  const kindRank = { common: 0, student: 1, worker: 2, free: 3 };
  const buckets = new Map();
  for (const e of list) {
    if (!buckets.has(e.category)) buckets.set(e.category, []);
    buckets.get(e.category).push(e);
  }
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

// ---------- 장면 HTML · 유튜브 글 ----------
function sceneHtml(e, no) {
  const n = e.title.length;
  const tags = [slotName(e), e.category, e.level]
    .map((t) => `<span class="tag">${t === '살짝 용기' ? STAR : ''}${esc(t)}</span>`).join('');
  const fill = { C: TYPE_COLOR[kindOf(e)], ICON: ICON[e.category], NO: no, TITLE: esc(e.title), DESC: esc(e.desc), TAGS: tags,
    TSIZE: n > 14 ? 58 : n > 10 ? 64 : 68, PSIZE: n > 14 ? 38 : 44, HSIZE: n > 14 ? 76 : n > 10 ? 84 : 92 };
  return TPL.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]);
}

function post(e, no) {
  const who = kindOf(e) === 'common' ? '누구나' : meta.types[e.types[0]];
  const tag = e.category.replace(/\s/g, '');
  return {
    title: `${e.title} | 오늘의 초대장 No.${no} #shorts`,
    description: [e.desc, '', `${who} · ${slotName(e)} · ${e.category} · ${e.level}`, '해낸 날엔 소인 하나 찍어 두세요.',
      '매일 새 초대장은 채널 프로필 링크에서 받아요 · tinyevent.kr', '', `#소소우체국 #오늘의초대장 #${tag}`].join('\n'),
    tags: ['소소우체국', '오늘의초대장', '작은이벤트', tag, 'shorts'],
  };
}

// ---------- 렌더 (움직임 없는 구간은 앞 프레임을 그대로 씀) ----------
const OFF = 3.4;
const still = (T) => (T >= OFF + 1.65 && T < OFF + 2.8) || (T >= OFF + 3.4 && T < OFF + 5) || T >= OFF + 5.65;

async function render(page, e, i) {
  const no = String(i + 1).padStart(2, '0');
  const file = `${String(i + 1).padStart(3, '0')}.mp4`;
  const html = path.join(tmpdir(), `short-${i}.html`);
  await writeFile(html, sceneHtml(e, no));
  await page.goto(pathToFileURL(html).href);
  await page.evaluate(() => document.fonts.ready);
  const { dur, pageStill } = await page.evaluate(() => ({ dur: window.DUR ?? null, pageStill: typeof window.isStill === 'function' }));
  const DUR = dur ?? DUR_V2;
  // 카드가 아래 문구와 겹치면 경고 (v2: 아래 문구 #bot, v3: 안내 #cta · 위 #hook)
  await page.evaluate((t) => setT(t), dur ? 6 : 10);
  const clash = await page.evaluate(() => {
    const r = (id) => document.getElementById(id)?.getBoundingClientRect();
    if (document.getElementById('s3')) document.getElementById('s3').style.opacity = 0;
    const w = r('wrap'), b = r('bot') ?? r('cta'), h = document.querySelector('.hook')?.getBoundingClientRect();
    return w.bottom > b.top - 24 || (h && h.bottom > w.top - 24);
  });
  if (clash) console.warn(`⚠ ${no} ${e.title}: 카드가 다른 글자와 겹쳐요`);

  const tmp = path.join(OUT, `.${file}`);
  const audio = AUDIO ? ['-i', AUDIO, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '128k', '-shortest'] : [];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...audio,
    '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-f', 'mp4', tmp]);
  const done = new Promise((ok, no) => ff.on('close', (c) => (c === 0 ? ok() : no(new Error(`ffmpeg ${c}`)))));
  let last = null;
  for (let f = 0; f < Math.round(FPS * DUR); f++) {
    const T = f / FPS;
    const same = pageStill ? await page.evaluate((t) => isStill(t), T) : still(T);
    if (!(last && same)) {
      await page.evaluate((t) => setT(t), T);
      last = await page.screenshot({ type: 'jpeg', quality: 92 });
    }
    if (!ff.stdin.write(last)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  await rename(tmp, path.join(OUT, file));
  return { no: i + 1, id: e.id, file, ...post(e, no) };
}

// ---------- 실행 ----------
await mkdir(OUT, { recursive: true });
const order = postOrder(events);
const jobs = order.map((e, i) => [e, i]).filter(([, i]) => !process.env.ONLY || i + 1 === Number(process.env.ONLY));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const results = [];
let next = 0;
await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 2) }, async () => {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (err) => console.error('페이지 오류', err.message));
  while (next < jobs.length) {
    const [e, i] = jobs[next++];
    results.push(await render(page, e, i));
    console.log(`${results.length}/${jobs.length} ${e.title}`);
  }
}));
await browser.close();
results.sort((a, b) => a.no - b.no);
if (!process.env.ONLY) await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify({ count: results.length, videos: results }, null, 2));
console.log(`완료: ${results.length}편 → ${path.relative(ROOT, OUT)}/`);

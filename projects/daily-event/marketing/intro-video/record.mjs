// 소소 우체국 소개 영상 녹화 — 빌드한 사이트를 폰 화면 틀에 넣고, 시계를 한 프레임씩 넘기며 찍는다
// 쓰는 법: npm run build && npx vite preview --port 4180 → node marketing/intro-video/record.mjs
//   장면 길이는 timing.json의 scenes (D=... 로 바꿀 수 있음)  OUT=marketing/intro-video/out/silent.mp4  STILLS=3,10,20 (그 초의 화면만 저장)
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
const { chromium } = await import(process.env.PW ?? '/opt/npm-tools/node_modules/playwright/index.mjs');

const HERE = path.dirname(new URL(import.meta.url).pathname);
const D = process.env.D || JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'timing.json'), 'utf8')).scenes.join(',');
const TOTAL = D.split(',').map(Number).reduce((a, b) => a + b, 0);
const FPS = 30;
const OUT = process.env.OUT || path.join(HERE, 'out/silent.mp4');
const STILLS = process.env.STILLS ? process.env.STILLS.split(',').map(Number) : null;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.copyFileSync(path.join(HERE, 'film.html'), 'dist/_film.html');

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
// 바깥 주소(분석 · 글꼴 CDN)는 끊어서 화면 넘어갈 때 기다리지 않게 한다
await page.route('**/*', (r) => (new URL(r.request().url()).hostname === 'localhost' ? r.continue() : r.abort()));
page.on('console', (m) => { if (/MISS|Error/.test(m.text())) console.log('page:', m.text()); });
page.on('pageerror', (e) => console.log('pageerror:', e.message));
// 시계를 가짜로 바꿔 한 프레임씩 넘긴다: 타이머는 clock.runFor, CSS 애니메이션 · 전환은 아래 tick에서 직접 넘긴다
await page.clock.install({ time: new Date() });
await page.goto(`http://localhost:4180/_film.html?d=${D}`);
await page.evaluate(() => window.ready);
await page.clock.pauseAt(new Date(Date.now() + 5000));
await page.evaluate(() => { window.startFilm(); });

const tick = (dt) => {
  const seen = (window.__anim ||= new WeakMap());
  for (const a of document.getAnimations()) {
    if (!seen.has(a)) { a.pause(); seen.set(a, 0); }
    const t = seen.get(a) + dt; seen.set(a, t);
    try { a.currentTime = t; } catch {}
  }
};
const step = async (ms) => {
  await page.clock.runFor(ms);
  for (const fr of page.frames()) await fr.evaluate(tick, ms).catch(() => {});
};

let ff = null;
if (!STILLS) {
  const tmp = OUT.replace(/\.mp4$/, '.part.mp4');
  ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  ff.done = new Promise((res) => ff.on('exit', (c) => { if (c === 0) fs.renameSync(tmp, OUT); res(c); }));
}

const frames = Math.round(TOTAL * FPS);
const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  await step(1000 / FPS);
  const sec = f / FPS;
  if (STILLS) {
    if (!STILLS.some((s) => Math.abs(s - sec) < 0.5 / FPS)) continue;
    await page.screenshot({ path: path.join(path.dirname(OUT), `still-${sec.toFixed(1).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 88 });
    continue;
  }
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 300 === 0) console.log(`${sec.toFixed(0)}초 / ${TOTAL}초 (${((Date.now() - t0) / 1000).toFixed(0)}초 걸림)`);
}
if (ff) { ff.stdin.end(); console.log('ffmpeg', await ff.done, OUT); }
await browser.close();

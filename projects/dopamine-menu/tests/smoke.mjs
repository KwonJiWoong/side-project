/* 빌드 결과(out/) 스모크 테스트: npm run build && npm test
 * - out/을 작은 서버로 띄우고, 크롬으로 핵심 흐름을 한 번 눌러 봄
 * - 크롬 위치: CHROME_PATH (없으면 /usr/bin/google-chrome)
 * 실패하면 무엇이 틀렸는지 출력하고 종료 코드 1 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';

const OUT = new URL('../out/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

/* CloudFront와 같은 규칙: / → index.html, 확장자 없는 주소 → .html, 없으면 404.html */
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  else if (!extname(path)) path += '.html';
  const file = normalize(join(OUT, path));
  try {
    if (!file.startsWith(OUT) || !(await stat(file)).isFile()) throw new Error('없음');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'content-type': TYPES['.html'] });
    res.end(await readFile(join(OUT, '404.html')));
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const fails = [];
const check = (ok, name) => { console.log(`${ok ? '✓' : '✗'} ${name}`); if (!ok) fails.push(name); };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome' });
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());   // 외부(글꼴 · 통계)는 막고 테스트
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  /* 메인: 첫 방문 소개 → 뽑기 → 바꾸기 → 시작 → 도장 */
  await page.goto(`${base}/`);
  check(await page.locator('dialog.welcome').evaluate((d) => d.open), '첫 방문 소개가 열림');
  await page.getByRole('button', { name: '건너뛰기' }).click();
  check(!(await page.locator('dialog.welcome').evaluate((d) => d.open)), '건너뛰기로 소개가 닫힘');
  check((await page.evaluate(() => localStorage.getItem('dopamine-intro'))) === 'seen', '소개 본 기록 저장');

  await page.getByRole('button', { name: '오늘의 추천 뽑기' }).click();
  const title1 = (await page.locator('#ticketTitle').innerText()).trim();
  check(title1.length > 0, `뽑기 결과가 보임 (${title1})`);
  check((await page.evaluate(() => document.activeElement?.id)) === 'ticketTitle', '뽑은 뒤 카드 제목으로 포커스');

  await page.getByRole('button', { name: /다른 거/ }).click();
  check((await page.locator('.order__left strong').innerText()) === '2', '바꾸기 횟수가 줄어듦');

  await page.getByRole('button', { name: '이걸로 할게요' }).click();
  check(await page.locator('.timer__clock').isVisible(), '타이머 화면');
  check((await page.evaluate(() => document.documentElement.dataset.timer)) === 'on', '타이머 중 광고 숨김 표시');

  await page.reload();
  await page.waitForTimeout(500);
  check(await page.locator('.timer__clock').isVisible(), '새로고침해도 타이머 유지');

  await page.getByRole('button', { name: '다 했어요, 도장 찍기' }).click();
  check((await page.locator('.board__count').allInnerTexts()).join() === '1개', '도장 1개');
  check(await page.getByRole('button', { name: '도장판 이미지로 공유' }).isVisible(), '공유 버튼 보임');

  await page.reload();
  await page.waitForTimeout(500);
  check((await page.locator('.board__count').allInnerTexts()).join() === '1개', '새로고침해도 도장 유지');
  check(!(await page.locator('dialog.welcome').evaluate((d) => d.open)), '두 번째 방문엔 소개 없음');

  /* 글 페이지 */
  await page.goto(`${base}/list.html`);
  check((await page.locator('.ideas__item').count()) >= 100, '목록 페이지에 딴짓이 HTML로 있음');
  await page.goto(`${base}/list`);
  check((await page.locator('h1').innerText()).includes('가지'), '확장자 없는 주소도 열림');
  for (const path of ['/guides.html', '/before-sleep.html', '/about.html', '/privacy.html']) {
    await page.goto(`${base}${path}`);
    check((await page.locator('h1').count()) === 1, `${path} h1 하나`);
  }
  await page.goto(`${base}/없는-주소`);
  check((await page.locator('h1').innerText()).includes('찾을 수 없어요'), '없는 주소는 404 페이지');

  check(errors.length === 0, `페이지 오류 없음${errors.length ? `: ${errors.join(' / ')}` : ''}`);
} finally {
  await browser.close();
  server.close();
}

console.log(fails.length ? `\n실패 ${fails.length}개` : '\n모두 통과');
process.exit(fails.length ? 1 : 0);

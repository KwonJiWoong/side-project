// 도파민 메뉴판 — 유튜브 업로드용 refresh token 받기 (한 번만 실행)
// 실행: node get-yt-token.mjs "C:\경로\client_secret_xxx.json"
// 필요: Node.js 18 이상 (추가 설치 없음)
// 결과: 화면에 client_id · client_secret · refresh_token 이 나옴 → AWS SSM(시드니)에 직접 저장. 채팅에 붙여 넣지 않기

import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { exec } from 'node:child_process';

const file = process.argv[2];
if (!file) {
  console.error('사용법: node get-yt-token.mjs "client_secret_xxx.json 경로"');
  process.exit(1);
}
const json = JSON.parse(readFileSync(file, 'utf8'));
const { client_id, client_secret } = json.installed || json.web || {};
if (!client_id || !client_secret) {
  console.error('JSON에서 client_id / client_secret 을 찾지 못했어요. 데스크톱 앱 클라이언트 JSON이 맞는지 확인해 주세요.');
  process.exit(1);
}

const SCOPE = 'https://www.googleapis.com/auth/youtube.upload';
const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const state = randomBytes(16).toString('hex');

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname !== '/') { res.writeHead(404).end(); return; }
  const code = url.searchParams.get('code');
  if (url.searchParams.get('state') !== state || !code) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }).end('허용이 취소됐거나 잘못된 요청이에요. 다시 실행해 주세요.');
    console.error('허용이 취소됐거나 잘못된 요청이에요:', url.searchParams.get('error') || '');
    server.close();
    return;
  }
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, client_id, client_secret, code_verifier: verifier,
        grant_type: 'authorization_code', redirect_uri: redirectUri,
      }),
    });
    const t = await r.json();
    if (!t.refresh_token) throw new Error(t.error_description || t.error || 'refresh_token 이 없어요');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('완료! 이 창을 닫고 터미널을 확인해 주세요.');
    console.log('\n✅ 받았어요. 아래 3개를 AWS SSM(시드니 ap-southeast-2)에 SecureString으로 저장하세요.\n');
    console.log('/phonedownplz/yt/client-id      =', client_id);
    console.log('/phonedownplz/yt/client-secret  =', client_secret);
    console.log('/phonedownplz/yt/refresh-token  =', t.refresh_token);
    console.log('\n저장한 뒤에는 이 터미널 창을 닫아 주세요. (채팅에는 붙여 넣지 마세요)');
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end('토큰을 받지 못했어요. 터미널을 확인해 주세요.');
    console.error('토큰을 받지 못했어요:', e.message);
  } finally {
    server.close();
  }
});

let redirectUri = '';
server.listen(0, '127.0.0.1', () => {
  redirectUri = `http://127.0.0.1:${server.address().port}`;
  const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  auth.search = new URLSearchParams({
    client_id, redirect_uri: redirectUri, response_type: 'code', scope: SCOPE,
    access_type: 'offline', prompt: 'consent', state,
    code_challenge: challenge, code_challenge_method: 'S256',
    login_hint: 'kjwworks94@gmail.com',
  }).toString();
  console.log('브라우저가 열려요. kjwworks94@gmail.com 으로 로그인 → (확인되지 않은 앱이면 고급 → 계속) → 허용');
  console.log('안 열리면 이 주소를 직접 여세요:\n' + auth.href + '\n');
  const cmd = process.platform === 'win32' ? `start "" "${auth.href}"` : process.platform === 'darwin' ? `open "${auth.href}"` : `xdg-open "${auth.href}"`;
  exec(cmd);
});

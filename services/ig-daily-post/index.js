// 소소 우체국 — 인스타 매일 게시 Lambda (Node 22, CloudFormation 인라인 코드라 4KB 이하 유지)
// 오늘 번호 = (오늘 KST − START_DATE) % 75 → tinyevent.kr/ig/manifest.json
// {dryRun:true} 게시 없이 확인, {force:true} 같은 날 다시 게시. 토큰은 7일마다 갱신, 로그에 남기지 않음
const { SSMClient, GetParametersCommand, PutParameterCommand } = require('@aws-sdk/client-ssm');
const ssm = new SSMClient({});
const SITE = 'https://tinyevent.kr';
const START = process.env.START_DATE;
const G = 'https://graph.instagram.com/v25.0';
const P = { token: '/tinyevent/ig/access-token', user: '/tinyevent/ig/user-id', last: '/tinyevent/ig/last-posted', ref: '/tinyevent/ig/token-refreshed-at' };
const put = (Name, Value, Type = 'String') => ssm.send(new PutParameterCommand({ Name, Value, Type, Overwrite: true }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function graph(method, p, params) {
  const url = new URL(`${G}/${p}`);
  const init = { method };
  if (method === 'GET') for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  else init.body = new URLSearchParams(params);
  const res = await fetch(url, init);
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(`Instagram ${p.split('/').pop()} 실패: ${res.status} ${j.error?.type ?? ''} ${j.error?.message ?? ''}`);
  return j;
}

exports.handler = async (event = {}) => {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const day = Math.round((Date.parse(today) - Date.parse(START)) / 864e5);
  if (day < 0) return { skipped: 'START_DATE 전', today };
  const { posts } = await (await fetch(`${SITE}/ig/manifest.json`)).json();
  const post = posts[day % posts.length];
  const imageUrl = `${SITE}/${post.file}`;
  if (event.dryRun) return { dryRun: true, today, no: post.no, imageUrl, caption: post.caption };

  const r = await ssm.send(new GetParametersCommand({ Names: Object.values(P), WithDecryption: true }));
  const m = Object.fromEntries(r.Parameters.map((x) => [x.Name, x.Value]));
  if (!m[P.token] || !m[P.user]) throw new Error('토큰 또는 사용자 ID 파라미터가 없어요');
  const token = m[P.token];
  const out = { today, no: post.no };

  if (m[P.last] === today && !event.force) out.skipped = '오늘 이미 게시함';
  else {
    const { id } = await graph('POST', `${m[P.user]}/media`, { image_url: imageUrl, caption: post.caption, access_token: token });
    for (let i = 0; i < 12; i++) {
      const { status_code: s } = await graph('GET', id, { fields: 'status_code', access_token: token });
      if (s === 'FINISHED') break;
      if (s === 'ERROR' || s === 'EXPIRED') throw new Error(`컨테이너 상태: ${s}`);
      await sleep(5000);
    }
    out.mediaId = (await graph('POST', `${m[P.user]}/media_publish`, { creation_id: id, access_token: token })).id;
    await put(P.last, today);
  }

  // 토큰 갱신 (60일 만료 방지). 실패해도 오늘 게시는 됨 → 에러로 알림
  if (!m[P.ref] || Date.now() - Date.parse(m[P.ref]) > 7 * 864e5) {
    const u = new URL('https://graph.instagram.com/refresh_access_token');
    u.searchParams.set('grant_type', 'ig_refresh_token');
    u.searchParams.set('access_token', token);
    const j = await (await fetch(u)).json().catch(() => ({}));
    if (!j.access_token) throw new Error(`토큰 갱신 실패: ${j.error?.message ?? ''} (오늘 게시: ${out.mediaId ?? out.skipped})`);
    await put(P.token, j.access_token, 'SecureString');
    await put(P.ref, new Date().toISOString());
    out.tokenRefreshed = true;
  }
  console.log(JSON.stringify(out));
  return out;
};

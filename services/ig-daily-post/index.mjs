// 소소 우체국 — 인스타 매일 자동 게시 Lambda
// 런타임: Node.js 22.x (추가 패키지 없음, AWS SDK v3는 런타임 기본 포함)
// 트리거: EventBridge Scheduler, 매일 08:00 Asia/Seoul
//
// 하는 일
//  1) 오늘 올릴 이미지 고르기 (https://tinyevent.kr/ig/manifest.json, START_DATE부터 하루 1장씩 순환)
//  2) 오늘 이미 올렸으면 멈춤 (재시도로 두 번 올라가는 것 방지)
//  3) 컨테이너 생성 → 처리 완료 대기 → 게시
//  4) 토큰이 7일 넘었으면 새 토큰으로 갱신해서 다시 저장 (60일 만료 방지)
//
// 테스트: 이벤트로 {"dryRun": true} 를 주면 게시하지 않고 오늘 고른 이미지 · 캡션만 돌려줌

import { SSMClient, GetParametersCommand, PutParameterCommand } from '@aws-sdk/client-ssm';

const ssm = new SSMClient({});

// ---------- 설정 (환경 변수) ----------
const SITE = process.env.SITE_URL ?? 'https://tinyevent.kr';
const START_DATE = process.env.START_DATE ?? '2026-12-08'; // No.01을 올리는 날 (KST)
const GRAPH = `https://graph.instagram.com/${process.env.GRAPH_VERSION ?? 'v25.0'}`;
const P = {
  token: '/tinyevent/ig/access-token',      // SecureString
  userId: '/tinyevent/ig/user-id',          // String
  lastPosted: '/tinyevent/ig/last-posted',  // String, 'YYYY-MM-DD' (Lambda가 만듦)
  refreshedAt: '/tinyevent/ig/token-refreshed-at', // String, ISO 시각 (Lambda가 만듦)
};
const REFRESH_EVERY_DAYS = 7;

// ---------- 작은 도우미 ----------
const todayKst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400e3);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getParams() {
  const res = await ssm.send(new GetParametersCommand({ Names: Object.values(P), WithDecryption: true }));
  const map = Object.fromEntries(res.Parameters.map((p) => [p.Name, p.Value]));
  if (!map[P.token] || !map[P.userId]) throw new Error('토큰 또는 사용자 ID 파라미터가 없어요');
  return map;
}

const putParam = (Name, Value, Type = 'String') =>
  ssm.send(new PutParameterCommand({ Name, Value, Type, Overwrite: true }));

// 응답 본문에 토큰이 섞여 로그에 남지 않게 에러 메시지만 꺼냄
async function graph(method, pathname, params) {
  const url = new URL(`${GRAPH}/${pathname}`);
  const init = { method };
  if (method === 'GET') for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  else init.body = new URLSearchParams(params);
  const res = await fetch(url, init);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const e = json.error ?? {};
    throw new Error(`Instagram API ${pathname.split('/').pop()} 실패: ${res.status} ${e.type ?? ''} ${e.message ?? ''}`.trim());
  }
  return json;
}

// ---------- 오늘 올릴 것 고르기 ----------
async function pickToday(today) {
  const res = await fetch(`${SITE}/ig/manifest.json`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`manifest.json을 못 읽었어요: ${res.status}`);
  const { posts } = await res.json();
  const day = daysBetween(START_DATE, today);
  if (day < 0) return null; // 시작일 전
  const post = posts[day % posts.length];
  return { ...post, imageUrl: `${SITE}/${post.file}`, round: Math.floor(day / posts.length) + 1 };
}

// ---------- 게시 ----------
async function publish({ userId, token, imageUrl, caption }) {
  const { id: creationId } = await graph('POST', `${userId}/media`, {
    image_url: imageUrl, caption, access_token: token,
  });
  // 이미지 처리 대기 (보통 몇 초)
  for (let i = 0; i < 12; i++) {
    const { status_code } = await graph('GET', creationId, { fields: 'status_code', access_token: token });
    if (status_code === 'FINISHED') break;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`컨테이너 상태: ${status_code}`);
    await sleep(5000);
  }
  const { id: mediaId } = await graph('POST', `${userId}/media_publish`, {
    creation_id: creationId, access_token: token,
  });
  return mediaId;
}

// ---------- 토큰 갱신 ----------
async function refreshTokenIfOld(params) {
  const last = params[P.refreshedAt];
  if (last && Date.now() - Date.parse(last) < REFRESH_EVERY_DAYS * 86400e3) return false;
  const url = new URL('https://graph.instagram.com/refresh_access_token');
  url.searchParams.set('grant_type', 'ig_refresh_token');
  url.searchParams.set('access_token', params[P.token]);
  const res = await fetch(url);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) throw new Error(`토큰 갱신 실패: ${res.status} ${json.error?.message ?? ''}`);
  await putParam(P.token, json.access_token, 'SecureString');
  await putParam(P.refreshedAt, new Date().toISOString());
  return true;
}

// ---------- 진입점 ----------
export const handler = async (event = {}) => {
  const today = todayKst();
  const post = await pickToday(today);
  if (!post) return { skipped: 'START_DATE 전', today };

  if (event.dryRun) {
    return { dryRun: true, today, no: post.no, id: post.id, round: post.round, imageUrl: post.imageUrl, caption: post.caption };
  }

  const params = await getParams();
  let result = { today, no: post.no, id: post.id };

  if (params[P.lastPosted] === today && !event.force) {
    result.skipped = '오늘 이미 게시함';
  } else {
    const mediaId = await publish({
      userId: params[P.userId], token: params[P.token], imageUrl: post.imageUrl, caption: post.caption,
    });
    await putParam(P.lastPosted, today);
    result.mediaId = mediaId;
  }

  // 게시가 끝난 뒤 갱신 (갱신이 실패해도 오늘 게시는 이미 됨)
  try {
    result.tokenRefreshed = await refreshTokenIfOld(params);
  } catch (e) {
    console.error(e.message);
    result.tokenRefreshed = false;
    result.refreshError = e.message;
  }

  console.log(JSON.stringify(result));
  return result;
};

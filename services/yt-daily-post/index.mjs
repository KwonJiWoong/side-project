// 소소 우체국 — 유튜브 쇼츠 업로드 Lambda (Node.js 22, 추가 패키지 없음)
// 이벤트: { s3Key | videoUrl, title, description, tags?, privacy? }  privacy 기본 'unlisted'
// 비밀 값(SSM /tinyevent/yt/*)은 로그에 남기지 않음

import { SSMClient, GetParametersCommand } from '@aws-sdk/client-ssm';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';

const ssm = new SSMClient({});
const s3 = new S3Client({});
const BUCKET = process.env.VIDEO_BUCKET ?? 'tinyevent-yt-videos';
const P = ['/tinyevent/yt/client-id', '/tinyevent/yt/client-secret', '/tinyevent/yt/refresh-token'];

async function secrets() {
  const r = await ssm.send(new GetParametersCommand({ Names: P, WithDecryption: true }));
  const m = Object.fromEntries(r.Parameters.map((p) => [p.Name, p.Value]));
  if (P.some((k) => !m[k])) throw new Error('SSM 파라미터가 비어 있어요');
  return { id: m[P[0]], secret: m[P[1]], refresh: m[P[2]] };
}

async function accessToken({ id, secret, refresh }) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: 'refresh_token' }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(`토큰 갱신 실패: ${j.error ?? r.status} ${j.error_description ?? ''}`);
  return j.access_token;
}

async function videoBytes({ s3Key, videoUrl }) {
  if (s3Key) {
    const o = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: s3Key }));
    return Buffer.from(await o.Body.transformToByteArray());
  }
  const r = await fetch(videoUrl);
  if (!r.ok) throw new Error(`영상을 받지 못했어요: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

export const handler = async (event = {}) => {
  const bytes = await videoBytes(event);
  const token = await accessToken(await secrets());
  const meta = {
    snippet: {
      title: event.title,
      description: event.description ?? '',
      tags: event.tags ?? [],
      categoryId: '22',
      defaultLanguage: 'ko',
      defaultAudioLanguage: 'ko',
    },
    status: {
      privacyStatus: event.privacy ?? 'unlisted',
      selfDeclaredMadeForKids: false,
      containsSyntheticMedia: event.synthetic ?? false,
    },
  };
  const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(bytes.length),
      'X-Upload-Content-Type': 'video/mp4',
    },
    body: JSON.stringify(meta),
  });
  if (!init.ok) throw new Error(`업로드 준비 실패: ${init.status} ${(await init.text()).slice(0, 300)}`);
  const put = await fetch(init.headers.get('location'), {
    method: 'PUT',
    headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(bytes.length) },
    body: bytes,
  });
  const v = await put.json().catch(() => ({}));
  if (!put.ok || !v.id) throw new Error(`업로드 실패: ${put.status} ${JSON.stringify(v.error ?? v).slice(0, 300)}`);
  const result = { id: v.id, url: `https://youtube.com/shorts/${v.id}`, status: v.status };
  console.log(JSON.stringify(result));
  return result;
};

// 소소 우체국 — 유튜브 쇼츠 업로드 Lambda (Node 22, 추가 패키지 없음, CloudFormation 인라인 코드라 4KB 이하 유지)
// 매일 모드 { daily: true }: START_DATE부터 지난 날 수로 manifest의 n번째 영상을 공개로 올림
// 직접 모드 { videoUrl, title, description, tags?, privacy? }: privacy 기본 unlisted
const { SSMClient, GetParametersCommand } = require('@aws-sdk/client-ssm');
const ssm = new SSMClient({});
const BASE = process.env.SHORTS_BASE;
const START = process.env.START_DATE;
const P = ['/tinyevent/yt/client-id', '/tinyevent/yt/client-secret', '/tinyevent/yt/refresh-token'];

async function token() {
  const r = await ssm.send(new GetParametersCommand({ Names: P, WithDecryption: true }));
  const m = Object.fromEntries(r.Parameters.map((p) => [p.Name, p.Value]));
  if (P.some((k) => !m[k])) throw new Error('SSM 파라미터가 비어 있어요');
  const t = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id: m[P[0]], client_secret: m[P[1]], refresh_token: m[P[2]], grant_type: 'refresh_token' }),
  });
  const j = await t.json();
  if (!j.access_token) throw new Error(`토큰 갱신 실패: ${j.error ?? t.status} ${j.error_description ?? ''}`);
  return j.access_token;
}

async function today(event) {
  if (!event.daily) return event;
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const n = Math.round((Date.parse(day) - Date.parse(START)) / 864e5);
  const m = await (await fetch(`${BASE}manifest.json`)).json();
  const v = m.videos[n];
  if (!v) return null;
  console.log(JSON.stringify({ day, n, no: v.no }));
  return { ...v, videoUrl: BASE + v.file, privacy: 'public' };
}

exports.handler = async (event = {}) => {
  const e = await today(event);
  if (!e) return { skip: '올릴 영상이 없어요' };
  const r = await fetch(e.videoUrl);
  if (!r.ok) throw new Error(`영상을 받지 못했어요: ${r.status}`);
  const bytes = Buffer.from(await r.arrayBuffer());
  const auth = `Bearer ${await token()}`;
  const meta = {
    snippet: { title: e.title, description: e.description ?? '', tags: e.tags ?? [], categoryId: '22', defaultLanguage: 'ko', defaultAudioLanguage: 'ko' },
    status: { privacyStatus: e.privacy ?? 'unlisted', selfDeclaredMadeForKids: false, containsSyntheticMedia: false },
  };
  const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(bytes.length), 'X-Upload-Content-Type': 'video/mp4' },
    body: JSON.stringify(meta),
  });
  if (!init.ok) throw new Error(`업로드 준비 실패: ${init.status} ${(await init.text()).slice(0, 300)}`);
  const put = await fetch(init.headers.get('location'), { method: 'PUT', headers: { 'Content-Type': 'video/mp4' }, body: bytes });
  const v = await put.json().catch(() => ({}));
  if (!put.ok || !v.id) throw new Error(`업로드 실패: ${put.status} ${JSON.stringify(v.error ?? v).slice(0, 300)}`);
  const out = { id: v.id, url: `https://youtube.com/shorts/${v.id}`, status: v.status.privacyStatus };
  console.log(JSON.stringify(out));
  return out;
};

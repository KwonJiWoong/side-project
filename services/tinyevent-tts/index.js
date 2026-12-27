// 소소 우체국 TTS — 구글 TTS로 문장을 읽어 S3에 음성 파일을 둔다 (키는 SSM에서만 읽고 밖으로 내보내지 않는다)
// 입력: { voices: true } 한국어 목소리 목록 / { sign: [key] } 내려받기 주소 / { items: [{ id, text }], voice, prefix, rate } 문장마다 wav 저장
const { SSMClient, GetParameterCommand } = require('@aws-sdk/client-ssm');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const ssm = new SSMClient({});
const s3 = new S3Client({ forcePathStyle: true });
const HOST = 'https://texttospeech.googleapis.com/v1';

async function apiKey() {
  const r = await ssm.send(new GetParameterCommand({ Name: process.env.KEY_PARAM, WithDecryption: true }));
  return r.Parameter.Value.trim();
}

async function call(path, key, body) {
  const res = await fetch(`${HOST}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`구글 TTS ${res.status}: ${text.split(key).join('***').slice(0, 400)}`);
  return JSON.parse(text);
}

exports.handler = async (event = {}) => {
  if (event.sign) {
    // 내려받기 주소 (15분) — 작업 공간에서 열리는 경로형 주소로 만든다
    const urls = [];
    for (const Key of event.sign) urls.push(await getSignedUrl(s3, new GetObjectCommand({ Bucket: process.env.BUCKET, Key }), { expiresIn: 900 }));
    return { urls };
  }
  const key = await apiKey();
  if (event.voices) {
    const r = await call('/voices?languageCode=ko-KR', key);
    return { voices: (r.voices || []).filter((v) => /Chirp3-HD/.test(v.name)).map((v) => `${v.name} ${v.ssmlGender}`) };
  }
  const prefix = (event.prefix || 'tts/').replace(/^\/+/, '');
  const out = [];
  for (const it of event.items || []) {
    const audioConfig = { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 };
    if (event.rate) audioConfig.speakingRate = event.rate;
    const r = await call('/text:synthesize', key, {
      input: { text: it.text },
      voice: { languageCode: 'ko-KR', name: it.voice || event.voice },
      audioConfig,
    });
    const buf = Buffer.from(r.audioContent, 'base64');
    const Key = `${prefix}${it.id}.wav`;
    await s3.send(new PutObjectCommand({ Bucket: process.env.BUCKET, Key, Body: buf, ContentType: 'audio/wav' }));
    out.push({ id: it.id, key: Key, bytes: buf.length, chars: it.text.length });
  }
  return { bucket: process.env.BUCKET, files: out };
};

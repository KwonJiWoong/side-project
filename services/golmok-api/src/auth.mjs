/* PIN 저장(해시) · 로그인 토큰 (서명) */
import { scryptSync, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';

export const TOKEN_DAYS = 30;          // 한 번 들어가면 30일 동안 다시 묻지 않음
export const MAX_FAILS = 5;            // 이만큼 틀리면
export const LOCK_MINUTES = 15;        // 이 시간 동안 잠금

export function hashPin(pin, salt = randomBytes(16).toString('base64url')) {
  return { salt, hash: scryptSync(pin, salt, 32).toString('base64url') };
}
export function checkPin(pin, salt, hash) {
  const got = scryptSync(pin, salt, 32);
  const want = Buffer.from(hash, 'base64url');
  return got.length === want.length && timingSafeEqual(got, want);
}

const sign = (body, secret) => createHmac('sha256', secret).update(body).digest('base64url');

/* 토큰 = base64url({s: 가게, v: 토큰 버전, e: 만료}) . 서명 */
export function makeToken(shop, version, secret, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ s: shop, v: version, e: Math.floor(now / 1000) + TOKEN_DAYS * 86400 })).toString('base64url');
  return body + '.' + sign(body, secret);
}
export function readToken(token, secret, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 512 || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const want = sign(body, secret);
  if (!sig || sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!data.s || typeof data.e !== 'number' || data.e * 1000 < now) return null;
    return data;
  } catch (e) { return null; }
}

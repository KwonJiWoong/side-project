// 소원탑 서버 공통: 입력 검사, 날짜, 저장소 다루기
import { createHash } from 'node:crypto';

export const KEEP_DAYS = 30;                 // 남긴 탑을 서버에 두는 날 수 (처리방침과 같아야 해요)
export const KINDS = ['health', 'pass', 'family', 'love', 'work', 'just'];
const MAX_STONES = 8, MAX_PTS = 26 * 3, MAX_REPLAY_NUMS = 9000, MAX_FRAMES = 700;

export const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
export const pubId = (anon, day) => createHash('sha256').update(anon + ':' + day).digest('hex').slice(0, 16);
export const expireAt = (nowMs) => Math.floor(nowMs / 1000) + KEEP_DAYS * 86400;

const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const r3 = (v) => Math.round(v * 1000) / 1000;
const isAnon = (v) => typeof v === 'string' && /^[0-9a-f-]{32,40}$/.test(v);
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isColor = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

function shape(s) {
  if (!s || !Array.isArray(s.pts) || s.pts.length < 12 || s.pts.length > MAX_PTS || s.pts.length % 3) return null;
  if (!s.pts.every((v) => num(v, -2, 2)) || !isColor(s.color)) return null;
  return { pts: s.pts.map(r3), color: s.color.toLowerCase() };
}
function pose(t) {
  if (!Array.isArray(t) || t.length !== 7) return null;
  if (!t.slice(0, 3).every((v) => num(v, -6, 6)) || !t.slice(3).every((v) => num(v, -1.001, 1.001))) return null;
  return t.map(r3);
}

// 탑 높이(cm): 돌마다 꼭짓점을 기울기대로 돌려 가장 높은 점을 찾아요. 화면과 같은 셈법(1 = 30cm)이고,
// 올라온 숫자를 믿지 않고 돌 모양으로 서버가 직접 계산해요
export const CM_PER_UNIT = 30;
export function heightCm(stones) {
  let top = 0;
  for (const s of stones) {
    const [, ty, , qx, qy, qz, qw] = s.t;
    for (let i = 0; i < s.pts.length; i += 3) {
      const x = s.pts[i], y = s.pts[i + 1], z = s.pts[i + 2];
      // 사원수로 돌린 뒤의 y 좌표만 계산
      const ry = 2 * (qx * qy + qw * qz) * x + (1 - 2 * (qx * qx + qz * qz)) * y + 2 * (qy * qz - qw * qx) * z;
      top = Math.max(top, ty + ry);
    }
  }
  return Math.round(top * CM_PER_UNIT);
}

// 올라온 탑을 검사해서 저장할 모양으로 바꿔요. 틀리면 이유를 돌려줘요
export function cleanTower(body, nowMs) {
  if (!body || !isAnon(body.anon)) return { error: 'anon' };
  if (!isDay(body.day) || Math.abs(Date.parse(body.day) - Date.parse(dayOf(nowMs))) > 2 * 86400000) return { error: 'day' };
  const kinds = Array.isArray(body.kinds) ? body.kinds.filter((k) => KINDS.includes(k)).slice(0, 3) : [];
  if (!kinds.length) kinds.push('just');
  if (!Array.isArray(body.stones) || body.stones.length < 3 || body.stones.length > MAX_STONES) return { error: 'stones' };
  const stones = [];
  for (const s of body.stones) {
    const sh = shape(s), t = pose(s && s.t);
    if (!sh || !t || t[1] < -0.5 || t[1] > 5) return { error: 'stone' };
    stones.push({ ...sh, t });
  }
  let replay = null;
  const rp = body.replay;
  if (rp && Array.isArray(rp.shapes) && Array.isArray(rp.frames) && rp.shapes.length <= MAX_STONES && rp.frames.length <= MAX_FRAMES) {
    const shapes = rp.shapes.map(shape);
    let count = 0, ok = shapes.every(Boolean);
    const frames = [];
    for (const f of ok ? rp.frames : []) {
      // 한 장면: [지난 시간(0.1초 단위), 돌 번호, x, y, z, qx, qy, qz, qw, 돌 번호, ...]
      if (!Array.isArray(f) || f.length < 9 || (f.length - 1) % 8 || !num(f[0], 0, 600)) { ok = false; break; }
      const out = [Math.round(f[0])];
      for (let i = 1; i < f.length; i += 8) {
        const p = pose(f.slice(i + 1, i + 8));
        if (!Number.isInteger(f[i]) || f[i] < 0 || f[i] >= shapes.length || !p) { ok = false; break; }
        out.push(f[i], ...p);
      }
      if (!ok) break;
      count += out.length; frames.push(out);
      if (count > MAX_REPLAY_NUMS) { ok = false; break; }
    }
    if (ok && frames.length >= 2) replay = { shapes, frames };
  }
  return { anon: body.anon, day: body.day, kinds, stones, replay };
}

// 저장소: pk/sk 두 열짜리 표 하나. 테스트에서는 같은 모양의 가짜를 넣어요
export function makeStore(db) {
  return {
    async putTower(t, nowMs) {
      const id = pubId(t.anon, t.day), exp = expireAt(nowMs);
      const cm = heightCm(t.stones);
      await db.put({ pk: 'DAY#' + t.day, sk: 'T#' + t.anon, id, day: t.day, kinds: t.kinds, stones: JSON.stringify(t.stones), cm, hasReplay: !!t.replay, at: nowMs, expireAt: exp });
      if (t.replay) await db.put({ pk: 'RP#' + t.day, sk: id, replay: JSON.stringify(t.replay), expireAt: exp });
      else await db.del('RP#' + t.day, id);
      return { id, cm };
    },
    // 가까운 날부터 거슬러 올라가며 want개가 찰 때까지 모아요
    async recentTowers(nowMs, want) {
      const out = [];
      for (let d = -1; d < KEEP_DAYS && out.length < want; d++) {      // -1: 시간대가 앞선 곳의 "내일" 날짜
        const day = dayOf(nowMs - d * 86400000);
        const rows = await db.query('DAY#' + day, 60);
        rows.sort((a, b) => b.at - a.at);
        for (const r of rows) { if (out.length < want) out.push({ id: r.id, day: r.day, kinds: r.kinds, stones: JSON.parse(r.stones), hasReplay: !!r.hasReplay }); }
      }
      return out;
    },
    async replay(day, id) {
      const r = await db.get('RP#' + day, id);
      return r ? JSON.parse(r.replay) : null;
    },
    // 지금 접속한 사람 수(실시간 접속 목록), 그날 남겨진 탑 수, 그날 가장 높은 탑. 숫자만 내보내요
    async stats(day) {
      const [now, cms] = await Promise.all([db.count('CONN'), db.cms('DAY#' + day)]);
      return { now, today: cms.length, best: cms.reduce((a, b) => Math.max(a, b), 0) };      // best: 그날 가장 높은 탑(cm)
    },
    async deleteMine(anon, nowMs) {
      let n = 0;
      for (let d = -1; d <= KEEP_DAYS; d++) {
        const day = dayOf(nowMs - d * 86400000);
        const r = await db.get('DAY#' + day, 'T#' + anon);
        if (r) { await db.del('DAY#' + day, 'T#' + anon); await db.del('RP#' + day, r.id); n++; }
      }
      return n;
    },
  };
}
export { isAnon, isDay };

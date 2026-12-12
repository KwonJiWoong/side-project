// ===== 풍경 그림 (Canvas) =====
import type { SceneName } from './site';

type State = {
  w: number;
  h: number;
  t: number;
  S: number; // 모닥불 기준 크기
  S2: number; // 비 기준 크기
  d: number; // 입자 밀도
  sp: number; // 속도 배율
  reduced: boolean;
};

type Painter = {
  bg: string;
  reset: (s: State) => void;
  update: (s: State, dt: number) => void;
  draw: (s: State, g: CanvasRenderingContext2D) => void;
};

export type Scene = {
  name: SceneName;
  resize: () => void;
  update: (dt: number) => void;
  draw: () => void;
  warm: (sec: number) => void;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// ----- 공통 도구 -----
const TAU = Math.PI * 2;
// 부드러운 흔들림 (여러 사인파를 섞음)
const nz = (x: number) => Math.sin(x) * 0.5 + Math.sin(x * 2.13 + 1.3) * 0.3 + Math.sin(x * 4.71 + 2.1) * 0.2;
function layerOf(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
const ctx = (c: HTMLCanvasElement) => c.getContext('2d') as CanvasRenderingContext2D;
// 가운데가 밝고 가장자리로 사라지는 빛 점
function sprite(r: number, g: number, b: number, size = 64): HTMLCanvasElement {
  const c = layerOf(size, size), x = ctx(c);
  const gr = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
  gr.addColorStop(0.35, `rgba(${r},${g},${b},0.45)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr;
  x.fillRect(0, 0, size, size);
  return c;
}
let grainTile: HTMLCanvasElement | null = null;
function addGrain(g: CanvasRenderingContext2D, w: number, h: number, a: number) {
  if (!grainTile) {
    grainTile = layerOf(160, 160);
    const x = ctx(grainTile), d = x.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
  }
  g.save();
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = a;
  const ox = (Math.random() * 160) | 0, oy = (Math.random() * 160) | 0;
  for (let y = -oy; y < h; y += 160) for (let x = -ox; x < w; x += 160) g.drawImage(grainTile, x, y);
  g.restore();
}

// ----- 모닥불 (사진 느낌: 검은 통나무 실루엣 + 불을 향한 가장자리 빛) -----
type Log = {
  bx: number; by: number; mx: number; my: number; tx: number; ty: number;
  th: number; ph: number; front: boolean; jit: number[]; C: number[][];
};
type Tongue = { u: number; hb: number; wd: number; ph: number; sp: number; yb: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; ph: number };
type Coal = { x: number; y: number; r: number; ph: number };

function fire(): Painter {
  const glowSpr = sprite(255, 150, 60), emberSpr = sprite(255, 190, 90), coalSpr = sprite(255, 90, 25);
  let fl = layerOf(1, 1), fx = ctx(fl), backL = layerOf(1, 1), frontL = layerOf(1, 1), ground = layerOf(1, 1);
  let tongues: Tongue[] = [], back: Log[] = [], front: Log[] = [], coals: Coal[] = [], sparks: Spark[] = [];
  let S = 1, cx = 0, base = 0;

  const qp = (s: Log, u: number) => [
    (1 - u) ** 2 * s.bx + 2 * (1 - u) * u * s.mx + u * u * s.tx,
    (1 - u) ** 2 * s.by + 2 * (1 - u) * u * s.my + u * u * s.ty,
  ];
  // 통나무를 고르게 둘러 원뿔로 세움
  function log(isFront: boolean, i: number, n: number): Log {
    const a = 0.12 + ((Math.PI - 0.24) * (i + rand(0.15, 0.85))) / n, side = Math.cos(a);
    const bx = cx + side * S * (isFront ? rand(0.18, 0.27) : rand(0.13, 0.22)), by = base + (isFront ? 1 : -1) * Math.sin(a) * S * (isFront ? 0.04 : 0.025);
    // 뒤 장작은 낮은 원뿔, 앞 장작은 바닥에 눕힘
    const tx = cx + side * S * (isFront ? rand(0.03, 0.09) : rand(0, 0.03));
    const ty = base - S * (isFront ? rand(0.015, 0.05) : rand(0.08, 0.14) * (1 - Math.abs(side) * 0.3));
    const len = Math.hypot(tx - bx, ty - by), bend = rand(-0.06, 0.06) * len;
    return {
      bx, by, tx, ty,
      mx: (bx + tx) / 2 - ((ty - by) / len) * bend,
      my: (by + ty) / 2 + ((tx - bx) / len) * bend,
      th: S * rand(0.018, 0.034), ph: rand(0, TAU), front: isFront,
      jit: Array.from({ length: 13 }, () => rand(-1, 1)), C: [],
    };
  }
  function outline(s: Log) {
    const N = 12, Lp: number[][] = [], Rp: number[][] = [], C: number[][] = [];
    const fxp = cx, fyp = base - S * 0.12;
    for (let i = 0; i <= N; i++) {
      const u = i / N, [x, y] = qp(s, u), [x2, y2] = qp(s, Math.min(1, u + 0.02)), [x0, y0] = qp(s, Math.max(0, u - 0.02));
      const tx = x2 - x0, ty = y2 - y0, tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
      // 굵기가 고르지 않고, 불에 닿는 끝은 타서 가늘어짐
      const half = (s.th / 2) * (1 - 0.35 * u * u) * (1 + 0.16 * s.jit[i]);
      Lp.push([x + nx * half, y + ny * half]);
      Rp.push([x - nx * half, y - ny * half]);
      const side = Math.sign((fxp - x) * nx + (fyp - y) * ny) || 1;
      C.push([x + nx * half * side * 0.7, y + ny * half * side * 0.7, u]);
    }
    return { Lp, Rp, C };
  }
  function logBody(g: CanvasRenderingContext2D, s: Log) {
    const { Lp, Rp, C } = outline(s);
    s.C = C;
    g.beginPath();
    g.moveTo(Lp[0][0], Lp[0][1]);
    Lp.forEach((q) => g.lineTo(q[0], q[1]));
    const [ex, ey] = qp(s, 1);
    g.lineTo(ex + s.jit[0] * s.th * 0.2, ey - s.th * 0.15);
    for (let i = Rp.length - 1; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]);
    g.closePath();
    g.fillStyle = s.front ? '#0a0604' : '#110a06';
    g.fill();
  }
  function drawRim(g: CanvasRenderingContext2D, s: Log, t: number) {
    const f = 0.7 + 0.3 * nz(t * 2.4 + s.ph), C = s.C;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = s.th * 0.22;
    const gr = g.createLinearGradient(C[0][0], C[0][1], C[C.length - 1][0], C[C.length - 1][1]);
    C.forEach(([, , u], i) => {
      const patch = Math.max(0, nz(i * 1.3 + s.ph * 3 + t * 0.4));
      const a = u * (0.15 + 0.85 * patch) * f * (s.front ? 0.8 : 0.55);
      gr.addColorStop(u, `rgba(255,${(110 + 70 * u) | 0},45,${a.toFixed(3)})`);
    });
    g.strokeStyle = gr;
    g.beginPath();
    g.moveTo(C[0][0], C[0][1]);
    C.forEach((q) => g.lineTo(q[0], q[1]));
    g.stroke();
    const [ex, ey] = qp(s, 1);
    g.globalAlpha = 0.45 + 0.3 * nz(t * 1.6 + s.ph);
    const es = s.th * 1.8;
    g.drawImage(coalSpr, ex - es / 2, ey - es / 2, es, es);
    g.restore();
  }

  return {
    bg: '#040302',
    reset(s) {
      const { w, h } = s;
      S = Math.min(w * 0.9, h * 1.5);
      cx = w / 2;
      base = h * 0.78;
      fl = layerOf(w, h);
      fx = ctx(fl);
      tongues = Array.from({ length: 22 }, () => {
        const u = Math.random() + Math.random() - 1;
        return { u, hb: rand(0.45, 1) * (1 - Math.abs(u) * 0.55), wd: rand(0.035, 0.08), ph: rand(0, 50), sp: rand(0.9, 1.7), yb: rand(-0.05, 0.02) };
      });
      back = Array.from({ length: 12 }, (_, i) => log(false, i, 12));
      front = Array.from({ length: 4 }, (_, i) => log(true, i, 4));
      backL = layerOf(w, h);
      frontL = layerOf(w, h);
      back.forEach((l) => logBody(ctx(backL), l));
      front.forEach((l) => logBody(ctx(frontL), l));
      coals = Array.from({ length: 26 }, () => ({ x: cx + (Math.random() + Math.random() - 1) * S * 0.16, y: base + rand(-0.012, 0.018) * S, r: rand(0.02, 0.05) * S, ph: rand(0, TAU) }));
      // 바닥(흙·재)은 한 번만 그림
      ground = layerOf(w, h);
      const gx = ctx(ground);
      gx.fillStyle = '#040302';
      gx.fillRect(0, 0, w, h);
      gx.filter = `blur(${Math.max(1, S * 0.004)}px)`;
      for (let i = 0; i < 500; i++) {
        const a = rand(0, TAU), d = Math.pow(Math.random(), 0.7) * S * 0.6;
        const x = cx + Math.cos(a) * d, y = base + Math.sin(a) * d * 0.22, k = Math.max(0, 1 - d / (S * 0.6));
        gx.fillStyle = `rgba(${(80 + 70 * k) | 0},${(45 + 25 * k) | 0},${(22 + 10 * k) | 0},${0.1 + 0.4 * k})`;
        gx.beginPath();
        gx.arc(x, y, rand(0.6, 2), 0, TAU);
        gx.fill();
      }
      gx.fillStyle = 'rgba(60,50,44,0.25)';
      gx.beginPath();
      gx.ellipse(cx, base + S * 0.01, S * 0.2, S * 0.03, 0, 0, TAU);
      gx.fill();
      gx.filter = 'none';
      sparks = [];
    },
    update(s, dt) {
      if (!s.reduced && Math.random() < dt * 7) {
        sparks.push({ x: cx + rand(-1, 1) * S * 0.05, y: base - S * rand(0.15, 0.3), vx: rand(-0.03, 0.03) * S, vy: -rand(0.15, 0.32) * S, life: rand(0.8, 2.2), ph: rand(0, TAU) });
      }
      sparks = sparks.filter((e) => (e.life -= dt) > 0);
      sparks.forEach((e) => {
        e.x += (e.vx + nz(s.t * 3 + e.ph) * S * 0.05) * dt;
        e.y += e.vy * dt;
      });
    },
    draw(s, g) {
      const { w, h, t } = s, flick = 0.85 + 0.15 * nz(t * 2.6);
      g.drawImage(ground, 0, 0, w, h);
      // 주변 불빛과 숯불 바닥
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.28 * flick;
      const gs = S * 1.3;
      g.drawImage(glowSpr, cx - gs / 2, base - S * 0.15 - gs / 2, gs, gs);
      g.globalAlpha = 0.5 * flick;
      g.save();
      g.translate(cx, base);
      g.scale(1, 0.22);
      const bs = S * 0.75;
      g.drawImage(glowSpr, -bs / 2, -bs / 2, bs, bs);
      g.restore();
      coals.forEach((c) => {
        g.globalAlpha = 0.22 + 0.2 * nz(t * 1.2 + c.ph);
        g.drawImage(coalSpr, c.x - c.r, c.y - c.r * 0.5, c.r * 2, c.r);
      });
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      // 불길: 끝이 뾰족한 불 줄기 22개를 겹쳐 그림
      const amp = s.reduced ? 0.35 : 1;
      fx.globalCompositeOperation = 'source-over';
      fx.clearRect(0, 0, fl.width, fl.height);
      fx.globalCompositeOperation = 'lighter';
      tongues.forEach((tg) => {
        const tt = t * tg.sp + tg.ph;
        const Ht = S * 0.62 * tg.hb * (0.72 + 0.28 * (0.5 + 0.5 * nz(tt * 1.3)) * amp + (1 - amp) * 0.14);
        const x0 = cx + tg.u * S * 0.16, wd = S * tg.wd, M = 30, L: number[][] = [], Rr: number[][] = [];
        for (let i = 0; i <= M; i++) {
          const yy = i / M, y = base + S * tg.yb - Ht * yy;
          const off = amp * (nz(tt * 2.4 - yy * 3.2) * 0.55 + nz(tt * 5.1 - yy * 6) * 0.25) * Ht * 0.18 * yy;
          const half = wd * Math.pow(1 - yy, 0.75) * (1 + 0.18 * nz(tt * 3 + yy * 5));
          L.push([x0 + off - half, y]);
          Rr.push([x0 + off + half, y]);
        }
        const P = L.concat(Rr.reverse());
        fx.beginPath();
        fx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
        for (let i = 1; i < P.length; i++) {
          const q = P[(i + 1) % P.length];
          fx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + q[0]) / 2, (P[i][1] + q[1]) / 2);
        }
        fx.closePath();
        const gr = fx.createLinearGradient(0, base, 0, base - Ht);
        gr.addColorStop(0, 'rgba(255,225,150,0)');
        gr.addColorStop(0.07, 'rgba(255,225,150,0.32)');
        gr.addColorStop(0.2, 'rgba(255,200,90,0.32)');
        gr.addColorStop(0.5, 'rgba(255,135,30,0.3)');
        gr.addColorStop(0.8, 'rgba(220,65,12,0.2)');
        gr.addColorStop(1, 'rgba(170,35,8,0)');
        fx.fillStyle = gr;
        fx.fill();
      });
      g.globalCompositeOperation = 'lighter';
      g.save();
      g.filter = `blur(${Math.max(5, S * 0.022)}px)`;
      g.globalAlpha = 0.4;
      g.drawImage(fl, 0, 0, w, h);
      g.restore();
      g.drawImage(fl, 0, 0, w, h);
      // 뒤쪽 통나무: 반투명한 불길 너머로 어둡게 비쳐 보임
      g.globalCompositeOperation = 'source-over';
      g.drawImage(backL, 0, 0, w, h);
      back.forEach((l) => drawRim(g, l, t));
      // 통나무 앞으로 넘실대는 불길을 한 번 더 옅게
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.3;
      g.drawImage(fl, 0, 0, w, h);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      // 앞쪽 통나무 (바닥에 눕혀 불길 아래쪽만 가림)
      g.drawImage(frontL, 0, 0, w, h);
      front.forEach((l) => drawRim(g, l, t));
      // 날리는 불티
      g.globalCompositeOperation = 'lighter';
      sparks.forEach((e) => {
        g.globalAlpha = Math.min(1, e.life) * (0.6 + 0.4 * Math.sin(t * 11 + e.ph));
        const sz = S * 0.014;
        g.drawImage(emberSpr, e.x - sz / 2, e.y - sz / 2, sz, sz);
      });
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      addGrain(g, w, h, 0.018);
    },
  };
}

// ----- 비 (밤 도시 창문: 유리에 맺힌 물방울 속에 불빛이 거꾸로 비침) -----
type Drop = { x: number; y: number; r: number; pts: number[][]; age: number; life: number };
type Streak = { x: number; y: number; l: number; v: number; wd: number; a: number };
type Car = { x: number; y: number; v: number; spr: HTMLCanvasElement; s: number };

function dropPts(r: number): number[][] {
  const n = 9, k = rand(0.85, 1.15), pts: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, rr = r * (1 + rand(-0.1, 0.1)), s = Math.sin(a);
    pts.push([Math.cos(a) * rr, s * rr * k * (s > 0 ? 1.08 : 0.96)]);
  }
  return pts;
}
function dropPath(g: CanvasRenderingContext2D, x: number, y: number, pts: number[][], sc: number) {
  const n = pts.length;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const p = pts[i % n], q = pts[(i + 1) % n];
    const mx = x + ((p[0] + q[0]) / 2) * sc, my = y + ((p[1] + q[1]) / 2) * sc;
    if (i) g.quadraticCurveTo(x + p[0] * sc, y + p[1] * sc, mx, my);
    else g.moveTo(mx, my);
  }
  g.closePath();
}
// 거의 투명한 물방울: 뒤 풍경이 거꾸로 비치고 테두리는 아주 옅게
function drawDrop(g: CanvasRenderingContext2D, src: HTMLCanvasElement, x: number, y: number, r: number, pts: number[][], sc = 1) {
  const rr = r * sc;
  if (rr < 1.2) {
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(x, y, 1, 1);
    return;
  }
  const baseT = g.getTransform();
  g.save();
  dropPath(g, x, y, pts, sc);
  g.clip();
  g.translate(x, y);
  g.scale(1, -1);
  const m = rr * 4;
  g.drawImage(src, x - m, y - m, m * 2, m * 2, -rr * 1.1, -rr * 1.1, rr * 2.2, rr * 2.2);
  g.setTransform(baseT);
  const e = g.createRadialGradient(x, y - rr * 0.1, rr * 0.55, x, y, rr * 1.1);
  e.addColorStop(0, 'rgba(0,0,0,0)');
  e.addColorStop(1, 'rgba(0,0,0,0.22)');
  g.fillStyle = e;
  g.fillRect(x - rr * 1.2, y - rr * 1.2, rr * 2.4, rr * 2.4);
  g.restore();
  g.fillStyle = 'rgba(255,255,255,0.4)';
  g.beginPath();
  g.ellipse(x - rr * 0.3, y - rr * 0.36, rr * 0.11, rr * 0.07, -0.6, 0, TAU);
  g.fill();
}
function paintCity(x: CanvasRenderingContext2D, w: number, h: number, S: number) {
  const b = x.createLinearGradient(0, 0, 0, h);
  b.addColorStop(0, '#070b16');
  b.addColorStop(0.6, '#10131c');
  b.addColorStop(1, '#16121a');
  x.fillStyle = b;
  x.fillRect(0, 0, w, h);
  x.filter = `blur(${Math.max(5, S * 0.03)}px)`;
  x.fillStyle = '#0b0e16';
  for (let i = 0; i < 9; i++) x.fillRect(rand(-0.1, 1) * w, rand(0.3, 0.55) * h, rand(0.08, 0.2) * w, h);
  const cols = ['255,196,120', '255,176,90', '235,238,255', '255,110,80', '150,200,255'], wt = [0.5, 0.2, 0.15, 0.08, 0.07];
  for (let i = 0; i < 60; i++) {
    let u = Math.random(), k = 0;
    while (k < wt.length - 1 && u > wt[k]) { u -= wt[k]; k++; }
    const y = rand(0.35, 0.98) * h, r = rand(0.008, 0.03) * S * (0.6 + y / h);
    x.fillStyle = `rgba(${cols[k]},${rand(0.25, 0.75)})`;
    x.beginPath();
    x.arc(rand(0, w), y, r, 0, TAU);
    x.fill();
  }
  x.filter = 'none';
  const f = x.createLinearGradient(0, 0, 0, h);
  f.addColorStop(0, 'rgba(140,160,190,0.06)');
  f.addColorStop(1, 'rgba(0,0,0,0.12)');
  x.fillStyle = f;
  x.fillRect(0, 0, w, h);
}

function rain(): Painter {
  const carW = sprite(240, 240, 255), carR = sprite(255, 80, 60), carY = sprite(255, 190, 110);
  // 화면 크기와 상관없이 같은 밀도. 물방울은 1~3분에 걸쳐 아주 천천히 마름
  const COUNT = 95, LIFE: [number, number] = [70, 160];
  let bg = layerOf(1, 1), glass = layerOf(1, 1), gx = ctx(glass);
  let drops: Drop[] = [], fresh: { d: Drop; k: number }[] = [], streaks: Streak[] = [], cars: Car[] = [];
  let S = 1, W = 1, H = 1, hitAcc = 0, redraw = 0;
  const dropR = () => S * (0.004 + 0.026 * Math.pow(Math.random(), 2.3));
  const mkDrop = (r: number): Drop => ({ x: rand(0, 1), y: rand(0, 1), r, pts: dropPts(r), age: 0, life: rand(LIFE[0], LIFE[1]) * Math.sqrt(r / (S * 0.023)) + 40 });
  function paintGlass() {
    gx.clearRect(0, 0, W, H);
    drops.forEach((d) => drawDrop(gx, bg, d.x * W, d.y * H, d.r, d.pts, Math.max(0, 1 - d.age / d.life) ** 0.5));
  }
  return {
    bg: '#070b16',
    reset(s) {
      W = s.w; H = s.h; S = Math.min(W, H);
      bg = layerOf(W, H);
      paintCity(ctx(bg), W, H, S);
      glass = layerOf(W, H);
      gx = ctx(glass);
      const n = Math.round((COUNT * W * H) / (S * S));
      drops = Array.from({ length: n }, () => { const d = mkDrop(dropR()); d.age = rand(0, d.life * 0.8); return d; });
      fresh = [];
      paintGlass();
      const mk = (n: number, l0: number, l1: number, v: number, wd: number, a0: number, a1: number): Streak[] =>
        Array.from({ length: n }, () => ({ x: rand(0, W), y: rand(0, H), l: rand(l0, l1) * S, v: rand(v * 0.85, v * 1.15) * H, wd, a: rand(a0, a1) }));
      streaks = [...mk(60, 0.03, 0.06, 1.1, 0.8, 0.04, 0.09), ...mk(14, 0.08, 0.14, 1.9, 1.8, 0.03, 0.06)];
      cars = Array.from({ length: 4 }, (_, i) => ({ x: rand(0, W), y: rand(0.72, 0.9) * H, v: rand(0.015, 0.035) * W * (i % 2 ? 1 : -1), spr: i % 2 ? carR : i === 0 ? carW : carY, s: rand(0.08, 0.13) * S }));
    },
    update(s, dt) {
      const sp = s.sp;
      cars.forEach((c) => {
        c.x += c.v * dt * sp;
        if (c.x < -c.s) c.x = W + c.s;
        if (c.x > W + c.s) c.x = -c.s;
      });
      streaks.forEach((st) => {
        st.y += st.v * dt * (s.reduced ? 0.3 : 1);
        if (st.y > H + st.l) { st.y = -st.l; st.x = rand(0, W); }
      });
      // 물방울이 아주 조금씩 마르고, 새 빗방울이 가끔 톡 맺힘
      const n = drops.length;
      drops.forEach((d) => (d.age += dt));
      drops = drops.filter((d) => d.age < d.life);
      hitAcc += (dt * n) / 110;
      while (hitAcc > 1) { hitAcc--; fresh.push({ d: mkDrop(dropR()), k: 0 }); }
      fresh = fresh.filter((f) => {
        f.k += dt / 0.15;
        if (f.k >= 1) { drops.push(f.d); drawDrop(gx, bg, f.d.x * W, f.d.y * H, f.d.r, f.d.pts, 1); return false; }
        return true;
      });
      redraw += dt;
      if (redraw > 2) { redraw = 0; paintGlass(); }
    },
    draw(s, g) {
      g.drawImage(bg, 0, 0, W, H);
      // 천천히 지나가는 차 불빛
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.35;
      cars.forEach((c) => g.drawImage(c.spr, c.x - c.s / 2, c.y - c.s / 2, c.s, c.s));
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      // 창 너머 빗줄기 (먼 것 가늘게, 가까운 것 굵고 흐리게)
      g.strokeStyle = 'rgb(190,205,235)';
      g.lineCap = 'round';
      streaks.forEach((st) => {
        g.globalAlpha = st.a;
        g.lineWidth = Math.max(0.8, S * 0.0012 * st.wd);
        g.beginPath();
        g.moveTo(st.x, st.y);
        g.lineTo(st.x - st.l * 0.06, st.y - st.l);
        g.stroke();
      });
      g.globalAlpha = 1;
      g.drawImage(glass, 0, 0, W, H);
      fresh.forEach((f) => drawDrop(g, bg, f.d.x * W, f.d.y * H, f.d.r, f.d.pts, 0.4 + 0.6 * f.k));
    },
  };
}

// ----- 눈 내리는 밤 -----
function snow(): Painter {
  const LAYERS = [
    { n: 70, size: [1, 1.8], spd: [10, 20], a: [0.35, 0.5], amp: 6 },
    { n: 50, size: [1.8, 3], spd: [22, 38], a: [0.55, 0.75], amp: 12 },
    { n: 25, size: [3, 5], spd: [40, 65], a: [0.8, 0.95], amp: 20 },
  ];
  type Flake = { x0: number; y: number; r: number; spd: number; a: number; f: number; ph: number; amp: number };
  let flakes: Flake[][] = [[], [], []];

  return {
    bg: '#151b26',
    reset(s) {
      flakes = LAYERS.map((L) => {
        const list: Flake[] = [];
        for (let i = 0; i < L.n * s.d; i++) {
          list.push({
            x0: rand(0, s.w), y: rand(0, s.h), r: rand(L.size[0], L.size[1]), spd: rand(L.spd[0], L.spd[1]) * s.sp,
            a: rand(L.a[0], L.a[1]), f: rand(0.3, 0.8), ph: rand(0, 6), amp: L.amp,
          });
        }
        return list;
      });
    },
    update(s, dt) {
      flakes.forEach((list) => list.forEach((f) => {
        f.y += f.spd * dt;
        if (f.y > s.h + 6) { f.y = -6; f.x0 = rand(0, s.w); }
      }));
    },
    draw(s, g) {
      // 달
      const mr = Math.max(14, Math.min(s.w, s.h) * 0.045), mx = s.w * 0.82, my = s.h * 0.18;
      const halo = g.createRadialGradient(mx, my, 0, mx, my, mr * 4);
      halo.addColorStop(0, 'rgba(233,228,210,0.14)');
      halo.addColorStop(1, 'rgba(233,228,210,0)');
      g.fillStyle = halo;
      g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
      g.fillStyle = 'rgba(233,228,210,0.9)';
      g.beginPath();
      g.arc(mx, my, mr, 0, Math.PI * 2);
      g.fill();

      const drawFlakes = (list: Flake[]) => {
        g.fillStyle = '#f4f6fa';
        list.forEach((f) => {
          g.globalAlpha = f.a;
          g.beginPath();
          g.arc(f.x0 + Math.sin(s.t * f.f * s.sp + f.ph) * f.amp, f.y, f.r, 0, Math.PI * 2);
          g.fill();
        });
        g.globalAlpha = 1;
      };

      drawFlakes(flakes[0]);
      drawFlakes(flakes[1]);

      // 언덕
      g.fillStyle = '#222b3a';
      g.beginPath();
      g.ellipse(s.w * 0.2, s.h * 1.02, s.w * 0.55, s.h * 0.18, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#2b3546';
      g.beginPath();
      g.ellipse(s.w * 0.8, s.h * 1.06, s.w * 0.6, s.h * 0.2, 0, 0, Math.PI * 2);
      g.fill();

      drawFlakes(flakes[2]);
    },
  };
}

const makers: Record<SceneName, () => Painter> = { fire, rain, snow };

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// 캔버스 하나에 풍경 하나
export function createScene(canvas: HTMLCanvasElement, name: SceneName): Scene {
  const g = canvas.getContext('2d') as CanvasRenderingContext2D;
  const painter = makers[name]();
  const reduced = prefersReducedMotion();
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4;
  const s: State = { w: 0, h: 0, t: 0, S: 1, S2: 1, d: 1, sp: reduced ? 0.35 : 1, reduced };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    s.w = canvas.clientWidth || 300;
    s.h = canvas.clientHeight || 150;
    canvas.width = Math.round(s.w * dpr);
    canvas.height = Math.round(s.h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.S = Math.min(s.w, s.h * 1.4) / 1000;
    s.S2 = Math.max(0.6, Math.min(s.w, s.h) / 800);
    s.d = Math.min(1, Math.max(0.25, (s.w * s.h) / (1440 * 900))) * (lowEnd ? 0.6 : 1) * (reduced ? 0.5 : 1);
    painter.reset(s);
  }

  function update(dt: number) {
    dt = Math.min(dt, 0.1);
    s.t += dt;
    painter.update(s, dt);
  }

  function draw() {
    g.fillStyle = painter.bg;
    g.fillRect(0, 0, s.w, s.h);
    painter.draw(s, g);
  }

  // 처음 그릴 때 입자가 화면에 퍼져 있도록 미리 돌려 둠
  function warm(sec: number) {
    for (let i = 0; i < sec * 30; i++) update(1 / 30);
  }

  resize();
  return { name, resize, update, draw, warm };
}

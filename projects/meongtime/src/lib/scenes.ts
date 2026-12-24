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

// ----- 모닥불 -----
function fire(): Painter {
  const tongues = [
    { x: -110, h: 150, w: 80, ph: 2.4 }, { x: 110, h: 165, w: 80, ph: 3.1 },
    { x: -60, h: 235, w: 110, ph: 0 }, { x: 60, h: 250, w: 110, ph: 1.7 },
    { x: -25, h: 290, w: 120, ph: 4 }, { x: 30, h: 300, w: 120, ph: 5.2 },
    { x: 0, h: 345, w: 160, ph: 0.8 },
  ];
  const layers = [
    { c: '#c9572a', k: 1, a: 0.92 }, { c: '#e8893d', k: 0.7, a: 0.95 }, { c: '#f5cf84', k: 0.4, a: 1 },
  ];
  type Ember = { x: number; y: number; vx: number; vy: number; life: number; r: number; seed: number };
  let embers: Ember[] = [];
  let spawn = 0;

  function tongue(g: CanvasRenderingContext2D, x: number, by: number, w: number, h: number, sway: number) {
    g.beginPath();
    g.moveTo(x - w / 2, by);
    g.bezierCurveTo(x - w / 2, by - h * 0.45, x + sway - w * 0.18, by - h * 0.72, x + sway, by - h);
    g.bezierCurveTo(x + sway + w * 0.18, by - h * 0.72, x + w / 2, by - h * 0.45, x + w / 2, by);
    g.quadraticCurveTo(x, by + w * 0.28, x - w / 2, by);
    g.fill();
  }

  return {
    bg: '#0b0907',
    reset() { embers = []; },
    update(s, dt) {
      const S = s.S, cx = s.w / 2, base = s.h * 0.68;
      spawn += dt * 14 * s.d;
      while (spawn > 1) {
        spawn -= 1;
        embers.push({
          x: cx + rand(-80, 80) * S, y: base - rand(40, 170) * S,
          vx: rand(-15, 15) * S, vy: -rand(40, 110) * S * s.sp,
          life: rand(1.5, 3.5), r: Math.max(1, rand(1, 2.6) * S * 2), seed: rand(0, 6),
        });
      }
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x += (e.vx + Math.sin(s.t * 3 + e.seed) * 20 * S) * dt;
        e.y += e.vy * dt;
        e.life -= dt;
        if (e.life <= 0) embers.splice(i, 1);
      }
    },
    draw(s, g) {
      const S = s.S, cx = s.w / 2, base = s.h * 0.68, t = s.t * s.sp;
      const flick = 0.85 + 0.1 * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 7.3);

      // 불빛
      const glow = g.createRadialGradient(cx, base - 150 * S, 0, cx, base - 150 * S, 620 * S);
      glow.addColorStop(0, `rgba(226,120,52,${0.2 * flick})`);
      glow.addColorStop(1, 'rgba(226,120,52,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, s.w, s.h);

      // 바닥
      g.fillStyle = '#1c140e';
      g.beginPath();
      g.ellipse(cx, base + 34 * S, 330 * S, 42 * S, 0, 0, Math.PI * 2);
      g.fill();

      // 장작
      ([[-0.17, '#5a3a24'], [0.17, '#46301f']] as const).forEach(([rot, color]) => {
        g.save();
        g.translate(cx, base + 8 * S);
        g.rotate(rot);
        g.fillStyle = color;
        g.beginPath();
        if (g.roundRect) g.roundRect(-170 * S, -20 * S, 340 * S, 40 * S, 20 * S);
        else g.rect(-170 * S, -20 * S, 340 * S, 40 * S);
        g.fill();
        g.restore();
      });

      // 불꽃 (바깥 → 안쪽)
      const amp = s.reduced ? 0.3 : 1;
      layers.forEach((L) => {
        g.fillStyle = L.c;
        g.globalAlpha = L.a;
        tongues.forEach((tg) => {
          const h = tg.h * L.k * (0.88 + 0.08 * amp * Math.sin(t * 2.3 + tg.ph) + 0.05 * amp * Math.sin(t * 5.7 + tg.ph * 1.7));
          const w = tg.w * (0.55 + 0.45 * L.k);
          const sway = amp * (w * 0.35 * Math.sin(t * 1.6 + tg.ph) + w * 0.12 * Math.sin(t * 4.1 + tg.ph * 2));
          tongue(g, cx + tg.x * S * (0.6 + 0.4 * L.k), base - 6 * S, w * S, h * S, sway * S);
        });
      });
      g.globalAlpha = 1;

      // 불씨
      g.fillStyle = '#f2b25c';
      embers.forEach((e) => {
        g.globalAlpha = Math.min(1, e.life) * 0.9;
        g.beginPath();
        g.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        g.fill();
      });
      g.globalAlpha = 1;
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

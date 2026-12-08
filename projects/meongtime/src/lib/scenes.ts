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

// ----- 비 오는 창문 -----
function rain(): Painter {
  type Streak = { x: number; y: number; len: number; spd: number; a: number };
  type Bead = { x: number; y: number; r: number };
  type Slider = { x: number; y0: number; y: number; spd: number; r: number; wob: number; wait: number };
  let streaks: Streak[] = [];
  let beads: Bead[] = [];
  let sliders: Slider[] = [];

  function newSlider(s: State, init: boolean): Slider {
    const top = rand(0, s.h * 0.6);
    return {
      x: rand(0, s.w), y0: top, y: top, spd: rand(30, 110) * s.S2 * s.sp,
      r: rand(2.5, 4.5) * s.S2, wob: rand(0, 6), wait: init ? rand(0, 6) : rand(1, 5),
    };
  }

  return {
    bg: '#0f1621',
    reset(s) {
      streaks = []; beads = []; sliders = [];
      for (let i = 0; i < 140 * s.d; i++) {
        streaks.push({ x: rand(-0.1, 1) * s.w, y: rand(0, s.h), len: rand(10, 30) * s.S2, spd: rand(600, 900) * s.S2 * s.sp, a: rand(0.12, 0.32) });
      }
      for (let i = 0; i < 50 * s.d; i++) beads.push({ x: rand(0, s.w), y: rand(0, s.h), r: rand(1.5, 4) * s.S2 });
      for (let i = 0; i < 12 * s.d; i++) sliders.push(newSlider(s, true));
    },
    update(s, dt) {
      streaks.forEach((r) => {
        r.y += r.spd * dt;
        r.x += r.spd * 0.08 * dt;
        if (r.y > s.h + r.len) { r.y = -r.len; r.x = rand(-0.1, 1) * s.w; }
      });
      sliders.forEach((sl, i) => {
        if (sl.wait > 0) { sl.wait -= dt; return; }
        sl.y += sl.spd * dt;
        sl.x += Math.sin(s.t * 2 + sl.wob) * 6 * dt;
        if (sl.y > s.h + 10) sliders[i] = newSlider(s, false);
      });
    },
    draw(s, g) {
      // 창 너머 따뜻한 불빛
      const gl = g.createRadialGradient(s.w * 0.25, s.h * 0.3, 0, s.w * 0.25, s.h * 0.3, Math.max(s.w, s.h) * 0.4);
      gl.addColorStop(0, 'rgba(227,168,105,0.07)');
      gl.addColorStop(1, 'rgba(227,168,105,0)');
      g.fillStyle = gl;
      g.fillRect(0, 0, s.w, s.h);

      // 빗줄기
      g.lineWidth = 1;
      g.lineCap = 'round';
      streaks.forEach((r) => {
        g.strokeStyle = `rgba(170,195,230,${r.a})`;
        g.beginPath();
        g.moveTo(r.x, r.y);
        g.lineTo(r.x - r.len * 0.08, r.y - r.len);
        g.stroke();
      });

      // 창에 맺힌 물방울
      g.fillStyle = 'rgba(190,210,240,0.10)';
      g.strokeStyle = 'rgba(190,210,240,0.45)';
      beads.forEach((b) => {
        g.beginPath();
        g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });

      // 흘러내리는 물방울 + 자국
      sliders.forEach((sl) => {
        if (sl.y > sl.y0) {
          g.strokeStyle = 'rgba(190,210,240,0.16)';
          g.lineWidth = sl.r * 0.9;
          g.beginPath();
          g.moveTo(sl.x, Math.max(sl.y0, sl.y - 140 * s.S2));
          g.lineTo(sl.x, sl.y);
          g.stroke();
        }
        g.fillStyle = 'rgba(200,218,245,0.22)';
        g.strokeStyle = 'rgba(200,218,245,0.6)';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(sl.x, sl.y, sl.r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });

      // 창틀
      const bw = Math.max(6, 8 * s.S2);
      g.fillStyle = '#1a2330';
      g.fillRect(s.w / 2 - bw / 2, 0, bw, s.h);
      g.fillRect(0, s.h * 0.48 - bw / 2, s.w, bw);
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

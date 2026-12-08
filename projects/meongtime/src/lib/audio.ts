// ===== 소리: Web Audio로 코드에서 직접 생성 =====
import type { SceneName } from './site';

// 테마별 크기 보정: 볼륨 50에서 세 테마 모두 약 -24 LUFS
const LEVEL: Record<SceneName, number> = { fire: 1.58, rain: 1.64, snow: 2.43 };
const BED = 0.4; // 바탕 소리
const FX = 0.8; // 포인트 소리

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let limiter: DynamicsCompressorNode | null = null;
let bufs: Record<'white' | 'pink' | 'brown', AudioBuffer> | null = null;
let current: { name: SceneName; out: GainNode } | null = null;
let timers: ReturnType<typeof setTimeout>[] = [];
let volume = 0.05;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// 노이즈 버퍼 (10초, 반복 재생)
function noise(ac: AudioContext, type: 'white' | 'pink' | 'brown'): AudioBuffer {
  const len = ac.sampleRate * 10;
  const buf = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'brown') {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else if (type === 'pink') {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      } else {
        d[i] = w;
      }
    }
  }
  return buf;
}

function gain(v: number): GainNode {
  const g = ctx!.createGain();
  g.gain.value = v;
  return g;
}
function filt(type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
  const f = ctx!.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}
function loop(buf: AudioBuffer): AudioBufferSourceNode {
  const s = ctx!.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  s.start();
  return s;
}
function lfo(rate: number, depth: number, target: AudioParam) {
  const o = ctx!.createOscillator();
  const g = gain(depth);
  o.frequency.value = rate;
  o.connect(g).connect(target);
  o.start();
}
function every(min: number, max: number, fn: () => void) {
  const tick = () => {
    fn();
    timers.push(setTimeout(tick, rand(min, max)));
  };
  timers.push(setTimeout(tick, rand(min, max)));
}

// 테마마다 바탕(bed) + 포인트(fx)
const build: Record<SceneName, (bed: GainNode, fx: GainNode) => void> = {
  fire(bed, fx) {
    const b = bufs!;
    loop(b.brown).connect(filt('lowpass', 380)).connect(gain(0.9)).connect(bed);
    const hiss = gain(0.025);
    loop(b.white).connect(filt('highpass', 4000)).connect(hiss).connect(bed);
    lfo(0.3, 0.015, hiss.gain);
    const crack = () => {
      const t = ctx!.currentTime, s = ctx!.createBufferSource(), g = gain(0);
      s.buffer = b.white;
      s.connect(filt('bandpass', rand(1500, 4500), 1.2)).connect(g).connect(fx);
      g.gain.setValueAtTime(rand(0.25, 0.8), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + rand(0.02, 0.07));
      s.start(t, rand(0, 9), 0.1);
    };
    every(60, 600, () => {
      crack();
      if (Math.random() < 0.25) setTimeout(crack, rand(20, 60));
    });
  },
  rain(bed, fx) {
    const b = bufs!;
    loop(b.pink).connect(filt('bandpass', 1400, 0.4)).connect(gain(1.1)).connect(bed);
    loop(b.brown).connect(filt('lowpass', 250)).connect(gain(0.4)).connect(bed);
    every(90, 700, () => {
      const t = ctx!.currentTime, o = ctx!.createOscillator(), g = gain(0), f0 = rand(1800, 3800);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + 0.05);
      g.gain.setValueAtTime(rand(0.03, 0.09), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.03, 0.08));
      o.connect(g).connect(fx);
      o.start(t);
      o.stop(t + 0.1);
    });
  },
  snow(bed, fx) {
    const b = bufs!;
    const f = filt('bandpass', 500, 0.9), g = gain(0.9);
    loop(b.brown).connect(f).connect(g).connect(bed);
    lfo(0.07, 280, f.frequency);
    lfo(0.045, 0.35, g.gain);
    every(9000, 20000, () => {
      const t = ctx!.currentTime, s = loop(b.pink), bf = filt('bandpass', 700, 2), gg = gain(0);
      s.connect(bf).connect(gg).connect(fx);
      bf.frequency.setValueAtTime(500, t);
      bf.frequency.linearRampToValueAtTime(900, t + 2.5);
      bf.frequency.linearRampToValueAtTime(450, t + 5);
      gg.gain.linearRampToValueAtTime(0.25, t + 2.2);
      gg.gain.linearRampToValueAtTime(0, t + 5);
      s.stop(t + 5.2);
    });
  },
};

// 사용자 동작(클릭) 안에서 처음 호출해야 함
export function ensureAudio(): boolean {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return true;
  }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = gain(volume);
  // 볼륨 100에서도 소리가 깨지지 않게 리미터
  limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -3;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  master.connect(limiter).connect(ctx.destination);
  bufs = { white: noise(ctx, 'white'), pink: noise(ctx, 'pink'), brown: noise(ctx, 'brown') };
  return true;
}

export function stopSound(fade = 0.8): void {
  timers.forEach(clearTimeout);
  timers = [];
  if (!current || !ctx) {
    current = null;
    return;
  }
  const out = current.out, t = ctx.currentTime;
  out.gain.cancelScheduledValues(t);
  out.gain.setValueAtTime(out.gain.value, t);
  out.gain.linearRampToValueAtTime(0, t + fade);
  setTimeout(() => out.disconnect(), fade * 1000 + 100);
  current = null;
}

export function playSound(name: SceneName): void {
  if (!ensureAudio()) return;
  stopSound();
  const out = gain(0), bed = gain(BED), fx = gain(FX);
  bed.connect(out);
  fx.connect(out);
  out.connect(master!);
  build[name](bed, fx);
  out.gain.linearRampToValueAtTime(LEVEL[name], ctx!.currentTime + 2); // 천천히 커지게
  current = { name, out };
}

// v: 0~100
export function setVolume(v: number): void {
  volume = Math.max(0, Math.min(100, v)) / 100;
  if (master && ctx) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
}

// 타이머 종료 차임 (볼륨이 아주 작아도 들리게 최소 15%)
export function chime(): void {
  if (!ensureAudio()) return;
  const t = ctx!.currentTime;
  const level = Math.max(volume, 0.15);
  ([[523.25, 0], [659.25, 0.35], [783.99, 0.7]] as const).forEach(([freq, delay]) => {
    [1, 2.01].forEach((m, i) => {
      const o = ctx!.createOscillator(), g = gain(0);
      o.type = 'sine';
      o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, t + delay);
      g.gain.linearRampToValueAtTime((i ? 0.05 : 0.18) * level, t + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 2.4);
      o.connect(g).connect(limiter!);
      o.start(t + delay);
      o.stop(t + delay + 2.5);
    });
  });
}

export function suspendSound(): void {
  if (ctx && ctx.state === 'running') void ctx.suspend();
}
export function resumeSound(): void {
  if (ctx && current) void ctx.resume();
}

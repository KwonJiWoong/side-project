// ===== 소원탑 게임: 돌 집기 · 옮기기 · 돌리기 · 쌓기 (three.js + Rapier) =====
// 화면(Game.tsx)이 만든 요소를 data-el 이름으로 찾아 쓰고, 끝낼 때 부를 함수를 돌려줘요
import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import type { Collider, RigidBody, World } from '@dimforge/rapier3d-compat';
import { API_URL, WS_URL } from './config';
import { openServerLink, openLocalLink, type LiveShape, type LiveMsg } from './live';

type StoneMesh = THREE.Mesh<ConvexGeometry, THREE.MeshStandardMaterial>;
type Stone = { mesh: StoneMesh; body: RigidBody; col: Collider; home: THREE.Vector3; size: number; prevSpeed: number; pts: Float32Array; color: string; rare: string; gem: boolean; rp: THREE.Vector3; rq: THREE.Quaternion; still: boolean };
type Remote = { slot: number; group: THREE.Group; meshes: StoneMesh[]; want: { p: THREE.Vector3; q: THREE.Quaternion }[]; key: string; seen: number; label: HTMLElement };
type Spin = { axis: THREE.Vector3; left: number };
type Held = { s: Stone; target: THREE.Vector3; offset: THREE.Vector3; pointerId: number | null; spin: Spin[] };
type Saved = { holdMode?: string; moveMode?: string; bestCm?: number; keepSeen?: boolean };

// 남긴 탑: 돌 모양·놓인 자리·소원. 소원 글은 이 기기에만 남아요
// kind·wish는 첫 번째 소원 (예전에 남긴 탑과 맞추려고 그대로 둬요). wishes에 세 개까지 모두 들어 있어요
export type TowerRec = { id: string; day: string; kind: string; wish: string; wishes?: { kind: string; wish: string }[]; sid?: string; stones: { pts: number[]; color: string; t: number[] }[] };
const TOWERS = 'sowontap:towers';
export const KINDS: Record<string, string> = { health:'건강', pass:'합격', family:'가족', love:'사랑', work:'일', just:'그냥' };
function loadTowers(): TowerRec[] { try { const v = JSON.parse(localStorage.getItem(TOWERS) || '[]'); return Array.isArray(v) ? v as TowerRec[] : []; } catch { return []; } }
function saveTowers(v: TowerRec[]): boolean { try { localStorage.setItem(TOWERS, JSON.stringify(v)); return true; } catch { return false; } }

const KEY = 'sowontap:settings';
function loadSettings(): Saved { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Saved; } catch { return {}; } }
function saveSettings(v: Saved) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저에서는 그냥 넘어가요 */ } }

export async function startGame(root: HTMLElement): Promise<() => void> {
  const RAPIER = (await import('@dimforge/rapier3d-compat')).default;
  await RAPIER.init();

  const ctl = new AbortController();
  const listen = <E extends Event = Event>(target: EventTarget, type: string, fn: (e: E) => void, opts: AddEventListenerOptions = {}) =>
    target.addEventListener(type, fn as EventListener, { ...opts, signal: ctl.signal });
  const $ = (name: string) => root.querySelector<HTMLElement>(`[data-el="${name}"]`)!;
  const saved = loadSettings();

  /* ---------- 조절해 볼 값 (손맛은 여기서 바꿔요) ---------- */
  const TUNE = {
    stones: 5,            // 처음 주는 돌 개수
    minHalf: 0.06,        // 돌 두께의 절반이 이보다 얇아지지 않게 (얇은 돌은 물리 계산이 불안정함)
    maxStones: 8,         // 다 쌓으면 하나씩 더 떠올라서 여기까지 늘어요
    flat: 0.45,           // 돌의 평평함 (1 = 둥글둥글해서 어려움, 0.5 = 납작해서 쉬움)
    friction: 1.6,        // 미끄러움 (낮을수록 잘 미끄러져요)
    density: 2.5,
    linDamp: 0.4, angDamp: 4,
    solverIters: 12,
    follow: 14, maxSpeed: 9, grip: 0.45,   // 집은 돌이 손을 따라오는 세기
    standSeconds: 2,
    stillEvery: 20, stillMove: 0.005, stillTurn: 0.02,   // 20걸음(1/3초) 동안 5mm·1도쯤보다 덜 움직인 돌은 멈춰 세워요 (잔떨림 막기)
    cmPerUnit: 30,
  };

  /* ---------- 날짜로 정해지는 돌 ---------- */
  function rng(seed: number): () => number {let s=seed>>>0;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const now = new Date();
  const daySeed = now.getFullYear()*10000 + (now.getMonth()+1)*100 + now.getDate();
  let seedShift = 0;
  let bestCm = typeof saved.bestCm === 'number' && saved.bestCm > 0 && saved.bestCm < 2000 ? Math.round(saved.bestCm) : 0;

  // 모양: round = 보통 돌 / long = 길쭉한 돌 / slate = 넓고 얇은 판돌 / pebble = 도톰한 조약돌
  type Shape = 'round' | 'long' | 'slate' | 'pebble';
  const SHAPES: Record<Shape, [number, number, number]> = { round:[1,1,1], long:[1.38,0.95,0.6], slate:[1.12,0.78,1.12], pebble:[0.74,1.25,0.8] };
  const pickShape = (r: () => number): Shape => { const v = r(); return v < 0.46 ? 'round' : v < 0.66 ? 'long' : v < 0.86 ? 'slate' : 'pebble'; };
  function stonePoints(r: () => number, size: number, flat = 1, shape: Shape = 'round'): Float32Array {
    const [ka,kb,kc] = SHAPES[shape];
    const a=size*(0.85+r()*0.5)*ka, c=size*(0.7+r()*0.45)*kc;
    const b=Math.max(size*(0.28+r()*0.22)*kb, TUNE.minHalf/Math.min(1,flat));     // 너무 얇은 돌은 서로 파고들거나 떨려서, 두께에 바닥을 둬요
    const pts=[];
    for(let i=0;i<26;i++){
      let u=r()*2-1; const th=r()*Math.PI*2, s=Math.sqrt(1-u*u), k=0.86+r()*0.22;
      if(Math.abs(u)>flat) u=Math.sign(u)*flat*(0.93+r()*0.07);
      pts.push(a*s*Math.cos(th)*k, b*u*k, c*s*Math.sin(th)*k);
    }
    return new Float32Array(pts);
  }
  const toVecs = (f: Float32Array) => { const v: THREE.Vector3[] = []; for(let i=0;i<f.length;i+=3) v.push(new THREE.Vector3(f[i],f[i+1],f[i+2])); return v; };

  /* ---------- 화면 ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = root.querySelector<HTMLCanvasElement>('[data-el="canvas"]')!;
  const renderer = new THREE.WebGLRenderer({canvas:cv, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const MIST = new THREE.Color('#13201f');                 // 밤 계곡 (DESIGN.md)
  scene.background = MIST;
  scene.fog = new THREE.Fog(MIST, 10, 48);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
  let camD = 10, camTh = 0, camPh = (matchMedia('(pointer: coarse)').matches || innerWidth < 600) ? 0.4 : 0.2, lookY = 1.1;      // 거리, 좌우 각도, 위아래 각도
  function placeCamera(){
    camera.position.set(Math.sin(camTh)*Math.cos(camPh)*camD, lookY + Math.sin(camPh)*camD, Math.cos(camTh)*Math.cos(camPh)*camD);
    camera.lookAt(0, lookY, 0);
  }
  function fit(){
    const w=innerWidth, h=innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    const half = Math.tan(THREE.MathUtils.degToRad(17)) * camera.aspect;   // 가로 반폭
    camD = Math.max(7.6, 2.75/half);                                         // 바위가 가로로 다 보이게
    lookY = 1.1 + (w<h ? camD*0.02 : 0);
    placeCamera(); camera.updateProjectionMatrix();
  }
  listen(window, 'resize', fit); fit();

  const hemi = new THREE.HemisphereLight('#8fb0c4', '#0d1718', 0.6); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#bcd3ff', 0.95);    // 달빛
  sun.position.set(5, 9, -4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera, {left:-5,right:5,top:6,bottom:-3,near:1,far:24});
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun);

  // 물
  const water = new THREE.Mesh(new THREE.PlaneGeometry(140,140),
    new THREE.MeshStandardMaterial({color:'#1d373b', roughness:0.9, metalness:0}));
  water.rotation.x = -Math.PI/2; water.position.y = -0.3; water.receiveShadow = true; scene.add(water);

  // 가운데 넓적한 바위 (윗면이 평평해요)
  const slabGeo = new THREE.CylinderGeometry(2.45, 2.8, 0.55, 11, 1);
  slabGeo.scale(1,1,0.8); slabGeo.translate(0,-0.275,0);
  const slab = new THREE.Mesh(slabGeo.toNonIndexed(), new THREE.MeshStandardMaterial({color:'#59645f', roughness:0.96, flatShading:true}));
  slab.geometry.computeVertexNormals(); slab.receiveShadow = true; scene.add(slab);

  // 멀리 보이는 바위와, 누군가 먼저 두고 간 돌탑 (장식)
  const far = rng(77);
  // 둘레 풍경: 먼 바위, 남들이 두고 간 탑(지금은 예시로 놓은 장식), 탑 옆 물 위에 띄운 소원 등, 반딧불
  function decoStone(size: number, color: string){
    return new THREE.Mesh(new ConvexGeometry(toVecs(stonePoints(far,size))), new THREE.MeshStandardMaterial({color, roughness:1, flatShading:true}));
  }
  const glowTex = (()=>{
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!, gr = g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,214,150,1)'); gr.addColorStop(.35,'rgba(255,180,95,.5)'); gr.addColorStop(1,'rgba(255,170,80,0)');
    g.fillStyle = gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c);
  })();
  type Lantern = { g: THREE.Group; halo: THREE.Sprite; y: number; k: number; floats: boolean; ph: number; born: number };
  const lanterns: Lantern[] = [];
  const lampDark = new THREE.MeshStandardMaterial({color:'#2a2622', roughness:1}), lampPaper = new THREE.MeshBasicMaterial({color:'#ffd49a'});
  function lantern(x: number, y: number, z: number, k: number, floats: boolean, parent: THREE.Object3D = scene, born = 0): Lantern {     // 작은 한지 등 + 옅은 빛무리
    const g = new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(k);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.12,0.035,10), lampDark); base.position.y = 0.018;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.15,0.2,0.15), lampPaper); body.position.y = 0.135;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.2,0.025,0.2), lampDark); cap.position.y = 0.25;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, transparent:true, opacity:0.5, depthWrite:false, depthTest:false, blending:THREE.AdditiveBlending}));
    halo.position.y = 0.16; halo.scale.setScalar(0.8); halo.renderOrder = 3;
    g.add(base, body, cap, halo); parent.add(g);
    const L: Lantern = {g, halo, y, k, floats, ph: far()*6.28, born}; lanterns.push(L); return L;
  }
  const warm: THREE.MeshStandardMaterial[] = [];      // 등불 빛을 받는 돌 (밤에만 따뜻하게)
  const decoCairns: THREE.Group[] = [];               // 장식 탑. 남이 남긴 탑이 오면 가까운 것부터 자리를 내줘요
  function cairn(x: number, z: number, n: number){
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); decoCairns.push(g);
    let y = -0.12, sz = 0.62;
    for(let i=0;i<n;i++){
      const m = decoStone(sz, TONES_FAR[i%TONES_FAR.length]); m.scale.y = 0.75; m.material.emissive.set('#6a3d16'); m.material.emissiveIntensity = 0.22; warm.push(m.material);
      m.position.set((far()-.5)*.1, y+sz*0.25, (far()-.5)*.1); m.rotation.y = far()*6; g.add(m);
      y += sz*0.42; sz *= 0.8;
    }
    lantern(0.78+far()*0.25, -0.3, 0.35+far()*0.3, 1.25, true, g);
  }
  const TONES_FAR = ['#8b938f','#767f7c','#9aa19b','#6b7573','#858c86'];
  [[-11,-13,3.0],[10.5,-15,3.4],[-14,-24,4.6],[14,-27,5.2],[0,-34,5]].forEach(([x,z,sz])=>{
    const m = decoStone(sz,'#222d2d'); m.position.set(x,-0.2,z); m.rotation.y = far()*6; scene.add(m);
  });
  const FAR_SPOTS = [[-6.8,-7.5,5],[7.2,-9,4],[-9.5,-15,6],[9.8,-16.5,5],[-4.5,-20,4],[5,-23,6],[-12,-25,5],[12.5,-29,4],[-1.5,-28,5],[2.5,-15.5,3]];
  FAR_SPOTS.forEach(([x,z,n])=>cairn(x,z,n));
  // 내 바위의 등: 모양 + 둘레 돌을 비추는 빛 (부딪히는 모양은 build에서 넣어요)
  const LAMP = {x:-1.45, z:-1.3, k:1.7};      // 탑 자리에서 먼 뒤쪽 모서리
  lantern(LAMP.x, 0, LAMP.z, LAMP.k, false);
  const lamp = new THREE.PointLight('#ffc070', 11, 8, 1.7); lamp.position.set(LAMP.x, 0.42, LAMP.z); scene.add(lamp);
  const flies = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({color:'#ffe6a8', size:0.055, transparent:true, opacity:0.75, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
  { const a: number[] = [], fr = rng(5); for(let i=0;i<36;i++) a.push((fr()-.5)*26, 0.4+fr()*3.2, -fr()*22+3); flies.geometry.setAttribute('position', new THREE.Float32BufferAttribute(a,3)); }
  flies.visible = !reduce; scene.add(flies);

  /* ---------- 하늘: 기기의 실제 시각에 맞춰 낮과 밤이 바뀌어요 ---------- */
  // 주소 끝에 ?hour=14.5 처럼 붙이면 그 시각으로 볼 수 있어요 (확인용)
  type Sky = { bg: string; fog: [number, number]; hs: string; hg: string; hi: number; sc: string; si: number; sp: [number, number, number]; water: string; rough: number; lamp: number };
  const SKIES: [number, Sky][] = [
    [0,    {bg:'#13201f', fog:[10,48], hs:'#8fb0c4', hg:'#0d1718', hi:0.6,  sc:'#bcd3ff', si:0.95, sp:[5,9,-4],   water:'#1d373b', rough:0.9,  lamp:1}],
    [5,    {bg:'#13201f', fog:[10,48], hs:'#8fb0c4', hg:'#0d1718', hi:0.6,  sc:'#bcd3ff', si:0.95, sp:[5,9,-4],   water:'#1d373b', rough:0.9,  lamp:1}],
    [6.5,  {bg:'#e2cbbd', fog:[14,60], hs:'#ffe3cf', hg:'#6c6f74', hi:0.95, sc:'#ffc9a0', si:1.4,  sp:[-8,3,2],   water:'#7f9aa3', rough:0.45, lamp:0.35}],
    [8.5,  {bg:'#d9e2d6', fog:[14,46], hs:'#f4f1e4', hg:'#6f8478', hi:1.15, sc:'#fff2d6', si:1.9,  sp:[-4,9,5],   water:'#6f9a98', rough:0.3,  lamp:0}],
    [16.5, {bg:'#d9e2d6', fog:[14,46], hs:'#f4f1e4', hg:'#6f8478', hi:1.15, sc:'#fff2d6', si:1.9,  sp:[4,9,5],    water:'#6f9a98', rough:0.3,  lamp:0}],
    [18.3, {bg:'#efd3ba', fog:[16,70], hs:'#ffe9cf', hg:'#7d6f6a', hi:1.0,  sc:'#ffbf85', si:1.8,  sp:[8,3.2,-1], water:'#7ba0a6', rough:0.4,  lamp:0.5}],
    [19.8, {bg:'#13201f', fog:[10,48], hs:'#8fb0c4', hg:'#0d1718', hi:0.6,  sc:'#bcd3ff', si:0.95, sp:[5,9,-4],   water:'#1d373b', rough:0.9,  lamp:1}],
    [24,   {bg:'#13201f', fog:[10,48], hs:'#8fb0c4', hg:'#0d1718', hi:0.6,  sc:'#bcd3ff', si:0.95, sp:[5,9,-4],   water:'#1d373b', rough:0.9,  lamp:1}],
  ];
  const sky = { lamp: 1 };
  const fixedHour = Number(new URLSearchParams(location.search).get('hour') ?? NaN);
  const ca = new THREE.Color(), cb = new THREE.Color();
  const mix = (a: string, b: string, k: number, out: THREE.Color) => out.copy(ca.set(a)).lerp(cb.set(b), k);
  function applySky(){
    const d = new Date(), hour = Number.isFinite(fixedHour) ? ((fixedHour % 24) + 24) % 24 : d.getHours() + d.getMinutes()/60;
    let i = 0; while(i < SKIES.length-2 && SKIES[i+1][0] <= hour) i++;
    const [h0, A] = SKIES[i], [h1, B] = SKIES[i+1], k = Math.min(1, Math.max(0, (hour-h0)/(h1-h0))), L = (x: number, y: number) => x + (y-x)*k;
    mix(A.bg, B.bg, k, MIST); scene.fog!.color.copy(MIST);
    (scene.fog as THREE.Fog).near = L(A.fog[0], B.fog[0]); (scene.fog as THREE.Fog).far = L(A.fog[1], B.fog[1]);
    mix(A.hs, B.hs, k, hemi.color); mix(A.hg, B.hg, k, hemi.groundColor); hemi.intensity = L(A.hi, B.hi);
    mix(A.sc, B.sc, k, sun.color); sun.intensity = L(A.si, B.si); sun.position.set(L(A.sp[0],B.sp[0]), L(A.sp[1],B.sp[1]), L(A.sp[2],B.sp[2]));
    mix(A.water, B.water, k, water.material.color); water.material.roughness = L(A.rough, B.rough);
    sky.lamp = L(A.lamp, B.lamp);
    lamp.intensity = 11*sky.lamp;                                  // 등은 밤에 켜지고 낮에는 꺼져 있어요
    mix('#cfc6b3', '#ffd49a', sky.lamp, lampPaper.color);
    for(const m of warm) m.emissiveIntensity = 0.22*sky.lamp;
    places.traverse(o=>{ const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if(m && m.emissive && m!==lampDark) m.emissiveIntensity = 0.18*sky.lamp; });
    others.traverse(o=>{ const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if(m && m.emissive && m!==lampDark) m.emissiveIntensity = 0.18*sky.lamp; });
    flies.visible = !reduce && sky.lamp > 0.8;
    if(reduce) for(const l of lanterns) l.halo.material.opacity = 0.46*sky.lamp;
    const dark = MIST.getHSL({h:0,s:0,l:0}).l < 0.35;              // 화면 글자·버튼 색도 하늘 밝기를 따라가요
    root.dataset.sky = dark ? 'night' : 'day';
    const ink = dark ? '#f6f3ea' : '#26302c';
    for(const m of marks) (m.material as THREE.MeshBasicMaterial | THREE.LineBasicMaterial).color.set(ink);
  }

  /* ---------- 소리 (코드로 만들어요) ---------- */
  let ac: AudioContext | null = null, master: GainNode | null = null, soundOn = false;
  function startSound(){
    if(!ac){
      try{
        ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
        const len = ac.sampleRate*3, buf = ac.createBuffer(1,len,ac.sampleRate), d = buf.getChannelData(0);
        let last=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; last=(last+0.03*w)/1.03; d[i]=last*3.2 + w*0.05; }
        const src = ac.createBufferSource(); src.buffer=buf; src.loop=true;
        const lp = ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1400;
        const g = ac.createGain(); g.gain.value=0.22;
        src.connect(lp).connect(g).connect(master); src.start();
      }catch(e){ ac=null; return false; }
    }
    ac.resume?.(); return true;
  }
  function clack(strength: number, size: number){
    if(!soundOn || !ac || !master) return;
    const t = ac.currentTime, v = Math.min(0.9, strength*0.16);
    const n = ac.createBufferSource(), len = Math.floor(ac.sampleRate*0.05), b = ac.createBuffer(1,len,ac.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
    n.buffer=b;
    const bp = ac.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value = 2600 - size*2400; bp.Q.value=1.4;
    const g = ac.createGain(); g.gain.value=v;
    n.connect(bp).connect(g).connect(master); n.start(t);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(260 - size*200, t); o.frequency.exponentialRampToValueAtTime(70, t+0.09);
    og.gain.setValueAtTime(v*0.7, t); og.gain.exponentialRampToValueAtTime(0.001, t+0.1);
    o.connect(og).connect(master); o.start(t); o.stop(t+0.12);
  }

  /* ---------- 물리 ---------- */
  let world: World = new RAPIER.World({x:0,y:-9.81,z:0}), slabCols: Collider[] = [], stones: Stone[] = [], buildCount = 0;
  const TONES = ['#8b938f','#767f7c','#9aa19b','#6b7573','#858c86'];
  // 가끔 섞여 나오는 색다른 돌 (모양·무게는 같고 빛깔과 결만 달라요)
  const RARE = [
    {name:'흰 차돌', color:'#e4e0d4', rough:0.55},
    {name:'검은 오석', color:'#2c2f31', rough:0.45},
    {name:'붉은 돌', color:'#9a5f4a', rough:0.9},
    {name:'이끼 낀 돌', color:'#6f8a5c', rough:1},
  ];
  // 아주 드물게 나오는 귀한 돌. first: 처음 주는 돌, more: 다 쌓아서 떠오르는 돌에서 나올 확률. 무게·모양은 보통 돌과 같아요
  const GEMS = [
    // 금속 느낌(metal)을 높이면 비칠 하늘이 없어 갈색으로 죽어요. 밝은 노랑에 스스로 내는 빛을 조금 더해 금빛을 내요
    {name:'금빛 돌', color:'#ffd24a', rough:0.38, metal:0.15, glow:'#c98a00', glowK:0.42, opacity:1, first:0.02, more:0.06},
    {name:'수정 돌', color:'#e6f3f5', rough:0.1, metal:0, glow:'#8fd0e0', glowK:0.45, opacity:0.78, first:0.01, more:0.03},
  ];

  function build(){
    for(const s of stones){ scene.remove(s.mesh); s.mesh.geometry.dispose(); s.mesh.material.dispose(); }
    stones = []; held = null; standT = 0; bestStand = 0; buildCount++; recReset();
    world.free();
    world = new RAPIER.World({x:0,y:-9.81,z:0});
    world.integrationParameters.numSolverIterations = TUNE.solverIters;
    // 바닥은 단순한 상자 두 개로 둬요. 큰 바위를 통째로 충돌 모양으로 쓰면 돌이 계속 떨려요 (시험으로 확인)
    world.createCollider(RAPIER.ColliderDesc.cuboid(0.13*LAMP.k,0.14*LAMP.k,0.13*LAMP.k).setTranslation(LAMP.x,0.14*LAMP.k,LAMP.z).setFriction(0.2));   // 등에 돌이 부딪히게
    slabCols = [[2.3,0.7],[1.6,1.5]].map(([hx,hz])=> world.createCollider(
      RAPIER.ColliderDesc.cuboid(hx,0.275,hz).setTranslation(0,-0.275,0).setFriction(1).setRestitution(0)));

    const r = rng(daySeed*7 + seedShift*1013);
    const n = TUNE.stones;
    const sizes = Array.from({length:n},(_,i)=> 0.56 - i*(0.26/(n-1)));
    const order = sizes.map((s,i)=>i).sort(()=>r()-0.5);            // 놓이는 자리는 섞어요
    order.forEach((slot, i)=>{
      const ang = Math.PI*(0.04 + 0.92*slot/(n-1));                                  // 탑 자리를 비워 두고 앞쪽에 반원으로 놓아요
      addStone(r, sizes[i], i===0 ? 'round' : pickShape(r), new THREE.Vector3(-Math.cos(ang)*1.85, 0.5 + i*0.12, Math.sin(ang)*1.25));   // 가장 큰 받침돌은 늘 보통 모양
    });
    extraRng = rng(daySeed*13 + seedShift*977 + 5); told = false; nudged = false;
    const lucky = stones.find(x=>x.gem);
    if(lucky) window.setTimeout(()=> toast(`오늘은 ${lucky.rare}이 있는 날이에요`), 1500);
    setHand();
  }
  function addStone(r: () => number, size: number, shape: Shape, home: THREE.Vector3, rareChance = 0.1): Stone {
    const pts = stonePoints(r,size,TUNE.flat,shape);
    const more = rareChance > 0.2, roll = r();
    const forced = stones.length === 1 ? /[?&]gem=(gold|crystal)/.exec(location.search)?.[1] : '';      // 확인용: ?gem=gold
    let acc = 0;
    const gem = forced ? GEMS[forced === 'gold' ? 0 : 1] : GEMS.find(g=> roll < (acc += more ? g.more : g.first)) ?? null;
    const rare = !gem && r() < rareChance ? RARE[Math.floor(r()*RARE.length)] : null;
    const color = gem ? gem.color : rare ? rare.color : TONES[Math.floor(r()*TONES.length)];
    const mesh: StoneMesh = new THREE.Mesh(new ConvexGeometry(toVecs(pts)), new THREE.MeshStandardMaterial(gem
      ? {color, roughness:gem.rough, metalness:gem.metal, emissive:gem.glow, emissiveIntensity:gem.glowK, transparent:gem.opacity < 1, opacity:gem.opacity, flatShading:true}
      : {color, roughness: rare ? rare.rough : 0.93, flatShading:true}));
    mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(home.x,home.y,home.z)
      .setLinearDamping(TUNE.linDamp).setAngularDamping(TUNE.angDamp).setCcdEnabled(true));
    const col = world.createCollider(RAPIER.ColliderDesc.convexHull(pts)!.setFriction(TUNE.friction).setRestitution(0).setDensity(TUNE.density), body);
    const s: Stone = {mesh, body, col, home, size, prevSpeed:0, pts, color, rare: gem ? gem.name : rare ? rare.name : '', gem: !!gem, rp:home.clone(), rq:new THREE.Quaternion(), still:false};
    mesh.userData.stone = s; stones.push(s);
    return s;
  }
  // 다 쌓고 나면 작은 돌이 하나 더 떠올라요. 뒤로 갈수록 작아져요
  let extraRng = rng(1), told = false, nudged = false;
  function oneMore(){
    const k = stones.length - TUNE.stones, r = extraRng;
    const ang = Math.PI*(0.2 + 0.6*r());
    const added = addStone(r, Math.max(0.24, 0.3 - k*0.02), r() < 0.5 ? 'slate' : pickShape(r), new THREE.Vector3(-Math.cos(ang)*1.85, 0.5, Math.sin(ang)*1.25), 0.35);      // 더 떠오르는 돌은 셋 중 하나쯤이 색다른 돌
    shapeT = 9; track('extra_stone', {count: stones.length});
    toast(added.rare ? `${added.rare}이 떠올랐어요` : stones.length >= TUNE.maxStones ? '마지막 돌이 떠올랐어요' : '돌이 하나 더 떠올랐어요');
  }
  function sendHome(s: Stone){
    s.body.setTranslation({x:s.home.x,y:0.7,z:s.home.z}, true);
    s.body.setRotation({x:0,y:0,z:0,w:1}, true);
    s.body.setLinvel({x:0,y:0,z:0}, true); s.body.setAngvel({x:0,y:0,z:0}, true);
  }

  /* ---------- 집기 · 옮기기 · 돌리기 ---------- */
  let held: Held | null = null;                    // {s, target:Vector3, pointerId, spin:[{axis,left}]}
  const PHONE = matchMedia('(pointer: coarse)').matches || innerWidth < 600;
  let holdMode: 'button' | 'release' = saved.holdMode === 'button' || saved.holdMode === 'release' ? saved.holdMode : 'button';     // 돌을 띄워 두고 자판·손잡이로 맞춘 뒤 내려놓는 쪽이 기본
  // 옮기는 방식: ground = 바닥을 따라 밀면 돌이 아래 있는 것 위로 알아서 떠요 (폰 기본) / free = 높이까지 직접 (PC 기본)
  let moveMode: 'ground' | 'free' = saved.moveMode === 'ground' || saved.moveMode === 'free' ? saved.moveMode : (PHONE ? 'ground' : 'free');
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const plane = new THREE.Plane(), hit = new THREE.Vector3(), nrm = new THREE.Vector3();
  const viewAxis = ()=> new THREE.Vector3(Math.sin(camTh),0,Math.cos(camTh));     // 화면에서 나를 향하는 방향
  const rightAxis = ()=> new THREE.Vector3(Math.cos(camTh),0,-Math.sin(camTh));   // 화면 오른쪽
  const UP = new THREE.Vector3(0,1,0);
  const clampT = (v: THREE.Vector3) => v.set(THREE.MathUtils.clamp(v.x,-2.9,2.9), THREE.MathUtils.clamp(v.y,0.12,7), THREE.MathUtils.clamp(v.z,-2.4,2.4));

  function aim(e: PointerEvent){ ndc.set(e.clientX/innerWidth*2-1, -(e.clientY/innerHeight)*2+1); ray.setFromCamera(ndc, camera); }
  // 끌 때는 '지금 보는 방향과 마주 선 벽' 위에서 움직여요. 벽은 돌의 깊이를 따라가요
  function onWall(e: PointerEvent){
    aim(e);
    if(moveMode==='ground') plane.set(UP, 0); else plane.setFromNormalAndCoplanarPoint(nrm.copy(viewAxis()), held!.target);
    return ray.ray.intersectPlane(plane, hit) ? hit : null;
  }
  // 이 돌 위에 다른 돌이 닿아 얹혀 있는지
  function covered(s: Stone){
    const y = s.body.translation().y; let on = false;
    for(const o of stones){
      if(o===s || o===held?.s || o.body.translation().y <= y + 0.02) continue;
      world.contactPair(s.col, o.col, (m)=>{ if(m.numContacts() > 0) on = true; });
      if(on) return true;
    }
    return false;
  }
  function grab(s: Stone, e: PointerEvent){
    if(held && held.s!==s) letGo();
    if(!held){
      s.body.setGravityScale(0,true); s.body.lockRotations(true,true); s.body.wakeUp();
      const p = s.body.translation();
      held = {s, target:new THREE.Vector3(p.x,p.y,p.z), offset:new THREE.Vector3(), pointerId:null, spin:[]}; knobAng = 0;
      // 탑 아래쪽 돌을 집으면 위에 얹힌 돌은 '바닥'으로 치지 않아요. 안 그러면 집은 돌이 탑 꼭대기 위로 솟구쳐요
      skipAbove.clear();
      for(const o of stones) if(o!==s && o.body.translation().y > p.y) skipAbove.add(o.col.handle);
    }
    held.pointerId = e.pointerId;
    const h = onWall(e);
    if(h){
      held.offset.copy(held.target).sub(h);
      if(moveMode==='ground'){ held.offset.y = 0; if(e.pointerType==='touch') held.offset.addScaledVector(viewAxis(), -0.55); }   // 떨어질 자리가 손가락 위로 보이게
      else if(e.pointerType==='touch') held.offset.y += 0.5;                                                            // 손가락에 가리지 않게 살짝 위로
    }
    setHand();
  }
  function letGo(){
    if(!held) return;
    const b = held.s.body, v = b.linvel();
    b.setGravityScale(1,true); b.lockRotations(false,true);
    b.setLinvel({x:v.x*0.15,y:Math.min(0,v.y)*0.15,z:v.z*0.15}, true); b.setAngvel({x:0,y:0,z:0}, true);
    held = null; setHand();
  }
  function turn(axis: THREE.Vector3, angle: number){ if(held) held.spin.push({axis, left:angle}); }

  let orbitId: number | null = null, orbitX = 0, orbitY = 0;
  listen<PointerEvent>(cv, 'pointerdown', e=>{
    aim(e);
    const hits = ray.intersectObjects(stones.map(s=>s.mesh), false);
    cv.setPointerCapture(e.pointerId);
    $('brand').classList.add('gone');                 // 이름은 처음에만 보이고, 화면을 만지면 물러나요
    if(hits.length){
      const st = hits[0].object.userData.stone as Stone;
      // 위에 다른 돌이 얹힌 돌은 집지 않아요. 맨 위 돌부터 하나씩 내려요 (들고 있는 돌을 다시 누르는 것은 그대로)
      if(held?.s!==st && covered(st)){ toast('위에 얹힌 돌부터 내려 주세요'); return; }
      grab(st, e);
    }
    else {
      const mine = ray.intersectObjects([...places.children, ...others.children], true)[0];
      let o: THREE.Object3D | null = mine ? mine.object : null;
      while(o && !o.userData.rec && !o.userData.pub) o = o.parent;
      if(o && o.userData.pub) showPub(o.userData.pub as Pub);
      else if(o) showCard(o.userData.rec as TowerRec); else $('card').hidden = true;
      orbitId = e.pointerId; orbitX = e.clientX; orbitY = e.clientY;                // 빈 곳을 끌면 둘러보기
    }
  });
  listen<PointerEvent>(cv, 'pointermove', e=>{
    if(held && held.pointerId===e.pointerId){ const h = onWall(e), y = held.target.y; if(h){ held.target.copy(h).add(held.offset); if(moveMode==='ground') held.target.y = y; clampT(held.target); } }
    else if(orbitId===e.pointerId){
      camTh -= (e.clientX-orbitX)*0.006; camPh = THREE.MathUtils.clamp(camPh + (e.clientY-orbitY)*0.004, 0.05, 1.2);
      orbitX = e.clientX; orbitY = e.clientY; placeCamera();
    }
  });
  const up = (e: PointerEvent)=>{
    if(orbitId===e.pointerId) orbitId = null;
    if(held && held.pointerId===e.pointerId){ held.pointerId=null; if(holdMode==='release') letGo(); }
  };
  listen<PointerEvent>(cv, 'pointerup', up); listen<PointerEvent>(cv, 'pointercancel', up);
  listen<WheelEvent>(cv, 'wheel', e=>{ e.preventDefault(); turn(viewAxis(), -e.deltaY*0.0022); }, {passive:false});

  // 키보드: 글자 대신 자판 위치로 읽어서 한글 입력 상태여도 돼요
  const keys = new Set();
  listen<KeyboardEvent>(window, 'keydown', e=>{
    if(root.querySelector('dialog[open]')) return;                          // 소원을 적는 동안에는 자판이 돌을 움직이지 않아요
    if(e.code==='Space'){ e.preventDefault(); letGo(); return; }
    if(/^(Key[WASDQERFZC]|Arrow)/.test(e.code)){ keys.add(e.code); if(e.code.startsWith('Arrow')) e.preventDefault(); }
  });
  listen<KeyboardEvent>(window, 'keyup', e=> keys.delete(e.code));
  listen(window, 'blur', ()=> keys.clear());
  function keyStep(dt: number){
    const k = (c: string) => keys.has(c) ? 1 : 0;
    const orbit = k('ArrowRight')-k('ArrowLeft'), lift = k('ArrowUp')-k('ArrowDown');
    if(orbit || (lift && !held)){ camTh += orbit*dt*1.4; if(!held) camPh = THREE.MathUtils.clamp(camPh + lift*dt*0.8, 0.05, 1.2); placeCamera(); }
    if(!held) return;
    const side = k('KeyD')-k('KeyA'), depth = k('KeyW')-k('KeyS');
    if(side || depth || lift){
      const sp = 1.7*dt;
      held.target.addScaledVector(rightAxis(), side*sp).addScaledVector(viewAxis(), -depth*sp);
      if(moveMode==='free') held.target.y += lift*sp;
      clampT(held.target);
    }
    const roll = k('KeyQ')-k('KeyE'), pitch = k('KeyF')-k('KeyR'), yaw = k('KeyC')-k('KeyZ');
    if(roll)  turn(viewAxis(), roll*dt*1.9);
    if(pitch) turn(rightAxis(), pitch*dt*1.9);
    if(yaw)   turn(UP, yaw*dt*1.9);
  }

  // 돌리기 손잡이: 돌을 집으면 돌 둘레에 고리와 손잡이가 나타나요. 손잡이를 고리를 따라 끌면 돌이 같이 돌아요
  const ring = $('ring'), knob = $('knob'); let knobId: number | null = null, knobAng=0, lastAng=0, ringC=[0,0];
  const pv = new THREE.Vector3();
  listen<PointerEvent>(knob, 'pointerdown', e=>{
    knobId=e.pointerId; knob.setPointerCapture(e.pointerId);
    lastAng=Math.atan2(e.clientY-ringC[1], e.clientX-ringC[0]); e.preventDefault(); e.stopPropagation();
  });
  listen<PointerEvent>(knob, 'pointermove', e=>{
    if(e.pointerId!==knobId) return;
    const a = Math.atan2(e.clientY-ringC[1], e.clientX-ringC[0]);
    let d = a-lastAng; if(d>Math.PI) d-=Math.PI*2; if(d<-Math.PI) d+=Math.PI*2;
    lastAng = a; knobAng += d; turn(viewAxis(), -d);          // 화면에서 시계 방향 = 돌도 시계 방향
  });
  const knobUp = (e: PointerEvent)=>{ if(e.pointerId===knobId) knobId=null; };
  listen<PointerEvent>(knob, 'pointerup', knobUp); listen<PointerEvent>(knob, 'pointercancel', knobUp);
  // 앞뒤로 기울이기: 위아래로 끌면 돌 윗부분이 앞(아래로 끌 때)이나 뒤(위로 끌 때)로 넘어가요
  const tilt = $('tilt'); let tiltId: number | null = null, tiltY=0;
  listen<PointerEvent>(tilt, 'pointerdown', e=>{ tiltId=e.pointerId; tiltY=e.clientY; tilt.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
  listen<PointerEvent>(tilt, 'pointermove', e=>{ if(e.pointerId!==tiltId) return; const dy=e.clientY-tiltY; tiltY=e.clientY; turn(rightAxis(), dy*0.014); });
  const tiltUp = (e: PointerEvent)=>{ if(e.pointerId===tiltId) tiltId=null; };
  listen<PointerEvent>(tilt, 'pointerup', tiltUp); listen<PointerEvent>(tilt, 'pointercancel', tiltUp);
  function placeRing(){
    if(!held){ ring.style.display='none'; return; }
    const p = held.s.mesh.position;
    pv.set(p.x,p.y,p.z).project(camera); const cx=(pv.x+1)/2*innerWidth, cy=(1-pv.y)/2*innerHeight;
    pv.set(p.x,p.y,p.z).add(rightAxis()).project(camera); const ppu=(pv.x+1)/2*innerWidth-cx;      // 1칸이 몇 픽셀인지
    const r = Math.max(58, held.s.size*1.3*ppu + 30);
    ringC=[cx,cy];
    ring.style.display='block'; ring.style.width=ring.style.height=(r*2)+'px';
    ring.style.transform=`translate(${cx-r}px,${cy-r}px)`;
    knob.style.transform=`translate(${Math.cos(knobAng+0.7)*r}px,${Math.sin(knobAng+0.7)*r}px)`;
    tilt.style.transform=`translate(0px,${-r}px)`;
  }

  $('drop').onclick = letGo;
  $('again').onclick = build;
  $('other').onclick = ()=>{ seedShift++; build(); label(); };
  // 조작 설정 창: 놓기·옮기기 방식은 고르는 즉시 바뀌어요
  const setDlg = root.querySelector<HTMLDialogElement>('[data-el="settings"]')!;
  const radios = (name: string)=> [...setDlg.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
  radios('set-hold').forEach(el=>{ el.onchange = ()=>{ holdMode = el.value==='release' ? 'release' : 'button'; if(holdMode==='release' && held && held.pointerId===null) letGo(); setHand(); }; });
  radios('set-move').forEach(el=>{ el.onchange = ()=>{ moveMode = el.value==='free' ? 'free' : 'ground'; setHand(); }; });
  const closeMenu = ()=>{ $('tools').classList.remove('open'); $('menu').setAttribute('aria-expanded', 'false'); $('menutext').textContent = '메뉴'; };
  $('menu').onclick = ()=>{ const o = $('tools').classList.toggle('open'); $('menu').setAttribute('aria-expanded', String(o)); $('menutext').textContent = o ? '닫기' : '메뉴'; };
  $('more').onclick = ()=>{
    radios('set-hold').forEach(el=>{ el.checked = el.value===holdMode; }); radios('set-move').forEach(el=>{ el.checked = el.value===moveMode; });
    closeMenu(); setDlg.showModal();
  };
  $('setclose').onclick = ()=> setDlg.close();
  $('sound').onclick = ()=>{
    if(!soundOn){ soundOn = startSound(); } else { soundOn=false; ac?.suspend?.(); }
    $('soundtext').textContent = soundOn ? '소리 끄기' : '소리 켜기';
  };
  function setHand(){
    const on = !!held;
    ($('drop') as HTMLButtonElement).disabled = !on; $('drop').style.visibility = (holdMode==='button' && (on || !PHONE)) ? 'visible' : 'hidden';
    saveAll();
    $('tip').textContent = !on ? '돌을 눌러서 집어요' : (moveMode==='ground' ? '끌어서 옮기고, 고리로 돌려요' : '끌어서 옮기고, 화면을 돌려 깊이를 맞춰요');
    $('hint').textContent = !on ? '돌을 눌러 집어요 · 빈 곳을 끌면 둘러봐요' : '빈 곳을 끌거나 방향키 좌우로 둘러봐요 · 휠로도 돌려요';
  }
  function label(){
    $('day').textContent = `오늘의 돌 · ${now.getMonth()+1}월 ${now.getDate()}일` + (seedShift ? ` (다른 돌 ${seedShift})` : '');
  }

  // 자판 안내판: 누른 키에 불이 켜지고, 마우스로 눌러도 같은 일을 해요
  const keyEls = [...root.querySelectorAll<HTMLElement>('[data-k]')];
  for(const b of root.querySelectorAll<HTMLElement>('.game__key')){
    const code = b.dataset.k!;
    listen<PointerEvent>(b, 'pointerdown', e=>{ e.preventDefault(); if(code==='Space') letGo(); else keys.add(code); });
    for(const ev of ['pointerup','pointerleave','pointercancel']) listen(b, ev, ()=> keys.delete(code));
  }
  // 집은 돌 둘레에 W A S D가 어느 쪽인지, Q E가 어느 쪽으로 도는지 보여 줘요 (지금 보는 방향 기준)
  const dirEls = Object.fromEntries([...root.querySelectorAll<HTMLElement>('.game__dir')].map(d=>[d.dataset.k!, d]));
  function placeDirs(){
    for(const el of keyEls) el.classList.toggle('on', keys.has(el.dataset.k!) || (!!el.dataset.also && keys.has(el.dataset.also)));
    $('keys').classList.toggle('idle', !held);
    $('keysnote').textContent = held ? (moveMode==='free' ? '방향키 위·아래로 올리고 내려요' : '높이는 알아서 맞춰져요') : '돌을 집으면 쓸 수 있어요';
    $('dirs').style.display = held && !PHONE ? 'block' : 'none';
    if(!held || PHONE) return;
    const p = held.s.mesh.position, [cx,cy] = ringC, r = parseFloat(ring.style.width)/2;
    const put = (code: string, ang: number, dist: number, arrow: boolean) => {
      const el = dirEls[code];
      el.style.transform = `translate(${cx+Math.cos(ang)*dist}px,${cy+Math.sin(ang)*dist}px)`;
      if(arrow) (el.firstElementChild as HTMLElement).style.transform = `rotate(${ang}rad)`;
    };
    const toward = (v: THREE.Vector3) => { pv.set(p.x,p.y,p.z).addScaledVector(v, 0.5).project(camera); return Math.atan2((1-pv.y)/2*innerHeight-cy, (pv.x+1)/2*innerWidth-cx); };
    const R = rightAxis(), V = viewAxis();
    put('KeyD', toward(R), r+70, true); put('KeyA', toward(R.negate()), r+70, true);
    put('KeyS', toward(V), r+70, true); put('KeyW', toward(V.negate()), r+70, true);
    put('KeyQ', -Math.PI*0.75, r+24, false); put('KeyE', -Math.PI*0.25, r+24, false);
  }

  /* ---------- 실시간으로 남이 쌓는 모습 보기 (지금은 같은 브라우저의 두 창끼리만) ---------- */
  // 방문 통계: 횟수와 개수만 보내요. 소원 글·소원 종류는 보내지 않아요 (public/js/analytics.js)
  const track = (name: string, params: Record<string, number | string> = {}) => { try{ (window as unknown as {sowonTrack?: (n: string, p: object) => void}).sowonTrack?.(name, params); }catch{ /* 통계가 막혀 있어도 게임은 그대로 */ } };
  const myId = Math.random().toString(36).slice(2,8);
  const qs = new URLSearchParams(location.search);
  const dbg = qs.has('debug');
  const apiUrl = (dbg && qs.get('api')) || API_URL;          // ?debug&api=주소 로 시험용 서버를 볼 수 있어요
  const wsUrl = (dbg && qs.get('ws')) || WS_URL;
  // 기기마다 무작위 익명 번호 (누구인지 알 수 없는 번호). 탑을 올리고 지울 때만 써요
  let anon = '';
  try{
    anon = localStorage.getItem('sowontap:anon') || '';
    if(!/^[0-9a-f-]{32,40}$/.test(anon)){ anon = crypto.randomUUID(); localStorage.setItem('sowontap:anon', anon); }
  }catch{ anon = ''; }

  /* ---------- 쌓는 과정 기록 (계곡에 남길 때 함께 올라가요) · 다시 보기 ---------- */
  // 0.5초마다, 움직인 돌만 [지난 시간(0.1초 단위), 돌 번호, x, y, z, qx, qy, qz, qw, 돌 번호, ...]로 적어요. 쉬는 시간은 2초로 줄여요
  let recFrames: number[][] = [], recLast: number[][] = [], recT = 0, recGap = 0, recNums = 0;
  function recReset(){ recFrames = []; recLast = []; recT = 0; recGap = 0; recNums = 0; }
  const poseOf = (s: Stone) => { const p=s.body.translation(), q=s.body.rotation(); return [r3(p.x),r3(p.y),r3(p.z),r3(q.x),r3(q.y),r3(q.z),r3(q.w)]; };
  function recStep(dt: number){
    recT += dt; recGap += dt; if(recT < 0.5) return; recT = 0;
    if(recNums > 7000 || recFrames.length >= 680) return;          // 너무 길면 그만 적어요. 마지막 모습은 남길 때 따로 붙여요
    const f: number[] = [Math.min(20, Math.round(recGap*10))];
    stones.forEach((s,i)=>{
      const a = poseOf(s), b = recLast[i];
      if(b && a.every((v,k)=>Math.abs(v-b[k]) < 0.004)) return;
      recLast[i] = a; f.push(i, ...a);
    });
    if(f.length > 1){ recFrames.push(f); recNums += f.length; recGap = 0; }
  }
  function recNow(){
    const last: number[] = [5]; stones.forEach((s,i)=> last.push(i, ...poseOf(s)));
    return {shapes: stones.map(s=>({pts:Array.from(s.pts, r3), color:s.color})), frames: [...recFrames, last]};
  }
  let replayRun: {frames: number[][]; i: number; wait: number; end: number} | null = null;
  function playReplay(rp: {shapes: LiveShape[]; frames: number[][]}){
    dropRemote('replay');
    const r = getRemote('replay'); if(!r){ toast('옆 바위가 다 차서 지금은 볼 수 없어요'); return; }
    r.label.textContent = '쌓는 모습을 다시 보고 있어요';
    setShapes(r, rp.shapes, 'replay');
    replayRun = {frames: rp.frames, i: 0, wait: 0, end: 0};
  }
  function replayStep(dt: number){
    const run = replayRun; if(!run) return;
    const r = remotes.get('replay'); if(!r){ replayRun = null; return; }
    r.seen = performance.now();
    if(run.i >= run.frames.length){ run.end += dt; if(run.end > 6){ dropRemote('replay'); replayRun = null; } return; }
    run.wait -= dt*2.5;                                            // 2.5배 빠르게 보여 줘요
    while(run.wait <= 0 && run.i < run.frames.length){
      const f = run.frames[run.i++];
      for(let k=1; k+7<f.length; k+=8){
        const mesh = r.meshes[f[k]]; if(!mesh) continue;
        const w = {p:new THREE.Vector3(f[k+1],f[k+2],f[k+3]), q:new THREE.Quaternion(f[k+4],f[k+5],f[k+6],f[k+7])};
        r.want[f[k]] = w;
        if(!mesh.visible){ mesh.position.copy(w.p); mesh.quaternion.copy(w.q); mesh.visible = true; }
      }
      run.wait += (run.frames[run.i]?.[0] ?? 0)/10;
    }
  }
  const SLOTS = [[-3.3,-5.8],[3.3,-5.8],[0,-10],[-8.5,-10.5],[8.5,-10.5]];     // 옆 바위 자리
  const remotes = new Map<string, Remote>();
  const r3 = (v: number) => Math.round(v*1000)/1000;
  function dropRemote(id: string){
    const r = remotes.get(id); if(!r) return;
    scene.remove(r.group); r.meshes.forEach(m=>{ m.geometry.dispose(); m.material.dispose(); }); r.label.remove(); remotes.delete(id);
  }
  function getRemote(id: string): Remote | null {
    const had = remotes.get(id); if(had) return had;
    const used = new Set([...remotes.values()].map(x=>x.slot));
    const slot = SLOTS.findIndex((_,i)=>!used.has(i)); if(slot<0) return null;       // 자리가 다 찼어요
    const group = new THREE.Group(); group.position.set(SLOTS[slot][0], 0, SLOTS[slot][1]);
    const rock = new THREE.Mesh(slab.geometry, slab.material); rock.receiveShadow = true; group.add(rock); scene.add(group);
    const label = document.createElement('p'); label.className = 'game__who'; label.textContent = '누군가 쌓고 있어요'; root.appendChild(label);
    const r: Remote = {slot, group, meshes:[], want:[], key:'', seen:performance.now(), label}; remotes.set(id, r); return r;
  }
  function setShapes(r: Remote, shapes: LiveShape[], key: string){
    r.meshes.forEach(x=>{ r.group.remove(x); x.geometry.dispose(); x.material.dispose(); });
    r.meshes = shapes.map(sh=>{
      const mesh: StoneMesh = new THREE.Mesh(new ConvexGeometry(toVecs(Float32Array.from(sh.pts))), new THREE.MeshStandardMaterial({color:sh.color, roughness:0.93, flatShading:true}));
      mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false; r.group.add(mesh); return mesh;
    });
    r.key = key; r.want = [];
  }
  function onLive(m: LiveMsg){
    if(m.id===myId || m.id==='replay') return;
    if(m.bye){ dropRemote(m.id); return; }
    const r = getRemote(m.id); if(!r) return;
    r.seen = performance.now();
    if(m.shapes && m.key && r.key!==m.key && m.shapes.length<=12) setShapes(r, m.shapes, m.key);
    if(m.t && m.key===r.key && m.t.length===r.meshes.length){
      const first = !r.want.length;
      r.want = m.t.map(a=>({p:new THREE.Vector3(a[0],a[1],a[2]), q:new THREE.Quaternion(a[3],a[4],a[5],a[6])}));
      if(first) r.meshes.forEach((mesh,i)=>{ mesh.position.copy(r.want[i].p); mesh.quaternion.copy(r.want[i].q); mesh.visible = true; });
    }
  }
  const link = wsUrl ? openServerLink(wsUrl, onLive) : openLocalLink(onLive);
  listen(window, 'pagehide', ()=> link?.send({id:myId, bye:true}));
  let netT = 0, shapeT = 9, aliveT = 0, lastSent = '';
  // 지금 계곡에 있는 사람 수와 오늘 남겨진 탑 수 (1분마다, 화면이 보일 때만 물어봐요)
  let stat: {now: number; today: number; best: number} | null = null, lastLive = '', wasResting = false;
  async function loadStat(fresh = false){
    if(!apiUrl || document.hidden || (link?.idle() && !fresh)) return;     // 쉬는 중에는 묻지 않아요
    try{
      const res = await fetch(`${apiUrl}/stats?day=${today()}` + (fresh ? `&t=${Date.now()}` : '')); if(!res.ok) return;
      const d = await res.json() as {now?: number; today?: number; best?: number};
      stat = {now: Math.max(1, Number(d.now) || 0), today: Number(d.today) || 0, best: Number(d.best) || 0};      // 나도 한 명이에요
    }catch{ /* 숫자가 없으면 표시하지 않아요 */ }
  }
  window.setTimeout(()=>void loadStat(), 2500);
  const statTimer = window.setInterval(()=>void loadStat(), 60000);
  function netStep(dt: number){
    if(link){
      netT += dt; shapeT += dt; aliveT += dt;
      if(netT >= 1/link.rate){
        netT = 0;
        const t = stones.map(poseOf);
        const now = JSON.stringify(t), moved = now!==lastSent;
        if(moved || aliveT >= link.alive){                       // 움직일 때만 보내고, 가만히 있을 땐 1초에 한 번 "나 있어요"
          const msg: LiveMsg = {id:myId, key:daySeed+':'+seedShift+':'+buildCount+':'+stones.length, t};
          if(shapeT >= link.shapes){ shapeT = 0; msg.shapes = stones.map(s=>({pts:Array.from(s.pts, r3), color:s.color})); }
          link.send(msg); lastSent = now; aliveT = 0;
        }
      }
    }
    recStep(dt); replayStep(dt);
    // 받은 위치를 부드럽게 따라가요 (보는 쪽은 물리 계산을 하지 않아요)
    const now = performance.now(), k = 1-Math.pow(0.001, dt*2.2);
    for(const [id, r] of remotes){
      if(now - r.seen > (link ? link.alive*2500+1500 : 4000)){ dropRemote(id); continue; }
      r.meshes.forEach((mesh,i)=>{ const w=r.want[i]; if(w){ mesh.position.lerp(w.p,k); mesh.quaternion.slerp(w.q,k); } });
      pv.set(r.group.position.x, 2.0, r.group.position.z).project(camera);
      const on = pv.z < 1 && Math.abs(pv.x) < 1.05;
      r.label.hidden = !on;
      if(on) r.label.style.transform = `translate(-50%,-50%) translate(${(pv.x+1)/2*innerWidth}px,${(1-pv.y)/2*innerHeight}px)`;
    }
    const near = [...remotes.keys()].filter(id=>id!=='replay').length;
    const people = near ? `옆 바위에서 ${near}명이 쌓고 있어요` + (stat && stat.now > near+1 ? ` · 계곡에 모두 ${stat.now}명` : '')
      : !stat ? '' : stat.now > 1 ? `지금 계곡에 ${stat.now}명이 있어요` : '지금은 계곡에 혼자예요';
    const resting = !!link?.idle();
    if(wasResting && !resting) void loadStat(true);   // 다시 손대면 숫자부터 새로
    wasResting = resting;
    const liveText = resting ? '오래 쉬어서 계곡과 잠시 끊었어요 · 화면을 누르면 다시 이어져요' : [people, stat && stat.today ? `오늘 남겨진 탑 ${stat.today}개` : '', stat && stat.best ? `가장 높은 탑 ${stat.best}cm` : ''].filter(Boolean).join(' · ');
    if(liveText !== lastLive){ lastLive = liveText; $('live').textContent = liveText; }
  }

  /* ---------- 계곡에 남기기: 소원 종류 + 소원 적기 → 내 바위 뒤에 탑과 등이 남아요 ---------- */
  let towerNow: Stone[] = [];
  const wishDlg = root.querySelector<HTMLDialogElement>('[data-el="wish"]')!;
  const wishForm = root.querySelector<HTMLFormElement>('[data-el="wishform"]')!;
  const wishRows = [...root.querySelectorAll<HTMLElement>('[data-el="wishrow"]')];
  const MAX_WISHES = 3;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const places = new THREE.Group(); scene.add(places);
  const SPOTS = [[0,-3.1],[-2.3,-3.3],[2.3,-3.3],[-4.5,-3.6],[4.5,-3.6]];        // 내 자리: 내 바위 바로 뒤, 새 탑이 가운데
  let towers = loadTowers(), placeLanterns: Lantern[] = [];
  function drawPlaces(newId = ''){
    for(const L of placeLanterns){ const i = lanterns.indexOf(L); if(i>=0) lanterns.splice(i,1); }
    placeLanterns = [];
    for(const g of [...places.children]){ places.remove(g); g.traverse(o=>{ const m = o as THREE.Mesh; if(m.geometry && m.material!==lampDark && m.material!==lampPaper){ m.geometry.dispose(); (m.material as THREE.Material).dispose?.(); } }); }
    towers.slice(-SPOTS.length).reverse().forEach((rec, i)=>{
      const g = new THREE.Group(); g.position.set(SPOTS[i][0], 0, SPOTS[i][1]); g.userData.rec = rec;
      const rock = decoStone(1.05, '#3b4744'); rock.scale.y = 0.3; rock.position.y = -0.3; g.add(rock);
      const pile = new THREE.Group(); pile.scale.setScalar(0.62); pile.position.y = -0.14; g.add(pile);
      for(const st of rec.stones){
        const m = new THREE.Mesh(new ConvexGeometry(toVecs(Float32Array.from(st.pts))), new THREE.MeshStandardMaterial({color:st.color, roughness:0.93, flatShading:true, emissive:'#6a3d16', emissiveIntensity:0.18*sky.lamp}));
        m.position.set(st.t[0],st.t[1],st.t[2]); m.quaternion.set(st.t[3],st.t[4],st.t[5],st.t[6]); pile.add(m);
      }
      placeLanterns.push(lantern(0.72, -0.3, 0.42, 1.25, true, g, rec.id===newId && !reduce ? performance.now() : 0));
      places.add(g);
    });
  }
  drawPlaces();

  /* ---------- 남들이 계곡에 남긴 탑 (서버에서 받아 와요. 30일 동안 보여요) ---------- */
  type Pub = { id: string; day: string; kinds: string[]; stones: TowerRec['stones']; hasReplay: boolean };
  const others = new THREE.Group(); scene.add(others);
  let otherLanterns: Lantern[] = [];
  function drawOthers(list: Pub[]){
    for(const L of otherLanterns){ const i = lanterns.indexOf(L); if(i>=0) lanterns.splice(i,1); }
    otherLanterns = [];
    for(const g of [...others.children]){ others.remove(g); g.traverse(o=>{ const m = o as THREE.Mesh; if(m.geometry && m.material!==lampDark && m.material!==lampPaper){ m.geometry.dispose(); (m.material as THREE.Material).dispose?.(); } }); }
    const mine = new Set(towers.map(t=>t.sid));
    const show = list.filter(t=>!mine.has(t.id)).slice(0, FAR_SPOTS.length);
    const ORDER = [1,9,0,4,3,2,5,8,6,7];                       // 화면 가운데에서 잘 보이는 자리부터 채워요
    const taken = new Set(ORDER.slice(0, show.length));
    decoCairns.forEach((g,i)=>{ g.visible = !taken.has(i); });
    show.forEach((pub, n)=>{
      const i = ORDER[n];
      const g = new THREE.Group(); g.position.set(FAR_SPOTS[i][0], 0, FAR_SPOTS[i][1]); g.userData.pub = pub;
      const rock = decoStone(1.5, '#3b4744'); rock.scale.y = 0.3; rock.position.y = -0.34; g.add(rock);
      const pile = new THREE.Group(); pile.scale.setScalar(1.15); pile.position.y = -0.12; g.add(pile);
      for(const st of pub.stones){
        const m = new THREE.Mesh(new ConvexGeometry(toVecs(Float32Array.from(st.pts))), new THREE.MeshStandardMaterial({color:st.color, roughness:0.93, flatShading:true, emissive:'#6a3d16', emissiveIntensity:0.18*sky.lamp}));
        m.position.set(st.t[0],st.t[1],st.t[2]); m.quaternion.set(st.t[3],st.t[4],st.t[5],st.t[6]); pile.add(m);
      }
      otherLanterns.push(lantern(1.0, -0.3, 0.5, 1.25, true, g));
      others.add(g);
    });
    applySky();
  }
  let pubs: Pub[] = [];
  async function loadOthers(){
    if(!apiUrl) return;
    try{
      const res = await fetch(apiUrl + '/towers'); if(!res.ok) return;
      const data = await res.json() as { towers?: Pub[] };
      pubs = Array.isArray(data.towers) ? data.towers.filter(t=>t && Array.isArray(t.stones) && t.stones.length <= 8) : [];
      drawOthers(pubs);
    }catch{ /* 서버에 닿지 않으면 장식 탑만 보여요 */ }
  }
  void loadOthers();
  let cardPub: Pub | null = null;
  function showPub(pub: Pub){
    const [, m, d] = pub.day.split('-');
    $('cardhead').textContent = `${Number(m)}월 ${Number(d)}일 · 누군가 남긴 탑`;
    $('cardwish').textContent = pub.kinds.map(k=>KINDS[k] ?? '그냥').join(' · ');
    cardPub = pub; $('cardplay').hidden = !pub.hasReplay; $('card').hidden = false;
  }
  $('cardplay').onclick = async ()=>{
    const pub = cardPub; if(!pub || !apiUrl) return;
    $('card').hidden = true;
    try{
      const res = await fetch(`${apiUrl}/replay?day=${pub.day}&id=${pub.id}`);
      if(!res.ok) throw new Error('none');
      playReplay(await res.json());
      track('view_replay');
      toast('옆 바위에서 쌓는 모습이 다시 보여요');
    }catch{ toast('쌓는 모습을 불러오지 못했어요'); }
  };
  function showCard(rec: TowerRec){
    cardPub = null; $('cardplay').hidden = true;
    const [, m, d] = rec.day.split('-');
    const list = rec.wishes?.length ? rec.wishes : [{kind:rec.kind, wish:rec.wish}];
    $('cardhead').textContent = `${Number(m)}월 ${Number(d)}일 · 소원 ${list.length}개`;
    $('cardwish').textContent = list.map(w=> (KINDS[w.kind] ?? '그냥') + (w.wish ? ` · ${w.wish}` : '')).join('\n');
    $('card').hidden = false;
  }
  $('cardclose').onclick = ()=>{ $('card').hidden = true; };
  let toastT = 0;
  function toast(text: string){ $('stand').textContent = text; $('stand').classList.add('on'); clearTimeout(toastT); toastT = window.setTimeout(()=> $('stand').classList.remove('on'), 5000); }

  // 아이폰 사파리는 일주일쯤 안 들르면 이 사이트의 저장을 지워요. 홈 화면에 추가한 쪽은 따로 세서 남아 있어요 (PLAN.md 9장)
  const nav = navigator as Navigator & { standalone?: boolean };
  const isIOS = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const atHome = nav.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const keepDlg = root.querySelector<HTMLDialogElement>('[data-el="keep"]')!;
  let keepSeen = saved.keepSeen === true;
  const saveAll = ()=> saveSettings({holdMode, moveMode, bestCm, keepSeen});
  function openKeep(thenLeave: boolean){ $('keepgo').hidden = !thenLeave; keepDlg.showModal(); }
  if(isIOS && !atHome){ $('keepopen').hidden = false; $('settools').hidden = false; $('keepopen').onclick = ()=>{ setDlg.close(); openKeep(false); }; }
  $('keepclose').onclick = ()=> keepDlg.close();
  if(apiUrl && anon){
    $('wipe').hidden = false; $('settools').hidden = false;
    $('wipe').onclick = async ()=>{
      if(!window.confirm('계곡에 올린 내 탑을 모두 지울까요? 남들에게 더는 보이지 않아요. 이 기기의 내 바위 뒤 탑은 그대로예요.')) return;
      try{
        const res = await fetch(apiUrl + '/towers', {method:'DELETE', headers:{'content-type':'application/json'}, body: JSON.stringify({anon})});
        if(!res.ok) throw new Error(String(res.status));
        towers.forEach(t=>{ delete t.sid; }); saveTowers(towers);
        toast('계곡에 올린 내 탑을 지웠어요');
      }catch{ toast('지우지 못했어요. 잠시 뒤에 다시 해 주세요'); }
    };
  }
  $('keepgo').onclick = ()=>{ keepDlg.close(); openWish(); };
  /* ---------- 자랑하기: 남긴 탑을 그림으로 (탑 모습 · 높이 · 돌 개수 · 날짜). 소원 글은 넣지 않아요 ---------- */
  const bragDlg = root.querySelector<HTMLDialogElement>('[data-el="brag"]')!;
  const bragImg = root.querySelector<HTMLImageElement>('[data-el="bragimg"]')!;
  let bragFile: File | null = null, bragUrl = '', bragCm = 0;
  // 탑을 정면에서 조금 내려다본 모습으로 한 장 찍어요 (화면에 보이기 전에 원래 시점으로 다시 그려요)
  function snapTower(members: Stone[]): {shot: HTMLCanvasElement; cm: number} | null {
    try{
      const b3 = new THREE.Box3(); members.forEach(s=> b3.expandByObject(s.mesh, true));
      const c = b3.getCenter(new THREE.Vector3()), h = Math.max(0.3, b3.max.y);
      const cam = camera.clone(); cam.fov = 30; cam.aspect = cv.width/cv.height;
      const dist = 2.3 + h*2.3, th = camTh;
      cam.position.set(c.x + Math.sin(th)*dist, h*0.55 + dist*0.34, c.z + Math.cos(th)*dist);
      cam.lookAt(c.x, h*0.5, c.z); cam.updateProjectionMatrix();
      const hide = [spot, spotHint, plumb, plumbHint], was = hide.map(o=>o.visible);
      hide.forEach(o=>{ o.visible = false; });
      renderer.render(scene, cam);
      const side = Math.min(cv.width, cv.height), shot = document.createElement('canvas'); shot.width = shot.height = 1080;
      shot.getContext('2d')!.drawImage(cv, (cv.width-side)/2, (cv.height-side)/2, side, side, 0, 0, 1080, 1080);
      hide.forEach((o,i)=>{ o.visible = was[i]; });
      renderer.render(scene, camera);
      return {shot, cm: Math.round(b3.max.y*TUNE.cmPerUnit)};
    }catch{ return null; }
  }
  function openBrag(shot: HTMLCanvasElement, cm: number, count: number, day: string, isTop: boolean, gemName = ''){
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); if(!g) return;
    g.drawImage(shot, 0, 0);
    g.fillStyle = '#13201f'; g.fillRect(0, 1080, W, H-1080);
    g.fillStyle = '#e0b060'; g.fillRect(0, 1080, W, 6);
    const title = '"Gowun Batang", "Noto Serif KR", serif', body = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    g.textBaseline = 'alphabetic';
    if(isTop){ g.fillStyle = '#e0b060'; g.font = `700 34px ${body}`; g.fillText('오늘 계곡에서 가장 높은 탑', 64, 1150); }
    g.fillStyle = '#e8efe9'; g.font = `700 112px ${title}`; g.fillText(`${cm}cm`, 60, isTop ? 1262 : 1232);
    const [, m, d] = day.split('-');
    g.font = `500 36px ${body}`; g.fillStyle = '#b9c6bf'; g.fillText(`돌 ${count}개 · ${Number(m)}월 ${Number(d)}일` + (gemName ? ` · ${gemName}이 든 탑` : ''), 64, isTop ? 1314 : 1292);
    g.textAlign = 'right';
    g.fillStyle = '#e8efe9'; g.font = `700 52px ${title}`; g.fillText('소원탑', W-64, 1226);
    g.fillStyle = '#e0b060'; g.font = `500 32px ${body}`; g.fillText('sowontop.com', W-64, 1282);
    c.toBlob(blob=>{
      if(!blob) return;
      bragFile = new File([blob], `sowontap-${day}.png`, {type:'image/png'}); bragCm = cm;
      if(bragUrl) URL.revokeObjectURL(bragUrl);
      bragUrl = URL.createObjectURL(blob); bragImg.src = bragUrl;
      $('bragtitle').textContent = isTop ? '오늘 계곡에서 가장 높은 탑이에요' : '탑을 남겼어요';
      const canShare = !!bragFile && !!navigator.canShare && navigator.canShare({files:[bragFile]});
      $('bragshare').textContent = canShare ? '자랑하기' : '그림 저장하기';
      if(!bragDlg.open && !wishDlg.open) bragDlg.showModal();
    }, 'image/png');
  }
  $('bragclose').onclick = ()=> bragDlg.close();
  const donateDlg = root.querySelector<HTMLDialogElement>('[data-el="donate"]')!;
  $('donateopen').onclick = ()=>{ closeMenu(); donateDlg.showModal(); track('open_donate'); };
  $('donateclose').onclick = ()=> donateDlg.close();
  $('donatego').onclick = ()=> track('click_donate');
  $('bragshare').onclick = async ()=>{
    if(!bragFile) return;
    track('share_tower');
    try{
      if(navigator.canShare && navigator.canShare({files:[bragFile]})){
        await navigator.share({files:[bragFile], title:'소원탑', text:`소원탑에서 ${bragCm}cm 돌탑을 쌓았어요 · sowontop.com`});
        return;
      }
    }catch(e){ if((e as Error).name === 'AbortError') return; }      // 공유 창을 그냥 닫은 경우
    const a = document.createElement('a'); a.href = bragUrl; a.download = bragFile.name; a.click();
    toast('그림을 저장했어요');
  };
  $('leave').onclick = ()=>{
    if(!towerNow.length) return;
    if(held) letGo(); keys.clear();
    if(isIOS && !atHome && !keepSeen){ keepSeen = true; saveAll(); openKeep(true); return; }   // 처음 남길 때 한 번만
    openWish();
  };
  function openWish(){
    if(!towerNow.length) return;
    $('wishreplace').hidden = !towers.some(t=>t.day===today());
    wishForm.reset();
    wishRows.forEach((row,i)=>{ row.hidden = i>0; });
    $('wishmore').hidden = false;
    wishDlg.showModal();
  }
  $('wishcancel').onclick = ()=> wishDlg.close();
  $('wishmore').onclick = ()=>{
    const next = wishRows.find(row=>row.hidden); if(!next) return;
    next.hidden = false; next.querySelector('textarea')?.focus(); next.scrollIntoView({block:'nearest'});
    $('wishmore').hidden = wishRows.filter(row=>!row.hidden).length >= MAX_WISHES;
  };
  listen(wishForm, 'submit', e=>{
    e.preventDefault();
    const members = towerNow; if(!members.length){ wishDlg.close(); return; }
    const b = members[0].body.translation();
    const fd = new FormData(wishForm);
    const wishes = wishRows.map((row,i)=> row.hidden ? null : {kind:String(fd.get('kind'+i) || 'just'), wish:String(fd.get('wish'+i) || '').trim().slice(0,60)})
      .filter((w): w is {kind:string; wish:string} => !!w).slice(0, MAX_WISHES);
    if(!wishes.length) wishes.push({kind:'just', wish:''});
    const rec: TowerRec = {
      id: Date.now().toString(36), day: today(),
      kind: wishes[0].kind, wish: wishes[0].wish, wishes,
      stones: members.map(s=>{ const p=s.body.translation(), q=s.body.rotation(); return {pts:Array.from(s.pts, r3), color:s.color, t:[r3(p.x-b.x),r3(p.y),r3(p.z-b.z),r3(q.x),r3(q.y),r3(q.z),r3(q.w)]}; }),
    };
    const next = [...towers.filter(t=>t.day!==rec.day), rec].slice(-40);       // 하루에 탑 하나(오늘 것이 있으면 바꿔요), 탑 하나에 소원은 세 개까지
    wishDlg.close();
    if(!saveTowers(next)){ toast('이 브라우저에서는 저장이 막혀 있어서 남기지 못했어요'); return; }
    const replay = recNow(), snap = snapTower(members), count = members.length, gemName = members.find(x=>x.gem)?.rare ?? '';
    towers = next; drawPlaces(rec.id); applySky(); build();
    toast('등불을 켰어요. 내 바위 뒤에 탑이 남았어요');
    track('leave_tower', {stones: rec.stones.length, wishes: wishes.length});
    if(apiUrl && anon){                                  // 계곡에도 올려요. 소원 글은 보내지 않고 종류만 보내요
      fetch(apiUrl + '/towers', {method:'POST', headers:{'content-type':'application/json'},
        body: JSON.stringify({anon, day: rec.day, kinds: wishes.map(w=>w.kind), stones: rec.stones, replay})})
        .then(res=> res.ok ? res.json() as Promise<{id?: string}> : Promise.reject(new Error(String(res.status))))
        .then(async (data: {id?: string; cm?: number})=>{
          if(data.id){ rec.sid = data.id; saveTowers(towers); drawOthers(pubs); }
          await loadStat(true);                            // 오늘 가장 높은 탑인지 보려고 바로 다시 물어봐요
          const cm = typeof data.cm === 'number' ? data.cm : snap ? snap.cm : 0;
          if(snap) openBrag(snap.shot, cm, count, rec.day, !!stat && stat.best > 0 && cm >= stat.best, gemName);
        })
        .catch(()=>{ toast('내 바위 뒤에는 남았지만, 계곡에는 올리지 못했어요'); if(snap) openBrag(snap.shot, snap.cm, count, rec.day, false, gemName); });
    } else if(snap) openBrag(snap.shot, snap.cm, count, rec.day, false, gemName);
    if(!/Firefox/.test(nav.userAgent)) nav.storage?.persist?.().catch(()=>{});      // 브라우저에 오래 보관해 달라고 부탁 (파이어폭스는 허락 창이 떠서 뺌)
  });

  /* ---------- 떨어질 자리 표시 ---------- */
  // 돌에 가려지면 같이 가려져요. 가려진 동안에는 아주 옅은 자국만 보여서, 앞 돌 위에 있는 것처럼 보이지 않아요
  const ringGeo = new THREE.RingGeometry(0.16,0.2,28), lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0,-1,0)]);
  const spot = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({color:'#f6f3ea', transparent:true, opacity:0.9, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
  const spotHint = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({color:'#f6f3ea', transparent:true, opacity:0.14, side:THREE.DoubleSide, depthTest:false}));
  const plumb = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({color:'#f6f3ea', transparent:true, opacity:0.6}));
  const plumbHint = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({color:'#f6f3ea', transparent:true, opacity:0.1, depthTest:false}));
  const marks = [spot, spotHint, plumb, plumbHint];
  for(const m of marks){ m.renderOrder = 5; m.visible = false; scene.add(m); }
  const FLAT = new THREE.Vector3(0,0,1), nv = new THREE.Vector3();
  // 바닥 따라 옮기기: 돌 아래(가운데와 네 귀퉁이)를 내려다보고, 가장 높은 곳 바로 위에 돌을 띄워요
  const DOWN = {x:0,y:-1,z:0};
  const skipAbove = new Set<number>();
  const notAbove = (c: {handle: number})=> !skipAbove.has(c.handle);
  function hover(){
    if(!held || moveMode!=='ground') return;
    box.setFromObject(held.s.mesh);
    const half=(box.max.y-box.min.y)/2, hx=(box.max.x-box.min.x)*0.5, hz=(box.max.z-box.min.z)*0.5, t=held.target, p=held.s.body.translation();
    if(skipAbove.size){                              // 얹혀 있던 돌이 옆으로 떨어졌거나 아래로 내려갔으면 다시 보통 돌로 봐요
      for(const o of stones){
        if(!skipAbove.has(o.col.handle)) continue;
        const q2 = o.body.translation();
        if(q2.y < p.y || Math.hypot(q2.x-p.x, q2.z-p.z) > Math.max(hx,hz) + 0.3) skipAbove.delete(o.col.handle);
      }
    }
    let top = -0.3;
    for(const f of [0,0.5,1]){                       // 지금 자리부터 가려는 자리까지, 가는 길 위도 같이 봐요 (탑 옆구리를 치지 않게)
      const cx=p.x+(t.x-p.x)*f, cz=p.z+(t.z-p.z)*f;
      for(const [ox,oz] of [[0,0],[hx,0],[-hx,0],[0,hz],[0,-hz]]){
        const h = world.castRay(new RAPIER.Ray({x:cx+ox,y:9,z:cz+oz}, DOWN), 12, true, undefined, undefined, held.s.col, undefined, notAbove);
        if(h) top = Math.max(top, 9-h.timeOfImpact);
      }
    }
    t.y += (top + half + 0.16 - t.y)*0.3;
  }
  function placeSpot(){
    if(!held){ for(const m of marks) m.visible = false; return; }
    const p = held.s.body.translation();
    const h = world.castRayAndGetNormal(new RAPIER.Ray({x:p.x,y:p.y,z:p.z}, DOWN), 12, true, undefined, undefined, held.s.col);
    const drop = h ? h.timeOfImpact : p.y + 0.3;
    if(h) nv.set(h.normal.x, h.normal.y, h.normal.z); else nv.set(0,1,0);       // 닿을 면의 기울기대로 눕혀요
    for(const m of marks) m.visible = true;
    for(const m of [spot, spotHint]){ m.position.set(p.x, p.y - drop, p.z).addScaledVector(nv, 0.015); m.quaternion.setFromUnitVectors(FLAT, nv); }
    for(const m of [plumb, plumbHint]){ m.position.set(p.x, p.y, p.z); m.scale.set(1, drop, 1); }
  }

  /* ---------- 매 순간 ---------- */
  const q = new THREE.Quaternion(), dq = new THREE.Quaternion(), box = new THREE.Box3();
  let standT = 0, bestStand = 0;

  let stepN = 0;
  function physicsStep(){
    if(held){
      const b = held.s.body, p = b.translation(), cur = b.linvel();
      let vx=(held.target.x-p.x)*TUNE.follow, vy=(held.target.y-p.y)*TUNE.follow, vz=(held.target.z-p.z)*TUNE.follow;
      if(moveMode==='ground' && held.target.y-p.y > 0.12){ vx*=0.15; vz*=0.15; }     // 먼저 올라간 다음 옆으로 가요
      const len = Math.hypot(vx,vy,vz); if(len>TUNE.maxSpeed){ const k=TUNE.maxSpeed/len; vx*=k; vy*=k; vz*=k; }
      const g = TUNE.grip;
      b.setLinvel({x:cur.x+(vx-cur.x)*g, y:cur.y+(vy-cur.y)*g, z:cur.z+(vz-cur.z)*g}, true);
      b.setAngvel({x:0,y:0,z:0}, true);
      if(held.spin.length){
        const r = b.rotation(); q.set(r.x,r.y,r.z,r.w);
        for(const sp of held.spin){
          const stepA = Math.sign(sp.left)*Math.min(Math.abs(sp.left), 0.16);
          dq.setFromAxisAngle(sp.axis, stepA); q.premultiply(dq); sp.left -= stepA;
        }
        held.spin = held.spin.filter(sp=>Math.abs(sp.left)>1e-4);
        b.setRotation({x:q.x,y:q.y,z:q.z,w:q.w}, true);
      }
    }
    world.step();
    // 납작한 돌은 가만히 있어도 미세하게 계속 떨려요(물리 계산의 한계). 거의 안 움직인 돌은 속도를 지워서 멈춰 세워요.
    // 밀리거나 받침이 빠지면 1/3초 안에 다시 풀려서 평소처럼 움직여요
    stepN++;
    for(const s of stones){
      if(held && held.s===s){ s.still = false; continue; }
      if(stepN % TUNE.stillEvery === 0){
        const p = s.body.translation(), r = s.body.rotation(); q.set(r.x,r.y,r.z,r.w);
        s.still = Math.hypot(p.x-s.rp.x, p.y-s.rp.y, p.z-s.rp.z) < TUNE.stillMove && s.rq.angleTo(q) < TUNE.stillTurn;
        s.rp.set(p.x,p.y,p.z); s.rq.copy(q);
      }
    }
    for(const s of stones){
      const v = s.body.linvel(), sp = Math.hypot(v.x,v.y,v.z);
      if(s.prevSpeed - sp > 0.7 && (!held || held.s!==s)) clack(s.prevSpeed - sp, s.size);
      s.prevSpeed = sp;
      if(s.body.translation().y < -1.6) sendHome(s);       // 물에 빠지면 물가로 돌아와요
    }
    for(const s of stones) if(s.still){ s.body.setLinvel({x:0,y:0,z:0}, false); s.body.setAngvel({x:0,y:0,z:0}, false); s.prevSpeed = 0; }
  }

  function measure(dt: number){
    let upper = 0, top = 0, calm = true; const ups: Stone[] = [], downs: Stone[] = [];
    for(const s of stones){
      if(held && held.s===s){ calm=false; continue; }
      const v = s.body.linvel(), w = s.body.angvel();
      if(Math.hypot(v.x,v.y,v.z) > 0.04 || Math.hypot(w.x,w.y,w.z) > 0.12) calm = false;
      let onSlab = false;
      for(const c of slabCols) world.contactPair(c, s.col, m=>{ if(m.numContacts()>0) onSlab = true; });
      if(!onSlab && s.body.translation().y > 0.1){
        upper++; ups.push(s); box.setFromObject(s.mesh, true); top = Math.max(top, box.max.y);       // true: 기울어진 돌도 실제 꼭짓점으로 재요 (서버 계산과 같게)
      } else downs.push(s);
    }
    const tall = upper ? upper+1 : 0;
    if(tall>=3 && calm){ standT += dt; bestStand = Math.max(bestStand, standT); } else standT = 0;
    // 탑을 이루는 돌: 위에 얹힌 돌들 + 그 아래를 받치는 바닥 돌 하나
    towerNow = [];
    if(ups.length){
      const cx = ups.reduce((a,s)=>a+s.body.translation().x,0)/ups.length, cz = ups.reduce((a,s)=>a+s.body.translation().z,0)/ups.length;
      const base = downs.sort((a,b)=>{ const p=a.body.translation(), q=b.body.translation(); return Math.hypot(p.x-cx,p.z-cz)-Math.hypot(q.x-cx,q.z-cz); })[0];
      towerNow = base ? [base, ...ups] : ups;
    }
    $('leave').hidden = !(standT >= TUNE.standSeconds) || wishDlg.open;
    const cm = Math.round(top*TUNE.cmPerUnit), stood = standT >= TUNE.standSeconds;
    if(stood && cm > bestCm){                                  // 기록은 탑이 가만히 서 있을 때만 올라가요. 이 기기에만 남아요
      if(bestCm > 0 && !told){ told = true; toast(`내 가장 높은 탑이에요 · ${cm}cm`); }
      bestCm = cm; saveAll();
    }
    if(stood && !held && tall === stones.length && stones.length < TUNE.maxStones) oneMore();
    else if(stood && !nudged && tall === stones.length-1 && stones.length < TUNE.maxStones){ nudged = true; toast('남은 돌 하나까지 올리면 새 돌이 떠올라요'); }
    const mine = bestCm ? ` · 내 기록 ${bestCm}cm` : '';
    $('count').textContent = (tall ? `쌓은 돌 ${tall}개 · 높이 ${cm}cm` : '돌을 집어 바위 가운데에 올려 보세요') + mine;
    return {tall, calm};
  }

  let lastT = performance.now(), acc = 0, frames = 0, fpsT = 0, physMs = 0, physN = 0, info = {tall:0,calm:false};
  function frame(t: number){
    const dt = Math.min(0.1, (t-lastT)/1000); lastT = t;
    keyStep(dt); hover();
    acc += dt; let n = 0;
    while(acc >= 1/60 && n < 3){ const a=performance.now(); physicsStep(); physMs += performance.now()-a; physN++; acc -= 1/60; n++; }
    if(n===3) acc = 0;
    for(const s of stones){
      const p = s.body.translation(), r = s.body.rotation();
      s.mesh.position.set(p.x,p.y,p.z); s.mesh.quaternion.set(r.x,r.y,r.z,r.w);
    }
    if(!reduce){                                    // 반딧불이 천천히 돌고, 물 위의 등이 살짝 흔들려요
      flies.rotation.y = t*0.00006; flies.position.y = Math.sin(t*0.0005)*0.15;
      for(const L of lanterns){ const w = Math.sin(t*0.0012+L.ph);
        if(L.born){ const a = Math.min(1, (t-L.born)/1400); L.g.scale.setScalar(L.k*(1-Math.pow(1-a,3))); if(a>=1) L.born = 0; } if(L.floats){ L.g.position.y = L.y + w*0.015; L.g.rotation.z = w*0.03; } L.halo.material.opacity = (0.46 + Math.sin(t*0.004+L.ph*3)*0.05)*sky.lamp; }
    }
    placeSpot();
    renderer.render(scene, camera);
    placeRing(); placeDirs(); netStep(dt);

    frames++; fpsT += dt;
    if(fpsT >= 0.5){
      info = measure(fpsT);
      $('meter').innerHTML = `${Math.round(frames/fpsT)} fps<br>물리 ${(physMs/Math.max(1,physN)).toFixed(2)} ms<br>가장 오래 ${bestStand.toFixed(0)}초`;
      frames=0; fpsT=0; physMs=0; physN=0;
    }
    raf = requestAnimationFrame(frame);
  }

  /* ---------- 시작 · 끝 ---------- */
  applySky(); const skyTimer = window.setInterval(applySky, 60000);
  const brandTimer = window.setTimeout(()=> $('brand').classList.add('gone'), 6000);
  const debug = location.search.includes('debug');
  $('meter').hidden = !debug;                       // 속도 숫자는 주소 끝에 ?debug를 붙였을 때만
  build(); label(); $('msg').hidden = true;
  if(debug) (window as unknown as {__sowontap: unknown}).__sowontap = {get others(){return others.children.map(g=>g.userData.pub)}, get shown(){return [...remotes.entries()].map(([id,r])=>[id, r.meshes.filter(m=>m.visible).length])}, showPub, get stones(){return stones}, get held(){return held}, get info(){return info}, get cam(){return [camTh,camPh]}, get remotes(){return remotes}, get towers(){return towers}, camera, TUNE};
  let raf = requestAnimationFrame(frame);
  return ()=>{
    cancelAnimationFrame(raf); ctl.abort(); clearInterval(skyTimer); clearInterval(statTimer); clearTimeout(brandTimer);
    link?.send({id:myId, bye:true}); link?.close(); [...remotes.keys()].forEach(dropRemote);
    void ac?.close(); world.free(); renderer.dispose();
  };
}

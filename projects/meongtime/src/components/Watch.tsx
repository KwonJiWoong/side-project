'use client';
// ===== 감상 화면: 켜지는 순간 세션 시작, 닫히면(언마운트) 기록 저장 =====
import { useEffect, useRef, useState } from 'react';
import { dict, duration } from '@/lib/i18n';
import { createScene } from '@/lib/scenes';
import { chime, ensureAudio, playSound, resumeSound, setVolume, stopSound, suspendSound } from '@/lib/audio';
import { addSeconds, getStats, load, save, type Settings } from '@/lib/storage';
import { SCENES, type Lang, type SceneName } from '@/lib/site';
import { FullIcon, MuteIcon, SceneIcon, SoundIcon } from './Icons';

type Props = {
  lang: Lang;
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  onExit: () => void;
};

type Session = {
  start: number;
  lastTick: number;
  watched: number;
  total: number;
  endAt: number;
  lastMinute: number;
  finished: boolean;
};

const pad = (n: number) => String(n).padStart(2, '0');
function mmss(sec: number): string {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? `${h}:${pad(m)}` : pad(m)) + ':' + pad(s);
}

type FsDoc = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };

export default function Watch({ lang, settings, update, onExit }: Props) {
  const t = dict[lang];
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const session = useRef<Session | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wakeLock = useRef<WakeLockSentinel | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [clock, setClock] = useState('00:00');
  const [timerMode, setTimerMode] = useState(settings.timer > 0);
  const [pct, setPct] = useState(0);
  const [idle, setIdle] = useState(false);
  const [toast, setToast] = useState(false);
  const [flash, setFlash] = useState(false);
  const [live, setLive] = useState('');
  const [done, setDone] = useState<{ label: string; title: string; text: string } | null>(null);
  const [fsSupported, setFsSupported] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const doneRef = useRef(false);
  doneRef.current = !!done;

  function say(text: string) {
    setLive('');
    setTimeout(() => setLive(text), 50);
  }

  // ----- 전체 화면 -----
  const fsDoc = () => document as FsDoc;
  const isFullscreen = () => !!(fsDoc().fullscreenElement || fsDoc().webkitFullscreenElement);
  function toggleFullscreen() {
    const d = fsDoc();
    if (!(d.fullscreenEnabled || d.webkitFullscreenEnabled)) return;
    if (isFullscreen()) (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.());
    else {
      const el = rootRef.current as FsEl;
      if (el.requestFullscreen) void el.requestFullscreen().catch(() => {});
      else el.webkitRequestFullscreen?.();
    }
  }

  // ----- 화면 꺼짐 방지 -----
  function requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then((l) => { wakeLock.current = l; }).catch(() => { wakeLock.current = null; });
  }

  // ----- 가만히 있으면 메뉴 숨김 -----
  function scheduleIdle() {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(hideUI, 3000);
  }
  function hideUI() {
    if (doneRef.current) return;
    const a = document.activeElement as HTMLElement | null;
    if (a && rootRef.current?.contains(a) && a !== rootRef.current && a.matches(':focus-visible')) {
      scheduleIdle();
      return;
    }
    setIdle(true);
  }
  function showUI() {
    setIdle(false);
    scheduleIdle();
  }

  // ----- 타이머 · 기록 -----
  function finish(s: Session) {
    s.finished = true;
    setClock('00:00');
    setPct(100);
    chime();
    setFlash(true);
    say(t.liveDone);
    addSeconds(s.watched);
    s.watched = 0;
    const dur = duration(t, s.total);
    setDone({
      label: `${t.theme[settingsRef.current.theme]} · ${dur}`,
      title: t.doneTitle(dur),
      text: t.doneWeek(duration(t, getStats().week)),
    });
    setIdle(false);
  }

  function tick() {
    const s = session.current;
    if (!s) return;
    const now = Date.now();
    if (!document.hidden) s.watched += Math.min(1.5, (now - s.lastTick) / 1000);
    s.lastTick = now;
    if (s.endAt) {
      if (s.finished) return;
      const left = (s.endAt - now) / 1000;
      setClock(mmss(left));
      setPct(Math.min(100, 100 - (left / s.total) * 100));
      const minute = Math.ceil(left / 60);
      if (minute !== s.lastMinute && left > 0) {
        s.lastMinute = minute;
        say(t.liveLeft(duration(t, minute * 60)));
      }
      if (left <= 0) finish(s);
    } else {
      setClock(mmss((now - s.start) / 1000));
    }
  }

  function continueWatching() {
    dialogRef.current?.close();
    setDone(null);
    setFlash(false);
    if (session.current) session.current.endAt = 0;
    setTimerMode(false);
    scheduleIdle();
  }

  // ----- 풍경 · 소리 바꾸기 -----
  function changeTheme(name: SceneName) {
    update({ theme: name });
    if (settingsRef.current.sound) playSound(name);
    say(t.liveTheme(t.theme[name]));
  }

  function toggleSound() {
    const on = !settingsRef.current.sound;
    update({ sound: on });
    if (on) {
      ensureAudio();
      setVolume(settingsRef.current.volume);
      playSound(settingsRef.current.theme);
    } else {
      stopSound();
    }
  }

  // 세션 시작 / 끝
  useEffect(() => {
    const now = Date.now();
    const min = settingsRef.current.timer || 0;
    session.current = { start: now, lastTick: now, watched: 0, total: min * 60, endAt: min ? now + min * 60000 : 0, lastMinute: 0, finished: false };
    document.body.classList.add('is-watching');
    rootRef.current?.focus();
    setFsSupported(!!(fsDoc().fullscreenEnabled || fsDoc().webkitFullscreenEnabled));
    if (settingsRef.current.sound) {
      setVolume(settingsRef.current.volume);
      playSound(settingsRef.current.theme);
    }
    requestWakeLock();
    scheduleIdle();

    // 처음 한 번만 안내
    let toastTimer: ReturnType<typeof setTimeout> | undefined;
    if (!load('meong:toast', false)) {
      setToast(true);
      save('meong:toast', true);
      toastTimer = setTimeout(() => setToast(false), 5000);
    }

    tick();
    const iv = setInterval(tick, 500);

    const onFs = () => setIsFs(isFullscreen());
    const onVisible = () => {
      if (document.hidden) {
        suspendSound();
      } else {
        if (settingsRef.current.sound) resumeSound();
        requestWakeLock();
        tick();
      }
    };
    const onHide = () => {
      if (session.current) {
        addSeconds(session.current.watched);
        session.current.watched = 0;
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pagehide', onHide);

    return () => {
      clearInterval(iv);
      clearTimeout(idleTimer.current);
      clearTimeout(toastTimer);
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pagehide', onHide);
      if (session.current) addSeconds(session.current.watched);
      session.current = null;
      stopSound();
      wakeLock.current?.release().catch(() => {});
      wakeLock.current = null;
      if (isFullscreen()) toggleFullscreen();
      document.body.classList.remove('is-watching');
    };
    // 마운트 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 풍경 그리기
  useEffect(() => {
    const scene = createScene(canvasRef.current!, settings.theme);
    scene.warm(3);
    scene.draw();
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      scene.update((now - last) / 1000);
      last = now;
      scene.draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onResize = () => {
      scene.resize();
      scene.warm(1);
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [settings.theme]);

  // 종료 대화 상자 열기
  useEffect(() => {
    const d = dialogRef.current;
    if (done && d && !d.open) d.showModal();
  }, [done]);

  // 단축키: ←/→ 풍경, Space 소리, F 전체 화면, Esc 그만하기
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    if (doneRef.current || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT') return;
    const i = SCENES.indexOf(settingsRef.current.theme);
    if (e.key === 'ArrowRight') { changeTheme(SCENES[(i + 1) % 3]); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { changeTheme(SCENES[(i + 2) % 3]); e.preventDefault(); }
    else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') { toggleSound(); e.preventDefault(); }
    else if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    else if (e.key === 'Escape' && !isFullscreen()) onExit();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  return (
    <section
      className={idle ? 'watch watch--idle' : 'watch'}
      ref={rootRef}
      aria-labelledby="watch-title"
      tabIndex={-1}
      onPointerMove={showUI}
      onPointerDown={showUI}
      onKeyDown={showUI}
      onTouchStart={showUI}
    >
      <canvas className="watch__canvas" ref={canvasRef} aria-hidden="true" />
      <div className={flash ? 'watch__flash watch__flash--on' : 'watch__flash'} aria-hidden="true" />
      <h2 className="watch__title" id="watch-title">
        {t.site} · {t.theme[settings.theme]}
      </h2>
      {toast && <p className="watch__toast">{t.toast}</p>}

      <nav className="watch-bar" aria-label={t.watchMenu}>
        <div className="watch-bar__time">
          <span className="watch-bar__clock">{clock}</span>
          <span className="watch-bar__clock-label">{timerMode ? t.left : t.elapsed}</span>
        </div>
        {timerMode && (
          <div className="watch-bar__progress" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
            <div className="watch-bar__progress-fill" style={{ width: `${pct}%` }} />
          </div>
        )}
        <span className="watch-bar__divider" aria-hidden="true" />
        <div className="watch-bar__themes" role="group" aria-label={t.watchThemes}>
          {SCENES.map((name) => (
            <button key={name} type="button" className="icon-btn" aria-pressed={settings.theme === name} aria-label={t.theme[name]} onClick={() => changeTheme(name)}>
              <SceneIcon name={name} />
            </button>
          ))}
        </div>
        <span className="watch-bar__divider" aria-hidden="true" />
        <div className="watch-bar__sound">
          <button type="button" className="icon-btn" aria-pressed={settings.sound} aria-label={settings.sound ? t.soundOn : t.soundOff} onClick={toggleSound}>
            {settings.sound ? <SoundIcon /> : <MuteIcon />}
          </button>
          <label className="visually-hidden" htmlFor="volume">{t.volume}</label>
          <input
            className="watch-bar__volume"
            id="volume"
            type="range"
            min={0}
            max={100}
            step={1}
            value={settings.volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              update({ volume: v });
              setVolume(v);
            }}
          />
        </div>
        <span className="watch-bar__divider" aria-hidden="true" />
        <div className="watch-bar__actions">
          {fsSupported && (
            <button type="button" className="icon-btn" aria-pressed={isFs} aria-label={t.fullscreen} onClick={toggleFullscreen}>
              <FullIcon />
            </button>
          )}
          <button type="button" className="btn" onClick={onExit}>{t.stop}</button>
        </div>
      </nav>

      <p className="visually-hidden" aria-live="polite">{live}</p>

      <dialog
        className="done"
        ref={dialogRef}
        aria-labelledby="done-title"
        onCancel={(e) => {
          e.preventDefault();
          continueWatching();
        }}
      >
        <p className="done__label">{done?.label}</p>
        <h2 className="done__title" id="done-title">{done?.title}</h2>
        <p className="done__text">{done?.text}</p>
        <div className="done__actions">
          <button type="button" className="btn btn--primary btn--block" autoFocus onClick={continueWatching}>{t.continue}</button>
          <button type="button" className="btn btn--block" onClick={onExit}>{t.stop}</button>
        </div>
      </dialog>
    </section>
  );
}

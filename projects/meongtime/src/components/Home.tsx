'use client';
// ===== 시작 화면 =====
import { useEffect, useRef, useState } from 'react';
import { dict, duration } from '@/lib/i18n';
import { ensureAudio, setVolume } from '@/lib/audio';
import { DEFAULT_SETTINGS, getStats, load, loadSettings, save, type Settings } from '@/lib/storage';
import { SCENES, pathFor, type Lang } from '@/lib/site';
import { SoundIcon } from './Icons';
import ThemeCard from './ThemeCard';
import Watch from './Watch';

// 타이머: 버튼으로 더하고 빼서 정함 (분 단위, 0 = 없음)
const TIMER_STEPS = [5, 30, 60];
const TIMER_MAX = 180;
const clampTimer = (m: number) => Math.min(TIMER_MAX, Math.max(0, m));

export default function Home({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState({ today: 0, week: 0 });
  const [watching, setWatching] = useState(false);
  const startRef = useRef<HTMLButtonElement>(null);
  const wasWatching = useRef(false);

  // 저장된 설정 불러오기 + 첫 방문 언어 안내 (검색 로봇은 제외)
  useEffect(() => {
    setSettings(loadSettings());
    const chosen = load<string | null>('meong:lang', null);
    const isBot = /bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent);
    if (lang === 'ko' && !chosen && !isBot && !/^ko/i.test(navigator.language || 'ko')) {
      window.location.replace(pathFor('en'));
    }
  }, [lang]);

  // 감상이 끝나면 기록 다시 읽고 시작 버튼으로 포커스
  useEffect(() => {
    if (watching) {
      wasWatching.current = true;
      return;
    }
    setStats(getStats());
    if (wasWatching.current) startRef.current?.focus();
  }, [watching]);

  function update(patch: Partial<Settings>) {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      save('meong:settings', next);
      return next;
    });
  }

  function toggleSound() {
    const on = !settings.sound;
    if (on) ensureAudio(); // 클릭 안에서 소리 잠금 풀기 (iOS)
    update({ sound: on });
  }

  function start() {
    if (settings.sound) ensureAudio();
    setVolume(settings.volume);
    setWatching(true);
  }

  return (
    <>
      <main id="main" className="container home">
        <section className="hero" aria-labelledby="hero-title">
          <p className="hero__stat">{t.stat(duration(t, stats.today), duration(t, stats.week))}</p>
          <h1 className="hero__title" id="hero-title">
            {t.h1[0]}
            <br />
            {t.h1[1]}
          </h1>
          <p className="hero__lead">{t.lead}</p>
        </section>

        <section className="themes" aria-labelledby="themes-title">
          <h2 className="section-title" id="themes-title">{t.themesTitle}</h2>
          <ul className="themes__list">
            {SCENES.map((name) => (
              <li key={name}>
                <ThemeCard
                  name={name}
                  label={t.theme[name]}
                  desc={t.themeDesc[name]}
                  selected={settings.theme === name}
                  onSelect={() => update({ theme: name })}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="settings" aria-label={t.settings}>
          <div className="settings__options">
            <fieldset className="timer-field">
              <legend className="timer-field__legend">{t.timer}</legend>
              <div className="timer-field__controls">
                <button
                  type="button"
                  className="timer-step"
                  aria-label={t.timerSub(t.minUnit(5))}
                  disabled={settings.timer <= 0}
                  onClick={() => update({ timer: clampTimer(settings.timer - 5) })}
                >
                  −{t.minUnit(5)}
                </button>
                <output className="timer-field__value" aria-live="polite">
                  {settings.timer ? duration(t, settings.timer * 60) : t.timerOff}
                </output>
                {TIMER_STEPS.map((m) => (
                  <button
                    type="button"
                    className="timer-step"
                    key={m}
                    aria-label={t.timerAdd(t.minUnit(m))}
                    disabled={settings.timer >= TIMER_MAX}
                    onClick={() => update({ timer: clampTimer(settings.timer + m) })}
                  >
                    +{t.minUnit(m)}
                  </button>
                ))}
                <button
                  type="button"
                  className="timer-step timer-step--reset"
                  aria-label={t.timerReset}
                  disabled={settings.timer === 0}
                  onClick={() => update({ timer: 0 })}
                >
                  {t.timerOff}
                </button>
              </div>
              <p className="timer-field__hint">{t.timerHint}</p>
            </fieldset>
            <button type="button" className="btn sound-toggle" aria-pressed={settings.sound} onClick={toggleSound}>
              <SoundIcon />
              <span>{settings.sound ? t.soundOnLabel : t.soundOffLabel}</span>
            </button>
          </div>
          <button type="button" className="btn btn--primary settings__start" ref={startRef} onClick={start}>
            {t.start}
          </button>
        </section>

        <section className="faq" aria-labelledby="faq-title">
          <h2 className="section-title" id="faq-title">{t.faqTitle}</h2>
          <div className="faq__list">
            {t.faq.map(([q, a]) => (
              <details className="faq__item" key={q}>
                <summary className="faq__q">{q}</summary>
                <p className="faq__a">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 광고 자리: 애드센스 승인 후 광고 코드를 넣고 hidden 제거 */}
        <aside className="ad" aria-label={t.ad} hidden />
      </main>

      {watching && <Watch lang={lang} settings={settings} update={update} onExit={() => setWatching(false)} />}
    </>
  );
}

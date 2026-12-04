'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import AdSlot from '@/components/AdSlot';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icon';
import { PLACE_FILTERS, type PlaceFilter, type Time } from '@/lib/activities';
import { formatClock, toDateKey } from '@/lib/date';
import {
  CHANGE_LIMIT, drawActivity, getPick, loadPlace, loadRecent, loadStamps, loadTimer, loadToday,
  type Recent, type Stamps, type Timer, type Today
} from '@/lib/menu';
import { shareBoard } from '@/lib/shareImage';
import { KEY, isStorageOk, store, writeJSON } from '@/lib/storage';
import { PATHS } from '@/lib/site';
import { notifyScreenChange, track } from '@/lib/track';
import InstallPrompt, { type InstallEvent } from './InstallPrompt';
import PlacePicker from './PlacePicker';
import StampBoard from './StampBoard';
import Ticket from './Ticket';
import TimerPanel from './TimerPanel';
import TimeTabs from './TimeTabs';
import WelcomeDialog from './WelcomeDialog';

const INSTALL_AGAIN_DAYS = 7;
const PAGE_TITLE = '도파민 메뉴판 - 숏폼 대신 고르는 도파민 디톡스 딴짓 추천';

/* 메인 화면: 시간 · 장소 고르기 → 뽑기 → 타이머 → 도장판.
 * 빌드된 HTML은 기본 화면(5분 · 아직 안 뽑음)이고, 브라우저에서 저장값을 읽은 뒤 이어서 보여 줌 */
export default function MenuApp({ info }: { info: React.ReactNode }) {
  /* 상태 */
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInstant, setIsInstant] = useState(true);
  const [storageOk, setStorageOk] = useState(true);
  const [time, setTime] = useState<Time>(5);
  const [place, setPlace] = useState<PlaceFilter>('all');
  const [today, setToday] = useState<Today | null>(null);
  const [recent, setRecent] = useState<Recent | null>(null);
  const [timer, setTimer] = useState<Timer | null>(null);
  const [stamps, setStamps] = useState<Stamps | null>(null);
  const [newStampDate, setNewStampDate] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [spinKey, setSpinKey] = useState(0);
  const [notice, setNotice] = useState('');
  const [isIntroOpen, setIsIntroOpen] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  /* 포커스 옮길 곳 (그린 다음에 옮김) */
  const orderTitleRef = useRef<HTMLHeadingElement>(null);
  const ticketTitleRef = useRef<HTMLHeadingElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const timerTitleRef = useRef<HTMLHeadingElement>(null);
  const boardTitleRef = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef<(() => HTMLElement | null) | null>(null);
  const introOpener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const get = focusNext.current;
    if (!get) return;
    focusNext.current = null;
    get()?.focus();
  });

  /* 화면 읽기 프로그램 알림 */
  const say = useCallback((message: string) => {
    setNotice('');
    requestAnimationFrame(() => setNotice(message));
  }, []);

  /* 처음: 저장값 불러오기 */
  useLayoutEffect(() => {
    setStorageOk(isStorageOk());
    const savedTimer = loadTimer();
    setPlace(loadPlace());
    setToday(loadToday());
    setRecent(loadRecent());
    setStamps(loadStamps());
    setTimer(savedTimer);
    if (savedTimer) setTime(savedTimer.time);
    setIsLoaded(true);
    if (store.get(KEY.intro) !== 'seen') setIsIntroOpen(true);
    // 저장된 카드는 뒤집기 연출 없이 보여 주고, 그다음부터 연출
    requestAnimationFrame(() => requestAnimationFrame(() => setIsInstant(false)));
  }, []);

  /* 화면으로 돌아왔을 때 날짜 · 타이머 다시 확인 */
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      setToday((t) => (t && t.date === toDateKey(new Date()) ? t : loadToday()));
      setStamps(loadStamps());
      setNow(Date.now());
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  /* 타이머 1초마다 */
  const isRunning = Boolean(timer && !timer.isDone);
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (!timer || timer.isDone || timer.startAt + timer.duration > now) return;
    const done = { ...timer, isDone: true };
    writeJSON(KEY.timer, done);
    setTimer(done);
    say('시간이 다 됐어요. 다 했어요, 도장 찍기 버튼을 눌러 주세요.');
  }, [timer, now, say]);

  /* 탭 제목에 남은 시간 */
  useEffect(() => {
    if (!timer) { document.title = PAGE_TITLE; return; }
    document.title = timer.isDone ? `다 했어요! · ${PAGE_TITLE}` : `${formatClock(timer.startAt + timer.duration - now)} 남음 · ${PAGE_TITLE}`;
  }, [timer, now]);

  /* 타이머 · 첫 방문 소개 중에는 광고를 띄우지 않음 (public/js/ads.js가 이 표시를 봄) */
  useEffect(() => {
    const root = document.documentElement;
    if (timer) root.dataset.timer = 'on'; else delete root.dataset.timer;
    if (isIntroOpen) root.dataset.intro = 'open'; else delete root.dataset.intro;
    notifyScreenChange();
  }, [Boolean(timer), isIntroOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  /* 홈 화면에 추가 (안드로이드 Chrome 설치 창) */
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setInstallEvent(e as InstallEvent); };
    const onInstalled = () => { store.set(KEY.install, 'done'); setShowInstall(false); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  function shouldOfferInstall() {
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isInstalled || !window.matchMedia('(pointer: coarse)').matches) return false;
    const saved = store.get(KEY.install);
    if (saved === 'done') return false;
    const laterAt = Number(saved);
    return !laterAt || Date.now() - laterAt > INSTALL_AGAIN_DAYS * 86400000;
  }

  /* 동작 */
  const pick = getPick(today, time);
  const changesLeft = today?.changesLeft ?? CHANGE_LIMIT;

  function freshToday() {
    const key = toDateKey(new Date());
    return today && today.date === key ? today : loadToday();
  }

  function onDraw() {
    if (!recent) return;
    const result = drawActivity(time, place, freshToday(), recent);
    setToday(result.today);
    setRecent(result.recent);
    track('draw_menu', { menu_time: time, place, category: result.pick.category });
    focusNext.current = () => ticketTitleRef.current;
    say(`오늘의 추천은 ${result.pick.title}이에요. ${result.pick.desc}`);
  }

  function onChange() {
    const base = freshToday();
    if (!recent || base.changesLeft <= 0) { setToday(base); return; }
    const result = drawActivity(time, place, { ...base, changesLeft: base.changesLeft - 1 }, recent);
    setToday(result.today);
    setRecent(result.recent);
    setSpinKey((k) => k + 1);
    const left = result.today.changesLeft;
    track('change_menu', { menu_time: time, changes_left: left });
    focusNext.current = () => (left > 0 ? changeRef.current : ticketTitleRef.current);
    say(`다른 메뉴로 바꿨어요. ${result.pick.title}. 오늘 남은 변경은 ${left}번이에요.`);
  }

  function onStart() {
    if (!pick) return;
    const next: Timer = {
      id: pick.id, title: pick.title, desc: pick.desc, category: pick.category, time: pick.time,
      startAt: Date.now(), duration: pick.time * 60 * 1000, isDone: false
    };
    writeJSON(KEY.timer, next);
    setTimer(next);
    setNow(Date.now());
    track('start_activity', { menu_time: pick.time, category: pick.category });
    focusNext.current = () => timerTitleRef.current;
    say(`${pick.time}분 타이머를 시작했어요. 화면을 꺼도 시간은 계속 흘러가요.`);
  }

  function onStamp() {
    if (!timer) return;
    const base = freshToday();
    const week = loadStamps();
    const todayKey = toDateKey(new Date());
    const nextStamps: Stamps = { ...week, items: [...week.items, { date: todayKey, id: timer.id, title: timer.title, time: timer.time, category: timer.category }] };
    writeJSON(KEY.stamps, nextStamps);
    track('stamp', { menu_time: timer.time, category: timer.category, week_total: nextStamps.items.length, timer_finished: timer.isDone || timer.startAt + timer.duration <= Date.now() });

    let nextToday = base;
    if (base.picks[timer.time] === timer.id) {
      const picks = { ...base.picks };
      delete picks[timer.time];
      nextToday = { ...base, picks };
      writeJSON(KEY.today, nextToday);
    }
    store.remove(KEY.timer);
    setToday(nextToday);
    setStamps(nextStamps);
    setNewStampDate(todayKey);
    setTime(timer.time);
    setTimer(null);

    const hasInstall = shouldOfferInstall();
    setShowInstall(hasInstall);
    focusNext.current = () => boardTitleRef.current;
    say(`오늘 칸에 도장을 찍었어요. 이번 주 도장은 모두 ${nextStamps.items.length}개예요.${hasInstall ? ' 도장판 아래에 홈 화면에 추가하는 안내가 있어요.' : ''}`);
  }

  function onQuit() {
    if (timer) track('quit_activity', { menu_time: timer.time });
    store.remove(KEY.timer);
    setTimer(null);
    focusNext.current = () => startRef.current ?? orderTitleRef.current;
    say('타이머를 멈추고 메뉴로 돌아왔어요.');
  }

  function onPlace(next: PlaceFilter) {
    setPlace(next);
    store.set(KEY.place, next);
    const isMismatch = pick && next !== 'all' && pick.place !== next;
    say(`${PLACE_FILTERS[next]} 할 수 있는 딴짓으로 뽑을게요.${isMismatch ? ' 지금 카드는 그대로라, 바꾸려면 다른 거를 눌러 주세요.' : ''}`);
  }

  async function onShare() {
    if (!stamps) return;
    setIsSharing(true);
    try {
      const result = await shareBoard(stamps.items);
      if (result !== 'cancel') track('share_board', { method: result });
      if (result === 'share') say('도장판 이미지를 공유했어요.');
      if (result === 'download') say('도장판 이미지를 저장했어요. 사진이나 다운로드 폴더에서 볼 수 있어요.');
    } catch {
      say('이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    } finally {
      setIsSharing(false);
    }
  }

  function openIntro() {
    introOpener.current = document.activeElement as HTMLElement | null;
    setIsIntroOpen(true);
  }

  function onIntroClose() {
    store.set(KEY.intro, 'seen');
    setIsIntroOpen(false);
    const opener = introOpener.current;
    introOpener.current = null;
    focusNext.current = () => (opener && opener !== document.body ? opener : (timer ? timerTitleRef.current : orderTitleRef.current));
  }

  /* 그리기 */
  return (
    <>
      <main id="main" tabIndex={-1}>
        <div className="container">
          {!storageOk && (
            <p className="note note--warn"><Icon name="info" /> <span>이 브라우저에서는 기록이 저장되지 않아요. 뽑기와 타이머는 그대로 쓸 수 있어요.</span></p>
          )}
          <noscript><p className="note note--warn">뽑기를 하려면 브라우저에서 자바스크립트를 켜 주세요.</p></noscript>

          {/* 소개 */}
          <section className="intro" aria-labelledby="introTitle">
            <h2 className="intro__title" id="introTitle">숏폼 열기 전에,<br />딱 1번만 뽑아 보세요</h2>
            <p className="intro__desc">휴대폰 없이 할 짧은 딴짓 하나를 골라 드려요.</p>
            <a className="intro__link" href={PATHS.list}>어떤 딴짓이 있는지 전체 보기</a>
          </section>

          {/* 메뉴판 */}
          <section className="order" id="order" aria-labelledby="orderTitle" hidden={Boolean(timer)}>
            <h2 className="section-title" id="orderTitle" tabIndex={-1} ref={orderTitleRef}>얼마나 쉴까요?</h2>
            <TimeTabs time={time} onSelect={setTime} />
            <PlacePicker value={place} onChange={onPlace} />

            <div className="order__panel" id="orderPanel" role="tabpanel" aria-labelledby={`tab${time}`} tabIndex={0}>
              <Ticket pick={pick} spinKey={spinKey} isInstant={isInstant} titleRef={ticketTitleRef} />
              <div className="order__actions">
                {!pick && (
                  <button type="button" className="btn btn--primary btn--block" onClick={onDraw} disabled={!isLoaded}>
                    <Icon name="draw" /> 오늘의 추천 뽑기
                  </button>
                )}
                {pick && (
                  <button type="button" className="btn btn--primary btn--block" ref={startRef} onClick={onStart}>
                    <Icon name="check" /> 이걸로 할게요
                  </button>
                )}
                {pick && changesLeft > 0 && (
                  <button type="button" className="btn btn--block order__change" ref={changeRef} onClick={onChange}>
                    <Icon name="change" /> 다른 거 <span className="order__left">(오늘 남은 변경 <strong>{changesLeft}</strong>회)</span>
                  </button>
                )}
                {pick && changesLeft === 0 && (
                  <p className="note"><Icon name="info" /> <span>오늘 바꾸기 {CHANGE_LIMIT}번을 다 썼어요. 오늘은 이 메뉴로 해볼까요?</span></p>
                )}
              </div>
            </div>
          </section>

          {/* 타이머 */}
          {timer && <TimerPanel timer={timer} now={now} titleRef={timerTitleRef} onStamp={onStamp} onQuit={onQuit} />}

          {/* 주간 도장판 */}
          <StampBoard stamps={stamps} newStampDate={newStampDate} isSharing={isSharing} titleRef={boardTitleRef} onShare={onShare}>
            {showInstall && (
              <InstallPrompt
                say={say}
                promptEvent={installEvent}
                onPromptUsed={() => setInstallEvent(null)}
                onClose={(value) => {
                  store.set(KEY.install, value === 'done' ? 'done' : String(Date.now()));
                  setShowInstall(false);
                  if (value === 'later') focusNext.current = () => boardTitleRef.current;
                }}
              />
            )}
          </StampBoard>

          {info}

          <AdSlot name="bottom" />
          <p className="sr-only" role="status">{notice}</p>
        </div>
      </main>

      <Footer current={PATHS.home}>
        <button type="button" className="footer__link" onClick={openIntro}>처음 소개 다시 보기</button>
      </Footer>

      <WelcomeDialog open={isIntroOpen} onClose={onIntroClose} />
    </>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Tabs from './components/Tabs.jsx';
import TypePicker from './components/TypePicker.jsx';
import TodayPanel from './components/TodayPanel.jsx';
import CalendarPanel from './components/CalendarPanel.jsx';
import ImportPanel from './components/ImportPanel.jsx';
import { track } from './lib/analytics.js';
import { hasTransfer, readTransfer, clearTransferHash, mergeDays } from './lib/transfer.js';
import HandoffCard from './components/HandoffCard.jsx';
import { needsHomeTip } from './components/HomeTip.jsx';
import AdSlot from './components/AdSlot.jsx';
import Icon from './components/Icon.jsx';
import TestBar from './components/TestBar.jsx';
import WeekRail from './components/WeekRail.jsx';
import MobileMenu from './components/MobileMenu.jsx';
import LastMemo from './components/LastMemo.jsx';
import useMedia, { DESK_QUERY } from './lib/useMedia.js';
import { ENTRY } from './lib/entry.js';
import Intro from './components/Intro.jsx';
import { loadData, saveData, storageAvailable } from './lib/storage.js';
import { applyVisit } from './lib/visit.js';
import { THEME } from './config.js';
import { pickEvent, pickSpecial, isSpecialDay, isSpecialId, arrivedLetter } from './lib/pick.js';
import LetterArrived from './components/LetterArrived.jsx';
import WeeklyLetter from './components/WeeklyLetter.jsx';
import useBox from './lib/useBox.js';
import BoxSwitch from './components/BoxSwitch.jsx';
import StickerGot from './components/StickerGot.jsx';
import { earnedStickers, withStk } from './lib/stickers.js';
import { SHARED_EVENT } from './lib/siteShare.js';
import { weeklyLetter } from './lib/weekly.js';
import { addDays, toKey } from './lib/date.js';

const canStore = storageAvailable();
const TEST_KEY = 'daily-event-test-offset';
const isTest = () => location.hash === '#test' || new URLSearchParams(location.search).has('test');
const readOffset = () => {
  try { return Number(localStorage.getItem(TEST_KEY)) || 0; } catch { return 0; }
};

export default function App() {
  const [data, setData] = useState(loadData);
  const [events, setEvents] = useState([]);
  const [special, setSpecial] = useState([]);
  const [status, setStatus] = useState('loading'); /* loading | ready | error */
  /* 테스트 모드: 가상 날짜(실제 + offset일) */
  const [testMode, setTestMode] = useState(isTest);
  const [offset, setOffset] = useState(() => (isTest() ? readOffset() : 0));
  const offsetRef = useRef(offset);
  const realToday = () => addDays(toKey(new Date()), offsetRef.current);
  const [today, setToday] = useState(realToday);
  /* 글 페이지 메뉴에서 ./?tab=calendar 로 들어오면 달력부터 (lib/entry.js) */
  const [tab, setTab] = useState(ENTRY.tab);
  const [picking, setPicking] = useState(!data.type);
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState('');
  /* 기록 옮기기 링크(#import=)로 열었을 때 */
  const [importing, setImporting] = useState(hasTransfer);
  const [incoming, setIncoming] = useState(null);
  const [importFailed, setImportFailed] = useState(false);
  const [importDone, setImportDone] = useState('');
  const headingRef = useRef(null);
  const moved = useRef(false);
  const desk = useMedia(DESK_QUERY);
  /* 사서함: 기록을 잠가서 보관 · 다른 기기와 이어 쓰기 */
  const sync = useBox(data, setData);
  /* 다른 사서함으로 바꿨으면 유형 고르기를 건너뛰고 달력으로 */
  useEffect(() => {
    if (!sync.appliedAt) return;
    setPicking(false);
    setTab('calendar');
  }, [sync.appliedAt]);

  /* 초대장 목록 불러오기 */
  const loadEvents = useCallback(() => {
    setStatus('loading');
    fetch('./data/events.json')
      .then((res) => {
        if (!res.ok) throw new Error(res.status);
        return res.json();
      })
      .then((json) => {
        setEvents(json.events);
        setSpecial(json.special || []);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(loadEvents, [loadEvents]);

  useEffect(() => {
    if (!importing) return;
    readTransfer().then(setIncoming).catch(() => setImportFailed(true));
  }, [importing]);

  /* 이미 열린 탭에 링크를 붙여 넣은 경우 (# 뒤만 바뀜) */
  useEffect(() => {
    const on = () => { if (hasTransfer()) setImporting(true); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  /* 기록 저장 */
  useEffect(() => {
    if (canStore) saveData(data);
    applyVisit(data);
  }, [data]);

  /* 자정이 지나거나 다시 화면으로 돌아오면 날짜 다시 확인 */
  useEffect(() => {
    const check = () => setToday(realToday());
    const timer = setInterval(check, 60000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, []);

  /* 테스트 모드 켜고 끄기 (#test) */
  useEffect(() => {
    const on = () => {
      const t = isTest();
      setTestMode(t);
      offsetRef.current = t ? readOffset() : 0;
      setOffset(offsetRef.current);
      setToday(realToday());
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const changeOffset = (n) => {
    offsetRef.current = n;
    try { localStorage.setItem(TEST_KEY, String(n)); } catch { /* 저장 못 해도 이번 화면에서는 동작 */ }
    setOffset(n);
    setToday(realToday());
    setTab('today');
  };

  /* 화면 테마: html[data-theme] */
  const theme = THEME.switchable && ['pastel', 'airmail'].includes(data.theme) ? data.theme : THEME.default;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'pastel' ? '#f6e7e1' : '#24407a';
  }, [theme]);
  const chooseTheme = THEME.switchable ? (id) => setData((prev) => ({ ...prev, theme: id })) : null;

  /* 유형 색: html[data-type] (고르는 중에는 미리보기 색) */
  const shownType = picking ? preview ?? data.type : data.type;
  useEffect(() => {
    const root = document.documentElement;
    if (shownType) root.dataset.type = shownType;
    else delete root.dataset.type;
  }, [shownType]);

  /* 주소 끝 ?intro: 소개 편지 다시 보기 (기록은 그대로) */
  const [replayIntro, setReplayIntro] = useState(ENTRY.intro);
  const showIntro = replayIntro || (!data.type && !data.introSeen);

  /* 화면이 바뀌면 그 화면 제목으로 포커스 */
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus();
  }, [tab, picking, showIntro]);

  const go = (next) => {
    moved.current = true;
    next();
  };

  /* 첫 방문: 소개 편지 → 유형 고르기 */
  const startFromIntro = () => {
    track('intro_finish', { replay: replayIntro ? 'yes' : 'no' });
    if (replayIntro) setReplayIntro(false);
    setData((prev) => ({ ...prev, introSeen: true }));
    go(() => {
      if (!data.type) setPicking(true);
      else setTab('today');
    });
  };

  const record = data.days[today];
  const updateToday = (patch) => {
    setData((prev) => ({
      ...prev,
      days: { ...prev.days, [today]: { ...prev.days[today], ...patch } }
    }));
  };

  /* 유형 고르기 */
  const chooseType = (type) => {
    setData((prev) => {
      const rec = prev.days[today];
      const days = { ...prev.days };
      /* 소인을 안 찍은 오늘 초대장은 새 유형으로 다시 받음 */
      if (rec && !rec.done && rec.type !== type) delete days[today];
      return { ...prev, type, days };
    });
    track('choose_type', { user_type: type });
    setPreview(null);
    go(() => {
      setPicking(false);
      setTab('today');
    });
  };

  /* 봉투 열기: 이때 오늘의 초대장이 정해짐 */
  const openInvite = () => {
    const sp = specialToday ? pickSpecial(special, today, data.days) : null;
    const ev = sp || pickEvent(events, data.type, today, data.days);
    if (!ev) return;
    updateToday({ type: data.type, eventId: ev.id, opened: true });
    track('open_invite', { user_type: data.type, category: ev.category, event_id: ev.id, special: sp ? 'yes' : 'no' });
    setNotice(sp ? `오늘은 특별한 반짝 우표 초대장이 왔어요. ${ev.title}` : `오늘의 초대장을 열었어요. ${ev.title}`);
  };

  const swapInvite = () => {
    if (!record || record.swapped) return;
    /* 반짝 초대장 날은 다른 반짝 초대장으로 바꿈 */
    const ev = isSpecialId(record.eventId)
      ? pickSpecial(special, today, data.days, [record.eventId])
      : pickEvent(events, data.type, today, data.days, [record.eventId]);
    if (!ev) return;
    updateToday({ firstId: record.eventId, eventId: ev.id, swapped: true });
    track('swap_invite', { user_type: data.type, category: ev.category, event_id: ev.id });
    setNotice(`다른 초대장으로 바꿨어요. ${ev.title}`);
  };

  const acceptInvite = () => {
    updateToday({ accepted: true });
    track('accept_invite', { user_type: data.type, event_id: record?.eventId });
    setNotice('도전을 시작했어요. 해내면 소인을 찍어 주세요.');
  };

  const toggleStamp = () => {
    const done = !record?.done;
    updateToday({ done });
    track(done ? 'stamp_done' : 'stamp_cancel', { user_type: data.type, event_id: record?.eventId });
    setNotice(done ? '오늘의 소인을 찍었어요.' : '소인을 취소했어요.');
  };

  /* memoAt: 다른 기기와 합칠 때 더 나중에 고친 한 줄 기록(지운 것 포함)을 남기려고 */
  const changeMemo = (memo) => updateToday({ memo, memoAt: Date.now() });

  const closeHandoff = () => setData((prev) => ({ ...prev, handoffClosed: true }));
  const [iosTip] = useState(needsHomeTip);

  const number = Object.values(data.days).filter((r) => r.opened).length || 1;
  /* 기록에서 찾을 때는 반짝 초대장까지 함께 */
  const allEvents = special.length ? [...events, ...special] : events;
  const todayEvent = record?.eventId ? allEvents.find((ev) => ev.id === record.eventId) : null;
  const specialToday = isSpecialDay(today, data.type, data.days) && special.length > 0;

  /* 30일 전 '미래의 나에게 편지'가 도착했으면 오늘 화면 위에 */
  const letterKey = arrivedLetter(data.days, today);
  /* ---------- 스티커 수첩 ---------- */
  const earned = earnedStickers(data, today, sync.on);
  const earnedKey = Object.keys(earned).sort().join(',');
  /* 이번에 새로 받은 스티커 (받은 표시는 바로 남기고, 카드는 이번 방문 동안 보여 줌) */
  const [freshStickers, setFreshStickers] = useState([]);
  const [bookRequest, setBookRequest] = useState(0);
  useEffect(() => {
    if (!data.type) return;
    const seen = data.stkSeen || [];
    const fresh = Object.keys(earned).filter((id) => !seen.includes(id));
    if (!fresh.length) return;
    fresh.forEach((id) => track('sticker_earn', { sticker_id: id, batch: fresh.length > 1 ? 'yes' : 'no' }));
    setFreshStickers((prev) => [...prev, ...fresh.filter((id) => !prev.includes(id))]);
    setData((prev) => {
      let next = { ...prev, stkSeen: [...(prev.stkSeen || []), ...fresh] };
      if (earned.welcome && !prev.stk?.welcome) next = withStk(next, 'welcome', earned.welcome);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [earnedKey, data.type]);
  /* 알려 주기 · 자랑하기에 성공하면 '소소한 행복 배달 중' */
  const markShared = useCallback(() => setData((prev) => withStk(prev, 'share', toKey(new Date()))), []);
  useEffect(() => {
    window.addEventListener(SHARED_EVENT, markShared);
    return () => window.removeEventListener(SHARED_EVENT, markShared);
  }, [markShared]);
  const openBook = () => {
    setFreshStickers([]);
    setTab('calendar');
    setBookRequest((n) => n + 1);
  };
  const stickerCard = freshStickers.length > 0 ? (
    <StickerGot ids={freshStickers} earned={earned} onOpenBook={openBook} onClose={() => setFreshStickers([])} onShared={markShared} />
  ) : null;

  /* 열쇠 저장하러 가기: 달력 탭의 사서함 카드에서 열쇠 보기를 펼침 */
  const goKey = () => {
    setTab('calendar');
    sync.requestKey();
  };
  /* 소인 찍은 뒤 열쇠 저장 권유 (한 번, 아직 저장 안 했을 때만) */
  const introVisible = sync.on && !data.boxIntroSeen && Object.keys(data.days).length > 0;
  const keyNudge = sync.on && !introVisible && !data.boxKeySaved && !data.boxNudgeStamp && record?.done
    ? { onSave: () => { setData((prev) => ({ ...prev, boxNudgeStamp: true })); goKey(); }, onLater: () => setData((prev) => ({ ...prev, boxNudgeStamp: true })) }
    : null;

  /* 새 주에 처음 열면 지난주 소인을 모은 주간 편지 */
  const weekly = data.type ? weeklyLetter(data.days, today, data.weeklySeen) : null;
  const closeWeekly = () => {
    track('weekly_letter_close', { stamp_count: weekly.count });
    setData((prev) => ({ ...prev, weeklySeen: weekly.start }));
  };
  const readLetter = () => {
    track('letter_read');
    setData((prev) => ({
      ...prev,
      days: { ...prev.days, [letterKey]: { ...prev.days[letterKey], letterRead: true } }
    }));
  };

  /* 첫 방문: 화면 전체를 덮는 소개 편지 */
  /* 기록 가져오기 */
  const finishImport = (mode) => {
    clearTransferHash();
    if (mode && incoming) {
      const count = Object.keys(incoming.days).length;
      const overwrite = mode === 'overwrite';
      track('transfer_import', { mode, days: count });
      setData((prev) => ({
        ...prev,
        type: overwrite ? (incoming.type || prev.type) : (prev.type || incoming.type),
        introSeen: true,
        days: overwrite ? { ...incoming.days } : mergeDays(prev.days, incoming.days)
      }));
      if (data.type || incoming.type) setPicking(false);
      setTab('calendar');
      setImportDone(overwrite ? `기록 ${count}일치로 덮어썼어요.` : `기록 ${count}일치를 합쳐서 가져왔어요.`);
    }
    setImporting(false);
    setIncoming(null);
    setImportFailed(false);
  };

  if (importing) {
    return (
      <>
        <Header type={data.type} picking onChangeType={() => {}} />
        <main id="main" className="main" tabIndex={-1}>
          <div className="container">
            <ImportPanel
              incoming={incoming}
              failed={importFailed}
              myType={data.type}
              myDays={data.days}
              onConfirm={(mode) => finishImport(mode)}
              onCancel={() => finishImport(null)}
            />
          </div>
        </main>
      </>
    );
  }

  if (showIntro) return <Intro headingRef={headingRef} onStart={startFromIntro} theme={theme} onTheme={chooseTheme} finishLabel={data.type ? '초대장 보러 가기' : '내 하루 고르기'} />;

  const showTabs = !picking && data.type;
  const changeTab = (next) => {
    if (next === 'calendar' && tab !== 'calendar') track('view_calendar');
    go(() => setTab(next));
  };
  /* PC 오늘 화면: 왼쪽(이번 주) · 가운데(편지) · 오른쪽(휴대폰 · 지난 한 줄) */
  const deskToday = desk && !picking && tab === 'today';
  const showHandoff = !picking && !showIntro && !data.handoffClosed;
  const containerClass = `container${deskToday ? ' container--desk' : desk && !picking ? ' container--mid' : ''}`;

  const todayPanel = (
    <>
    {letterKey && <LetterArrived dateKey={letterKey} memo={data.days[letterKey].memo} onClose={readLetter} />}
    {sync.pending?.method === 'qr' && (
      <BoxSwitch
        pending={sync.pending}
        localDays={data.days}
        onConfirm={sync.confirmOther}
        onCancel={sync.cancelOther}
        headingLevel={2}
      />
    )}
    {sync.qrNotice && (
      <section className="box-intro" aria-labelledby="qrNoticeTitle">
        <h2 className="box-intro__title" id="qrNoticeTitle">사서함을 바꾸지 않았어요</h2>
        <p className="box-intro__text">{sync.qrNotice}</p>
        <button type="button" className="btn btn--block" onClick={sync.closeQrNotice}>확인했어요</button>
      </section>
    )}
    {!record?.done && stickerCard}
    {weekly && <WeeklyLetter letter={weekly} onClose={closeWeekly} onKey={sync.on && !data.boxKeySaved ? goKey : null} />}
    {sync.on && !sync.pending && !data.boxIntroSeen && Object.keys(data.days).length > 0 && (
      <section className="box-intro" aria-labelledby="boxIntroTitle">
        <h2 className="box-intro__title" id="boxIntroTitle">이제 기록이 사서함에 보관돼요</h2>
        <p className="box-intro__text">기록은 열쇠로 잠겨서 보관돼서 소소 우체국도 읽을 수 없어요. <strong>열쇠를 저장해 두면</strong> 폰을 바꿔도 이어서 쓸 수 있어요.</p>
        <button type="button" className="btn btn--primary btn--block" onClick={() => { setData((prev) => ({ ...prev, boxIntroSeen: true })); goKey(); }}>
          <Icon name="i-link" />
          열쇠 저장하러 가기
        </button>
        <button type="button" className="btn btn--block" onClick={() => setData((prev) => ({ ...prev, boxIntroSeen: true }))}>나중에 할게요</button>
      </section>
    )}
    <TodayPanel
      headingRef={headingRef}
      today={today}
      type={data.type}
      status={status}
      record={record}
      event={todayEvent}
      number={number}
      onRetry={loadEvents}
      onOpen={openInvite}
      onSwap={swapInvite}
      onAccept={acceptInvite}
      onStamp={toggleStamp}
      onMemo={changeMemo}
      onCalendar={() => changeTab('calendar')}
      showHomeTip={!data.homeTipClosed && iosTip}
      onCloseHomeTip={() => setData((prev) => ({ ...prev, homeTipClosed: true }))}
      special={specialToday}
      keyNudge={stickerCard ? null : keyNudge}
      stickerCard={record?.done ? stickerCard : null}
    />
    </>
  );

  return (
    <>
      <Header
        type={data.type}
        picking={picking}
        onChangeType={() => go(() => setPicking(true))}
        menu={showTabs && !desk ? <MobileMenu current={tab} onTab={changeTab} /> : null}
      >
        {showTabs && desk && <Tabs desk tab={tab} onChange={changeTab} />}
      </Header>
      {showTabs && !desk && <Tabs tab={tab} onChange={changeTab} />}

      <main id="main" className="main" tabIndex={-1}>
        <div className={containerClass}>
          {importDone && (
            <p className="notice notice--done" role="status">
              <Icon name="i-check" />
              <span>{importDone}</span>
              <button type="button" className="btn btn--icon notice__close" onClick={() => setImportDone('')} aria-label="알림 닫기">
                <Icon name="i-close" />
              </button>
            </p>
          )}
          {!canStore && (
            <p className="notice notice--warn" role="status">
              <Icon name="i-info" />
              <span>이 브라우저에서는 기록이 저장되지 않아요. 초대장은 그대로 볼 수 있어요.</span>
            </p>
          )}

          {testMode && (
            <TestBar
              today={today}
              offset={offset}
              onNextDay={() => changeOffset(offset + 1)}
              onRealDay={() => changeOffset(0)}
              onResetToday={() => {
                setData((prev) => {
                  const days = { ...prev.days };
                  delete days[today];
                  return { ...prev, days };
                });
                setTab('today');
                setNotice('오늘 기록을 지웠어요. 봉투부터 다시 시작해요.');
              }}
              onResetAll={() => {
                setData((prev) => ({ v: 1, type: null, days: {}, handoffClosed: false, introSeen: false, homeTipClosed: false, theme: prev.theme }));
                changeOffset(0);
                setPicking(true);
                setNotice('모든 기록을 지웠어요.');
              }}
            />
          )}

          {showHandoff && !deskToday && <HandoffCard onClose={closeHandoff} />}

          {picking && sync.cleared && (
            <section className="box-intro" aria-labelledby="clearedTitle">
              <h2 className="box-intro__title" id="clearedTitle">기록을 모두 지웠어요</h2>
              <p className="box-intro__text">
                {sync.clearedElsewhere
                  ? '같은 사서함을 쓰는 다른 기기에서 [기록 모두 지우기]를 해서, 이 기기의 기록과 스티커도 함께 지웠어요.'
                  : '고른 하루, 소인, 한 줄 기록, 스티커를 모두 지웠어요.'}
                {' '}내 하루를 다시 고르면 새 사서함으로 시작해요.
              </p>
            </section>
          )}

          {picking ? (
            <TypePicker
              restart={Boolean(sync.cleared)}
              headingRef={headingRef}
              current={data.type}
              theme={theme}
              onTheme={chooseTheme}
              onPreview={setPreview}
              onChoose={chooseType}
              onCancel={() => {
                setPreview(null);
                go(() => setPicking(false));
              }}
            />
          ) : deskToday ? (
            <div className="desk">
              <WeekRail today={today} number={number} days={data.days} onCalendar={() => changeTab('calendar')} />
              <div className="desk__center">{todayPanel}</div>
              <div className="desk__side">
                {showHandoff && <HandoffCard onClose={closeHandoff} />}
                <LastMemo today={today} days={data.days} events={allEvents} />
              </div>
            </div>
          ) : tab === 'today' ? (
            todayPanel
          ) : (
            <CalendarPanel
              headingRef={headingRef}
              today={today}
              days={data.days}
              data={data}
              events={allEvents}
              sync={sync}
              earned={earned}
              bookRequest={bookRequest}
              onShared={markShared}
              onToday={() => changeTab('today')}
            />
          )}

          {!picking && !showIntro && <AdSlot name="bottom" />}
          <p className="sr-only" role="status">{notice}</p>
        </div>
      </main>
    </>
  );
}

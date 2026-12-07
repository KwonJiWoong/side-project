import { useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import TransferBox from './TransferBox.jsx';
import BoxCard from './BoxCard.jsx';
import StickerBook from './StickerBook.jsx';
import StampMark from './StampMark.jsx';
import { WEEKDAYS, addDays, formatDot, formatLong, fromKey, monthWeeks } from '../lib/date.js';
import { isSpecialId, letterLocked, LETTER_DAYS } from '../lib/pick.js';

/* 월간 이벤트 달력 */
export default function CalendarPanel({ headingRef, today, days, data, events, onToday, sync, earned, bookRequest, onShared }) {
  const now = fromKey(today);
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState(today);

  const weeks = useMemo(() => monthWeeks(view.y, view.m), [view]);
  const isThisMonth = view.y === now.getFullYear() && view.m === now.getMonth();
  const eventOf = (rec) => (rec?.eventId ? events.find((ev) => ev.id === rec.eventId) : null);

  /* 이번 달 요약 */
  const hasSpecial = weeks.flat().some((key) => key && days[key]?.done && isSpecialId(days[key].eventId));
  const doneKeys = weeks.flat().filter((key) => key && days[key]?.done);
  const topCategory = useMemo(() => {
    const count = {};
    doneKeys.forEach((key) => {
      const ev = eventOf(days[key]);
      if (ev && !isSpecialId(ev.id)) count[ev.category] = (count[ev.category] || 0) + 1;
    });
    const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    return top ? top[0] : '—';
  }, [doneKeys.join(), events]);

  const move = (diff) => {
    const d = new Date(view.y, view.m + diff, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  /* 소인 찍은 날끼리 앞뒤로 넘기기 (달이 바뀌면 달력도 함께) */
  const allDone = useMemo(() => Object.keys(days).filter((key) => days[key]?.done).sort(), [days]);
  const prevDone = [...allDone].reverse().find((key) => key < sel);
  const nextDone = allDone.find((key) => key > sel);
  const goDay = (key) => {
    const d = fromKey(key);
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setSel(key);
  };
  const shortDate = (key) => {
    const d = fromKey(key);
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };

  /* 고른 날 상세 */
  const selRec = days[sel];
  const selEv = eventOf(selRec);
  const selDate = fromKey(sel);
  let detail;
  const memoText = () => {
    if (!selRec.memo) return '한 줄 기록 없음';
    if (letterLocked(sel, selRec, today)) return `미래의 나에게 쓴 편지는 ${shortDate(addDays(sel, LETTER_DAYS))}에 열려요`;
    return `한 줄 기록 · “${selRec.memo}”`;
  };
  if (selRec?.done && selEv) detail = { title: formatLong(sel), ev: selEv.title, memo: memoText(), done: true, special: isSpecialId(selEv.id) };
  else if (sel === today) detail = { title: `${selDate.getMonth() + 1}월 ${selDate.getDate()}일 · 오늘`, ev: selEv ? selEv.title : '아직 초대장을 열지 않았어요', memo: selEv ? '소인을 찍으면 달력에 표시돼요' : '' };
  else if (sel > today) detail = { title: `${selDate.getMonth() + 1}월 ${selDate.getDate()}일`, ev: '아직 오지 않은 날이에요', memo: '' };
  else detail = { title: `${selDate.getMonth() + 1}월 ${selDate.getDate()}일`, ev: selEv ? selEv.title : '이날은 기록이 없어요', memo: selEv ? '이날은 소인이 없어요' : '' };

  return (
    <section className="calendar" aria-labelledby="calendarTitle">
      <h2 className="calendar__title" id="calendarTitle" ref={headingRef} tabIndex={-1}>
        {view.m + 1}월의 이벤트
      </h2>

      <dl className="calendar__stats">
        <div className="calendar__stat">
          <dt className="calendar__stat-label">완료한 날</dt>
          <dd className="calendar__stat-value">{doneKeys.length}일</dd>
        </div>
        <div className="calendar__stat">
          <dt className="calendar__stat-label">가장 많이 한 분류</dt>
          <dd className="calendar__stat-value calendar__stat-value--text">{topCategory}</dd>
        </div>
      </dl>

      <div className="month">
        <div className="month__head">
          <button type="button" className="btn btn--icon" onClick={() => move(-1)} aria-label="이전 달">
            <Icon name="i-prev" />
          </button>
          <p className="month__name" aria-live="polite">{view.y}년 {view.m + 1}월</p>
          <button type="button" className="btn btn--icon" onClick={() => move(1)} aria-label="다음 달" disabled={isThisMonth}>
            <Icon name="i-next" />
          </button>
        </div>

        <table className="month__table">
          <caption className="sr-only">{view.y}년 {view.m + 1}월 이벤트 달력. 날짜를 누르면 그날 기록이 아래에 나와요.</caption>
          <thead>
            <tr>
              {WEEKDAYS.map((w) => <th key={w} scope="col" className="month__weekday">{w}</th>)}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, i) => (
              <tr key={i}>
                {week.map((key, j) => {
                  if (!key) return <td key={j} className="month__cell" />;
                  const rec = days[key];
                  const done = !!rec?.done;
                  const isToday = key === today;
                  const n = fromKey(key).getDate();
                  const special = done && isSpecialId(rec.eventId);
                  const label = `${view.m + 1}월 ${n}일${done ? ', 완료' : ''}${special ? ', 반짝 소인' : ''}${isToday ? ', 오늘' : ''}`;
                  const cls = ['month__day', done && 'month__day--done', special && 'month__day--special', isToday && 'month__day--today'].filter(Boolean).join(' ');
                  return (
                    <td key={j} className="month__cell">
                      <button type="button" className={cls} aria-label={label} aria-pressed={sel === key ? 'true' : 'false'} onClick={() => setSel(key)}>
                        {n}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="month__legend" aria-label="달력 표시">
          <li className="month__legend-item"><span className="month__legend-mark month__legend-mark--done" aria-hidden="true" />완료 소인</li>
          <li className="month__legend-item"><span className="month__legend-mark month__legend-mark--today" aria-hidden="true" />오늘</li>
          {hasSpecial && <li className="month__legend-item month__legend-item--special"><span className="month__legend-star" aria-hidden="true">★</span>반짝 소인</li>}
        </ul>
      </div>

      {doneKeys.length === 0 && isThisMonth ? (
        <div className="empty empty--small">
          <span className="empty__ring" aria-hidden="true" />
          <h3 className="empty__title">이번 달 첫 소인을 찍어 보세요</h3>
          <button type="button" className="btn" onClick={onToday}>
            <Icon name="i-mail" />
            오늘의 초대장 보기
          </button>
        </div>
      ) : (
        <section className="day-detail" aria-labelledby="dayTitle" aria-live="polite">
          {detail.special && <p className="special-banner special-banner--small">반짝 우표를 받은 날</p>}
          <div className={`day-detail__body${detail.done ? ' day-detail__body--stamp' : ''}`}>
            {detail.done && <StampMark done dateText={formatDot(sel)} small />}
            <div className="day-detail__text">
              <h3 className={`day-detail__title${detail.done ? ' day-detail__title--done' : ''}`} id="dayTitle">
                {detail.title}
                {detail.done && <span className="sr-only"> · 소인 찍은 날</span>}
              </h3>
              <p className="day-detail__event">{detail.ev}</p>
            </div>
          </div>
          {detail.memo && <p className="day-detail__memo">{detail.memo}</p>}
          {(prevDone || nextDone) && (
            <nav className="day-detail__nav" aria-label="소인 찍은 날 넘기기">
              {prevDone && (
                <button type="button" className="day-detail__move" onClick={() => goDay(prevDone)} aria-label={`이전 소인, ${shortDate(prevDone)}`}>
                  <Icon name="i-prev" />{shortDate(prevDone)}
                </button>
              )}
              {nextDone && (
                <button type="button" className="day-detail__move day-detail__move--next" onClick={() => goDay(nextDone)} aria-label={`다음 소인, ${shortDate(nextDone)}`}>
                  {shortDate(nextDone)}<Icon name="i-next" />
                </button>
              )}
            </nav>
          )}
        </section>
      )}

      <StickerBook data={data} earned={earned || {}} boxOn={Boolean(sync?.on)} openRequest={bookRequest} onShared={onShared} />

      {sync?.on ? (
        <BoxCard sync={sync} days={data.days || {}} />
      ) : (
        <>
          <p className="notice">
            <Icon name="i-info" />
            <span>기록은 이 기기 브라우저에만 저장돼요. 브라우저 데이터를 지우면 사라져요.</span>
          </p>
          <TransferBox data={data} />
        </>
      )}
    </section>
  );
}

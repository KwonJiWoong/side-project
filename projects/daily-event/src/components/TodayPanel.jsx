import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Envelope from './Envelope.jsx';
import InviteCard from './InviteCard.jsx';
import StampMark from './StampMark.jsx';
import HomeTip from './HomeTip.jsx';
import ShareCard from './ShareCard.jsx';
import SiteShare from './SiteShare.jsx';
import { formatDot, formatLong } from '../lib/date.js';
import { SLOT_NAMES } from '../lib/meta.js';
import { isSpecialId, LETTER_ID, LETTER_DAYS } from '../lib/pick.js';

const OPEN_MS = 650;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 오늘의 초대장: 봉투 → 초대장 → 도전 중(소인 · 한 줄 기록) */
export default function TodayPanel({
  headingRef, today, type, status, record, event, number,
  onRetry, onOpen, onSwap, onAccept, onStamp, onMemo, onCalendar,
  showHomeTip, onCloseHomeTip, special, keyNudge, stickerCard
}) {
  const [opening, setOpening] = useState(false);
  const [entering, setEntering] = useState(false);
  const [freshStamp, setFreshStamp] = useState(false);
  const [burst, setBurst] = useState(false);
  const titleRef = useRef(null);
  const stage = !record?.opened || !event ? 'envelope' : record.accepted ? 'doing' : 'invite';
  const specialEvent = isSpecialId(event?.id);

  /* 반짝 초대장을 처음 열면 우표가 1초 동안 한 번 흩날림 (움직임 줄이기면 생략, 초대장마다 한 번만) */
  const burstFor = useRef(null);
  useEffect(() => {
    if (!(entering && stage === 'invite' && specialEvent) || reduced() || burstFor.current === event.id) return;
    burstFor.current = event.id;
    setBurst(true);
    setTimeout(() => setBurst(false), 1200);
  }, [entering, stage, specialEvent, event?.id]);

  /* 봉투 열기 연출 뒤 초대장 */
  const open = () => {
    if (opening) return;
    if (reduced()) {
      onOpen();
      setEntering(true);
      return;
    }
    setOpening(true);
    setTimeout(() => {
      onOpen();
      setOpening(false);
      setEntering(true);
    }, OPEN_MS);
  };

  /* 초대장이 새로 나오면 제목으로 포커스 */
  useEffect(() => {
    if (entering && stage === 'invite') titleRef.current?.focus();
  }, [entering, stage, event?.id]);

  const stamp = () => {
    setFreshStamp(!record?.done);
    onStamp();
  };

  const memo = record?.memo ?? '';

  return (
    <section className="today" aria-labelledby="todayTitle">
      <p className="today__date">{formatLong(today)}</p>
      <h2 className="today__title" id="todayTitle" ref={headingRef} tabIndex={-1}>
        오늘은 어제와<br />딱 하나만 다르게
      </h2>

      {status === 'loading' && stage === 'envelope' && (
        <p className="notice" role="status"><Icon name="i-mail" /><span>초대장을 가져오고 있어요.</span></p>
      )}

      {status === 'error' && (
        <div className="empty">
          <svg className="empty__art" viewBox="0 0 72 52" aria-hidden="true" focusable="false">
            <rect x="2" y="2" width="68" height="48" rx="6" />
            <path d="M2 8l34 22L70 8" />
          </svg>
          <h3 className="empty__title">초대장이 아직 도착하지 않았어요</h3>
          <p className="empty__desc">인터넷 연결을 확인하고 다시 시도해 주세요.</p>
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            <Icon name="i-retry" />
            다시 시도
          </button>
        </div>
      )}

      {status !== 'error' && stage === 'envelope' && (
        <>
          <section className="mailbox" aria-labelledby="mailboxTitle">
            <h3 className="mailbox__title" id="mailboxTitle">
              <span className={`mailbox__badge${special ? ' mailbox__badge--special' : ''}`}>{special ? '반짝 우편' : '새 우편'}</span>
              {special ? '특별한 초대장 1통' : '도착한 초대장 1통'}
            </h3>
            <Envelope opening={opening} special={special} />
          </section>
          <div className="today__actions">
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={open}
              disabled={status !== 'ready'}
              aria-describedby="openHint"
            >
              <Icon name="i-open" />
              초대장 열기
            </button>
            <p className="today__hint" id="openHint">하루 1통 · 자정이 지나면 새 초대장이 도착해요</p>
          </div>
        </>
      )}

      {stage === 'invite' && (
        <>
          {specialEvent && <p className="special-banner">오늘은 특별한 초대장이 왔어요</p>}
          <div className="invite-wrap">
            <InviteCard event={event} type={type} number={number} entering={entering} titleRef={titleRef} />
            {burst && (
              <div className="stamp-burst" aria-hidden="true">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <span key={n} className={`stamp-burst__piece stamp-burst__piece--${n}`} />)}
              </div>
            )}
          </div>
          <div className="today__actions">
            <button type="button" className="btn btn--primary btn--block" onClick={onAccept}>
              <Icon name="i-check" />
              도전할게요
            </button>
            <button
              type="button"
              className="btn btn--block"
              onClick={() => {
                if (record.swapped) return;
                setEntering(true);
                onSwap();
              }}
              aria-disabled={record.swapped ? 'true' : undefined}
              aria-describedby={record.swapped ? 'swapHint' : undefined}
            >
              <Icon name="i-change" />
              다른 초대장 받기 · {record.swapped ? 0 : 1}번 남음
            </button>
            {record.swapped && (
              <p className="today__hint" id="swapHint">오늘의 초대장은 이걸로 확정이에요. 내일 새 초대장이 도착해요.</p>
            )}
          </div>
        </>
      )}

      {stage === 'doing' && (
        <>
          <section className="stamp-box" aria-labelledby="stampTitle">
            <p className="stamp-box__event">
              <span className="stamp-box__slot">오늘의 초대장 · {SLOT_NAMES[type]?.[event.slot]}</span>
              <span className="stamp-box__name">{event.title}</span>
            </p>
            <h3 className="stamp-box__title" id="stampTitle">
              {record.done ? '오늘의 소인을 찍었어요' : '해냈다면 소인을 찍어 주세요'}
            </h3>
            <StampMark done={record.done} dateText={formatDot(today)} fresh={freshStamp} />
            <button
              type="button"
              className={record.done ? 'btn btn--block btn--quiet' : 'btn btn--block btn--primary'}
              onClick={stamp}
              aria-pressed={record.done ? 'true' : 'false'}
            >
              <Icon name={record.done ? 'i-undo' : 'i-stamp'} />
              {record.done ? '소인 취소하기' : '완료 소인 찍기'}
            </button>
            {record.done && showHomeTip && <HomeTip onClose={onCloseHomeTip} />}
          </section>

          <form className="memo" onSubmit={(e) => e.preventDefault()}>
            <label className="memo__label" htmlFor="memo">
              {event.id === LETTER_ID ? '미래의 나에게 한 줄' : '한 줄 기록'} <span className="memo__optional">(선택)</span>
            </label>
            <input
              className="memo__input"
              id="memo"
              type="text"
              maxLength={30}
              value={memo}
              onChange={(e) => onMemo(e.target.value.slice(0, 30))}
              placeholder={event.id === LETTER_ID ? '예) 한 달 뒤의 나, 잘 지내고 있지?' : '예) 몰랐던 빵집을 발견했다'}
              aria-describedby="memoCount"
              autoComplete="off"
            />
            <p className={`memo__count${memo.length >= 30 ? ' memo__count--full' : ''}`} id="memoCount">
              {memo.length >= 30 ? '30자까지 쓸 수 있어요 · ' : event.id === LETTER_ID ? `${LETTER_DAYS}일 뒤에 열려요 · ` : ''}
              {memo.length} / 30자
            </p>
          </form>

          {record.done && <ShareCard today={today} slotName={SLOT_NAMES[type]?.[event.slot]} event={event} memo={memo} />}

          <button type="button" className="btn btn--block" onClick={onCalendar}>
            <Icon name="i-calendar" />
            달력에서 보기
          </button>

          {stickerCard}
          {!stickerCard && keyNudge && (
            <section className="key-nudge" aria-labelledby="keyNudgeTitle">
              <h3 className="key-nudge__title" id="keyNudgeTitle">오늘의 기록, 잃어버리지 않게 열쇠를 저장해 둘까요?</h3>
              <p className="key-nudge__text">열쇠가 있으면 폰을 바꾸거나 브라우저 기록이 지워져도 이어서 쓸 수 있어요.</p>
              <button type="button" className="btn btn--primary btn--block" onClick={keyNudge.onSave}>
                <Icon name="i-link" />
                열쇠 저장하기
              </button>
              <button type="button" className="btn btn--block" onClick={keyNudge.onLater}>나중에 할게요</button>
            </section>
          )}

          {record.done && !stickerCard && !keyNudge && <SiteShare />}
        </>
      )}
    </section>
  );
}

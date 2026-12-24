import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { stickerById, stickerSrc } from '../data/stickers.js';
import { bookSlots, dotDate } from '../lib/stickers.js';
import { makeBookCard, shareOrSave } from '../lib/stickerCard.js';
import { track } from '../lib/analytics.js';
import { SITE } from '../config.js';
import StickerDialog from './StickerDialog.jsx';

/* 빈 칸: 빈 우표 · 비밀은 밀랍 봉인 */
const Blank = ({ secret }) => (secret ? (
  <svg className="book__blank" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path className="book__seal" d="M32 6l6 5 8-1 2 8 7 4-3 7 3 7-7 4-2 8-8-1-6 5-6-5-8 1-2-8-7-4 3-7-3-7 7-4 2-8 8 1z" />
    <circle className="book__seal-line" cx="32" cy="32" r="13" />
    <path className="book__seal-line" d="M25 28h14v9H25z M25 28l7 5 7-5" />
  </svg>
) : (
  <svg className="book__blank" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path className="book__stamp" d="M8 6h48v52H8z" />
    <path className="book__stamp-in" d="M16 14h32v36H16z" />
  </svg>
));

/* 달력 탭: 스티커 수첩 (최근 4장 미리 보기 → 펼치면 전체) */
export default function StickerBook({ data, earned, boxOn, openRequest, onShared }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const rootRef = useRef(null);

  /* 받는 순간 카드에서 [수첩 펼치기] */
  useEffect(() => {
    if (!openRequest) return;
    setOpen(true);
    rootRef.current?.scrollIntoView({ block: 'start' });
    rootRef.current?.focus({ preventScroll: true });
  }, [openRequest]);

  const got = Object.entries(earned).sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0)).map(([id]) => id);
  const slots = bookSlots(data, earned);
  const count = got.length;

  const brag = async () => {
    setBusy(true);
    setStatus('');
    try {
      const ids = slots.filter((s) => earned[s.id]).map((s) => s.id);
      const blob = await makeBookCard({ ids });
      const r = await shareOrSave(blob, 'sosopost-sticker-book.png', {
        kind: 'book',
        text: `내 스티커 수첩 구경할래? 하나씩 모으는 소소한 행복 💌 ${SITE.url}?utm_source=sticker_card&utm_medium=share`
      });
      if (r.shared) onShared?.();
      setStatus(r.message);
    } catch {
      setStatus('카드를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }
    setBusy(false);
  };

  /* 크게 보기를 닫으면 누른 스티커로 포커스를 돌려줌 */
  const lastFocus = useRef(null);
  const openDetail = (id) => {
    track('sticker_view', { id });
    lastFocus.current = document.activeElement;
    setDetail(id);
  };
  const closeDetail = () => {
    setDetail(null);
    requestAnimationFrame(() => lastFocus.current?.focus?.());
  };

  return (
    <section className="book" aria-labelledby="bookTitle" ref={rootRef} tabIndex={-1}>
      <div className="book__head">
        <h3 className="book__title" id="bookTitle">스티커 수첩</h3>
        <p className="book__sub">작은 하루들이 남긴 자국{count > 0 && ` · 차곡차곡 모인 ${count}장`}</p>
      </div>

      {!open && (count ? (
        <ul className="book__peek" aria-label="최근 받은 스티커">
          {got.slice(0, 4).map((id) => (
            <li key={id}>
              <button type="button" className="book__peek-btn" onClick={() => openDetail(id)} aria-label={`${stickerById(id).name} 스티커 크게 보기`}>
                <img src={stickerSrc(id, true)} alt="" width="80" height="80" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="book__empty">아직은 빈 수첩. 첫 장을 기다리는 중</p>
      ))}

      {open && (
        <ol className="book__grid">
          {slots.map((s) => {
            const has = earned[s.id];
            const soon = s.box && !boxOn;
            return (
              <li key={s.id}>
                {has ? (
                  <button type="button" className="book__tile book__tile--got" onClick={() => openDetail(s.id)} aria-label={`${s.name} 스티커, ${dotDate(has)}에 받음. 크게 보기`}>
                    <img src={stickerSrc(s.id, true)} alt="" width="96" height="96" loading="lazy" />
                  </button>
                ) : (
                  <div className={`book__tile${s.secret ? ' book__tile--secret' : ''}${soon ? ' book__tile--soon' : ''}`}>
                    <Blank secret={s.secret} />
                    <span className="book__hint">{soon ? s.soonHint : s.hint}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {open && count > 0 && (
        <button type="button" className="btn btn--primary btn--block" onClick={brag} disabled={busy}>
          <Icon name="i-share" />
          {busy ? '카드를 만드는 중이에요…' : '수첩 자랑하기'}
        </button>
      )}
      {status && <p className="book__status" role="status">{status}</p>}
      <button type="button" className="btn btn--block" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="i-open" />
        {open ? '수첩 접기' : '수첩 펼치기'}
      </button>

      {detail && (
        <StickerDialog sticker={stickerById(detail)} date={earned[detail]} onClose={closeDetail} onShared={onShared} />
      )}
    </section>
  );
}

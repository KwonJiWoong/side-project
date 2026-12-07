import { useState } from 'react';
import Icon from './Icon.jsx';
import { stickerById, stickerSrc } from '../data/stickers.js';
import { makeOneCard, shareOrSave } from '../lib/stickerCard.js';
import { dotDate } from '../lib/stickers.js';
import { SITE } from '../config.js';

/* 스티커 받는 순간: 한 장이면 그 스티커, 여러 장이면 '그동안 모은 스티커' */
export default function StickerGot({ ids, earned, onOpenBook, onClose, onShared }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  if (!ids.length) return null;
  const one = ids.length === 1 ? stickerById(ids[0]) : null;

  const brag = async () => {
    setBusy(true);
    try {
      const blob = await makeOneCard({ id: one.id, name: one.name, dateLine: `${dotDate(earned[one.id])} · ${one.day}` });
      const r = await shareOrSave(blob, `sosopost-${one.id}.png`, {
        kind: 'one',
        text: `소소 우체국에서 '${one.name}' 스티커를 받았어요 💌 ${SITE.url}?utm_source=sticker_card&utm_medium=share`
      });
      if (r.shared) onShared?.();
      setStatus(r.message);
    } catch {
      setStatus('카드를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }
    setBusy(false);
  };

  return (
    <section className="got" aria-labelledby="gotTitle">
      <p className="got__eyebrow" aria-hidden="true">톡, 한 장 붙였어요</p>
      {one ? (
        <>
          <img className="got__img" src={stickerSrc(one.id)} alt={`${one.name} 스티커`} width="160" height="160" />
          <h3 className="got__title" id="gotTitle">{one.name}</h3>
          <p className="got__text">{one.message}</p>
        </>
      ) : (
        <>
          <ul className="got__row" aria-hidden="true">
            {ids.slice(0, 4).map((id) => <li key={id}><img src={stickerSrc(id, true)} alt="" width="72" height="72" /></li>)}
          </ul>
          <h3 className="got__title" id="gotTitle">그동안 모은 스티커 {ids.length}장이 도착했어요</h3>
          <p className="got__text">지나온 하루들이 한 장씩 스티커가 됐어요. 수첩에 차곡차곡 붙여 뒀어요.</p>
        </>
      )}
      <div className="got__btns">
        {one && (
          <button type="button" className="btn btn--primary" onClick={brag} disabled={busy}>
            <Icon name="i-share" />
            자랑하기
          </button>
        )}
        <button type="button" className={`btn${one ? '' : ' btn--primary'}`} onClick={onOpenBook}>
          <Icon name="i-open" />
          수첩 펼치기
        </button>
      </div>
      {!one && <button type="button" className="got__later" onClick={onClose}>나중에 볼게요</button>}
      {one && <button type="button" className="got__later" onClick={onClose}>닫기</button>}
      {status && <p className="got__status" role="status">{status}</p>}
    </section>
  );
}

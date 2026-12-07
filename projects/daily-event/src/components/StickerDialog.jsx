import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { stickerSrc } from '../data/stickers.js';
import { makeOneCard, makeStickerPng, shareOrSave } from '../lib/stickerCard.js';
import { dotDate } from '../lib/stickers.js';
import { track } from '../lib/analytics.js';
import { SITE } from '../config.js';

const SHARE_TEXT = (name) => `소소 우체국에서 '${name}' 스티커를 받았어요 💌 ${SITE.url}?utm_source=sticker_card&utm_medium=share`;

/* 스티커 크게 보기: 받은 날 · 이미지 저장 · 자랑하기 (Esc · 닫기 버튼으로 닫힘) */
export default function StickerDialog({ sticker, date, onClose, onShared }) {
  const ref = useRef(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (dlg && !dlg.open) dlg.showModal?.();
    return () => dlg?.open && dlg.close();
  }, []);

  if (!sticker) return null;
  const dateLine = `${dotDate(date)} · ${sticker.day}`;

  const save = async () => {
    setBusy(true);
    try {
      const blob = await makeStickerPng(sticker.id);
      const r = await shareOrSave(blob, `sosopost-sticker-${sticker.id}.png`, { kind: 'sticker' });
      track('sticker_save', { id: sticker.id });
      setStatus(r.message);
    } catch {
      setStatus('이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }
    setBusy(false);
  };

  const brag = async () => {
    setBusy(true);
    try {
      const blob = await makeOneCard({ id: sticker.id, name: sticker.name, dateLine });
      const r = await shareOrSave(blob, `sosopost-${sticker.id}.png`, { kind: 'one', text: SHARE_TEXT(sticker.name) });
      if (r.shared) onShared?.();
      setStatus(r.message);
    } catch {
      setStatus('카드를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }
    setBusy(false);
  };

  return (
    <dialog ref={ref} className="sticker-dlg" aria-labelledby="stickerDlgTitle" onClose={onClose} onCancel={onClose}>
      <button type="button" className="sticker-dlg__close" aria-label="닫기" onClick={() => ref.current?.close()}>
        <Icon name="i-close" />
      </button>
      <img className="sticker-dlg__img" src={stickerSrc(sticker.id)} alt={`${sticker.name} 스티커`} width="240" height="240" />
      <h2 className="sticker-dlg__title" id="stickerDlgTitle">{sticker.name}</h2>
      <p className="sticker-dlg__date">{dateLine}</p>
      <div className="sticker-dlg__btns">
        <button type="button" className="btn" onClick={save} disabled={busy}>
          <Icon name="i-download" />
          저장
        </button>
        <button type="button" className="btn btn--primary" onClick={brag} disabled={busy}>
          <Icon name="i-share" />
          자랑하기
        </button>
      </div>
      <p className="sticker-dlg__status" role="status">{status}</p>
    </dialog>
  );
}

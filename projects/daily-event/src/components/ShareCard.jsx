import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { formatDot, formatMonthDay } from '../lib/date.js';
import { makeShareCard } from '../lib/shareCard.js';
import { makeTransferLink, IN_KAKAO, openInBrowser } from '../lib/transfer.js';
import { loadData } from '../lib/storage.js';
import { track } from '../lib/analytics.js';
import { t, IS_EN } from '../i18n/index.js';

const toDataUrl = (blob) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.readAsDataURL(blob);
});

/* 앱 안 브라우저 (공유 · 다운로드가 막혀 있는 경우가 많음) */
const UA = navigator.userAgent;
const IN_APP = /KAKAOTALK|Instagram|NAVER\(inapp|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(UA);

/* 결과 카드: 소인 찍은 초대장을 이미지로 공유 · 저장 */
/* 카드 공유로 들어온 방문을 GA에서 구분 (utm_source=share_card) */
const SHARE_URL = `https://tinyevent.kr/${IS_EN ? 'en/' : ''}?utm_source=share_card&utm_medium=share`;

export default function ShareCard({ today, slotName, event, memo }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);

  /* 공유 버튼을 누르자마자 열리도록 미리 만들어 둠 (기록을 고치면 다시) */
  useEffect(() => {
    let alive = true;
    setFile(null);
    const timer = setTimeout(async () => {
      try {
        const blob = await makeShareCard({
          monthDay: formatMonthDay(today),
          dateDot: formatDot(today),
          slotName,
          title: event.title,
          desc: event.desc,
          memo: memo.trim()
        });
        if (!alive) return;
        setFile(new File([blob], `sosopost-${today}.png`, { type: 'image/png' }));
        setPreview(await toDataUrl(blob));
        setFailed(false);
      } catch {
        if (alive) setFailed(true);
      }
    }, 400);
    return () => { alive = false; clearTimeout(timer); };
  }, [today, slotName, event.title, event.desc, memo]);

  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }));

  const save = () => {
    const a = document.createElement('a');
    a.href = preview;
    a.download = file.name;
    document.body.append(a);
    a.click();
    a.remove();
    track('share_card', { method: 'save' });
    setStatus(t('이미지를 저장했어요. 사진첩이나 다운로드 폴더에서 찾을 수 있어요.'));
  };

  const share = async () => {
    if (!file) return;
    setStatus('');
    if (!canShare) { save(); return; }
    try {
      await navigator.share({ files: [file], title: t('소소 우체국'), text: `${t('오늘의 소인 💌 소소 우체국')} ${SHARE_URL}` });
      setStatus(t('카드를 보냈어요.'));
      track('share_card', { method: 'share' });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      save();
    }
  };

  return (
    <section className="share-card" aria-labelledby="shareTitle">
      <h3 className="share-card__title" id="shareTitle">{t('오늘의 카드로 간직하기')}</h3>
      <p className="share-card__desc">
        {IN_APP
          ? t('아래 카드를 길게 눌러 \'이미지 저장\'을 고르면 사진첩에 저장돼요.')
          : t('소인 찍은 초대장을 이미지로 저장하거나 인스타 스토리에 올려 보세요.')}
      </p>
      {preview && (
        <img
          className={`share-card__preview${IN_APP ? ' share-card__preview--large' : ''}`}
          src={preview}
          width="1080"
          height="1350"
          alt={`${t('오늘의 카드 미리보기')}: ${event.title}${memo.trim() ? `, ${t('한 줄 기록')} "${memo.trim()}"` : ''}`}
        />
      )}
      {!IN_APP && (
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={share}
          aria-disabled={file ? undefined : 'true'}
        >
          <Icon name="i-share" />
          {!file ? t('카드를 만들고 있어요…') : canShare ? t('카드 이미지 공유하기') : t('카드 이미지 저장하기')}
        </button>
      )}
      {IN_APP && !preview && <p className="share-card__desc">{t('카드를 만들고 있어요…')}</p>}
      {IN_APP && (
        <p className="share-card__inapp">
          {t('앱 안의 브라우저에서는 바로 공유 버튼이 동작하지 않아요. 사진첩에 저장한 뒤 인스타 · 카톡에서 사진으로 올려 주세요.')}
          {IN_KAKAO && ` ${t('아니면 기록을 Safari · Chrome으로 옮겨서 바로 공유할 수도 있어요.')}`}
        </p>
      )}
      {IN_KAKAO && (
        <button type="button" className="btn btn--block" onClick={async () => openInBrowser(await makeTransferLink(loadData()))}>
          <Icon name="i-share" />
          {t('Safari · Chrome으로 옮겨서 공유하기')}
        </button>
      )}
      <p className="share-card__status" role="status">
        {failed ? t('카드를 만들지 못했어요. 화면을 새로 고친 뒤 다시 눌러 주세요.') : status}
      </p>
    </section>
  );
}

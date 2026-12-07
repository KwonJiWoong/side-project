import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { typeName } from '../lib/meta.js';
import { overlapCount } from '../lib/transfer.js';
import { t } from '../i18n/index.js';
import Rich from './Rich.jsx';

/* 기록 가져오기 확인 (링크로 열었을 때): 합치기 / 덮어쓰기 */
export default function ImportPanel({ incoming, failed, myType, myDays, onConfirm, onCancel }) {
  const titleRef = useRef(null);
  const confirmRef = useRef(null);
  const [mode, setMode] = useState('merge');
  const [asking, setAsking] = useState(false);
  useEffect(() => { titleRef.current?.focus(); }, [incoming, failed]);
  useEffect(() => { if (asking) confirmRef.current?.focus(); }, [asking]);

  if (failed) {
    return (
      <section className="import" aria-labelledby="importTitle">
        <h2 className="import__title" id="importTitle" ref={titleRef} tabIndex={-1}>{t('기록을 읽지 못했어요')}</h2>
        <p className="import__text">{t('링크가 중간에 잘렸거나, 이 브라우저가 오래된 버전일 수 있어요. 원래 브라우저에서 링크를 다시 복사해 주세요.')}</p>
        <button type="button" className="btn btn--block" onClick={onCancel}>
          <Icon name="i-mail" />
          {t('처음 화면으로')}
        </button>
      </section>
    );
  }

  if (!incoming) {
    return <p className="import__text" role="status">{t('기록을 읽고 있어요…')}</p>;
  }

  const days = Object.values(incoming.days);
  const done = days.filter((d) => d.done).length;
  const mine = Object.keys(myDays).length;
  const overlap = overlapCount(myDays, incoming.days);
  const differentType = myType && incoming.type && myType !== incoming.type;

  /* 덮어쓰기는 이 브라우저 기록이 지워지므로 한 번 더 확인 */
  if (asking) {
    return (
      <section className="import import--warn" aria-labelledby="overwriteTitle">
        <h2 className="import__title" id="overwriteTitle" ref={confirmRef} tabIndex={-1}>{t('이 브라우저 기록을 지우고 덮어쓸까요?')}</h2>
        <p className="import__text">
          <Rich text={t('지금 이 브라우저에 있는 기록 **{mine}일치**가 지워지고, 가져온 기록 {n}일치로 바뀌어요. 지운 기록은 되살릴 수 없어요.', { mine, n: days.length })} />
        </p>
        <button type="button" className="btn btn--danger btn--block" onClick={() => onConfirm('overwrite')}>
          {t('네, 덮어쓸게요')}
        </button>
        <button type="button" className="btn btn--block" onClick={() => setAsking(false)}>
          {t('돌아가기')}
        </button>
      </section>
    );
  }

  const submit = () => {
    if (mode === 'overwrite' && mine > 0) setAsking(true);
    else onConfirm(mode);
  };

  return (
    <section className="import" aria-labelledby="importTitle">
      <h2 className="import__title" id="importTitle" ref={titleRef} tabIndex={-1}>{t('다른 브라우저의 기록을 가져올까요?')}</h2>
      <ul className="import__list">
        <li className="import__item"><Rich text={t('가져올 기록 **{n}일치** · 완료 소인 **{done}개**', { n: days.length, done })} /></li>
        {incoming.type && <li className="import__item">{t('고른 하루: {type}', { type: typeName(incoming.type) })}</li>}
        {mine > 0 && <li className="import__item">{t('이 브라우저의 기록 {mine}일치 (겹치는 날 {overlap}일)', { mine, overlap })}</li>}
      </ul>

      {mine > 0 && (
        <fieldset className="import__choice">
          <legend className="import__legend">{t('가져오는 방법')}</legend>
          <label className="import__option">
            <input type="radio" name="importMode" value="merge" checked={mode === 'merge'} onChange={() => setMode('merge')} />
            <span>
              <strong className="import__option-title">{t('합치기 (추천)')}</strong>
              <span className="import__option-desc">
                {t('두 기록을 모두 남겨요. 같은 날 기록이 둘 다 있으면 더 많이 진행한 쪽(완료 > 도전 > 열기)을 남겨요.')}
                {differentType && ` ${t('고른 하루는 지금 쓰는 \'{type}\'로 그대로 둬요.', { type: typeName(myType) })}`}
              </span>
            </span>
          </label>
          <label className="import__option">
            <input type="radio" name="importMode" value="overwrite" checked={mode === 'overwrite'} onChange={() => setMode('overwrite')} />
            <span>
              <strong className="import__option-title">{t('덮어쓰기')}</strong>
              <span className="import__option-desc">{t('이 브라우저 기록을 모두 지우고, 가져온 기록으로 바꿔요. 고른 하루도 가져온 쪽을 따라요.')}</span>
            </span>
          </label>
        </fieldset>
      )}

      <button type="button" className={`btn btn--block ${mode === 'overwrite' && mine > 0 ? 'btn--danger' : 'btn--primary'}`} onClick={submit}>
        <Icon name="i-check" />
        {mine === 0 ? t('기록 가져오기') : mode === 'merge' ? t('합쳐서 가져오기') : t('덮어쓰고 가져오기')}
      </button>
      <button type="button" className="btn btn--block" onClick={onCancel}>
        {t('그만두기')}
      </button>
    </section>
  );
}

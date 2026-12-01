import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import { typeName } from '../lib/meta.js';

/* 기록 가져오기 확인 (링크로 열었을 때) */
export default function ImportPanel({ incoming, failed, myType, onConfirm, onCancel }) {
  const titleRef = useRef(null);
  useEffect(() => { titleRef.current?.focus(); }, [incoming, failed]);

  if (failed) {
    return (
      <section className="import" aria-labelledby="importTitle">
        <h2 className="import__title" id="importTitle" ref={titleRef} tabIndex={-1}>기록을 읽지 못했어요</h2>
        <p className="import__text">링크가 중간에 잘렸거나, 이 브라우저가 오래된 버전일 수 있어요. 원래 브라우저에서 링크를 다시 복사해 주세요.</p>
        <button type="button" className="btn btn--block" onClick={onCancel}>
          <Icon name="i-mail" />
          처음 화면으로
        </button>
      </section>
    );
  }

  if (!incoming) {
    return <p className="import__text" role="status">기록을 읽고 있어요…</p>;
  }

  const days = Object.values(incoming.days);
  const done = days.filter((d) => d.done).length;
  const differentType = myType && incoming.type && myType !== incoming.type;

  return (
    <section className="import" aria-labelledby="importTitle">
      <h2 className="import__title" id="importTitle" ref={titleRef} tabIndex={-1}>다른 브라우저의 기록을 가져올까요?</h2>
      <ul className="import__list">
        <li className="import__item">기록 <strong>{days.length}일치</strong> · 완료 소인 <strong>{done}개</strong></li>
        {incoming.type && <li className="import__item">고른 하루: {typeName(incoming.type)}</li>}
      </ul>
      <p className="import__text">
        이 브라우저에 있던 기록은 지워지지 않고 함께 합쳐져요. 같은 날 기록이 둘 다 있으면 더 많이 진행한 쪽을 남겨요.
        {differentType && ` 고른 하루는 지금 쓰는 '${typeName(myType)}'로 그대로 둬요.`}
      </p>
      <button type="button" className="btn btn--primary btn--block" onClick={onConfirm}>
        <Icon name="i-check" />
        기록 가져오기
      </button>
      <button type="button" className="btn btn--block" onClick={onCancel}>
        그만두기
      </button>
    </section>
  );
}

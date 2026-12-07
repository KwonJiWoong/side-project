import Icon from './Icon.jsx';
import { fromKey } from '../lib/date.js';

/* 가장 최근 기록 날짜 "12월 5일" */
const latest = (days) => {
  const k = Object.keys(days || {}).sort().pop();
  if (!k) return '';
  const d = fromKey(k);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};

/* 다른 사서함으로 바꾸기 확인: 이 기기 기록은 사서함 기록으로 완전히 바뀜 (합치지 않음) */
export default function BoxSwitch({ pending, localDays, onConfirm, onCancel, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  const undo = pending.method === 'undo';
  const localCount = Object.keys(localDays || {}).length;
  const localLast = latest(localDays);
  const remoteLast = latest(pending.remote.days);
  return (
    <section className="box-switch" aria-labelledby="boxSwitchTitle">
      <H className="box-switch__title" id="boxSwitchTitle">{undo ? '예전 기록으로 되돌릴까요?' : '이 사서함 기록으로 바꿀까요?'}</H>
      <dl className="box-switch__compare">
        <div className="box-switch__side">
          <dt>지금 이 기기</dt>
          <dd><strong>{localCount}일치</strong>{localLast && <span className="box-switch__date">최근 {localLast}</span>}</dd>
        </div>
        <div className="box-switch__arrow" aria-hidden="true">→</div>
        <div className="box-switch__side box-switch__side--to">
          <dt>{undo ? '예전 기록' : '사서함'}</dt>
          <dd><strong>{pending.count}일치</strong>{remoteLast && <span className="box-switch__date">최근 {remoteLast}</span>}</dd>
        </div>
      </dl>
      <ul className="box-switch__list">
        <li>지금 이 기기 기록이 지워지고, 오른쪽 기록으로 <strong>완전히 바뀌어요.</strong> 두 기록을 합치지 않아요.</li>
        {!undo && <li>이제 이 기기도 이 사서함의 열쇠를 써요.</li>}
        <li>{undo ? '되돌린 뒤에도 30일 동안은 다시 바꿀 수 있어요.' : '잘못 바꿨다면 30일 동안 [예전 기록으로 되돌리기]로 되돌릴 수 있어요.'}</li>
      </ul>
      <button type="button" className="btn btn--danger btn--block" onClick={onConfirm}>
        <Icon name="i-open" />
        {undo ? '되돌리기' : '이 기록으로 바꾸기'}
      </button>
      <button type="button" className="btn btn--block" onClick={onCancel}>그만두기</button>
    </section>
  );
}

import Icon from './Icon.jsx';

/* 다른 사서함으로 바꾸기 확인: 이 기기 기록은 사서함 기록으로 완전히 바뀜 (합치지 않음) */
export default function BoxSwitch({ pending, localCount, onConfirm, onCancel, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  return (
    <section className="box-switch" aria-labelledby="boxSwitchTitle">
      <H className="box-switch__title" id="boxSwitchTitle">이 사서함 기록으로 바꿀까요?</H>
      <ul className="box-switch__list">
        <li>이 기기 기록 <strong>{localCount}일치</strong>가 지워지고, 사서함 기록 <strong>{pending.count}일치</strong>로 <strong>완전히 바뀌어요.</strong> 두 기록을 합치지 않아요.</li>
        <li>이제 이 기기도 이 사서함의 열쇠를 써요. 이 기기에서 쓰던 예전 열쇠는 더 쓰지 않아요.</li>
        <li>예전 열쇠를 저장해 뒀다면, 지금 기록은 400일 안에 그 열쇠로 다시 열 수 있어요.</li>
      </ul>
      <button type="button" className="btn btn--danger btn--block" onClick={onConfirm}>
        <Icon name="i-open" />
        이 기록으로 바꾸기
      </button>
      <button type="button" className="btn btn--block" onClick={onCancel}>그만두기</button>
    </section>
  );
}

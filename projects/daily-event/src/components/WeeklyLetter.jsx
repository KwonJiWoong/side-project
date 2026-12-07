import Icon from './Icon.jsx';
import { fromKey } from '../lib/date.js';
import { weeklyText } from '../lib/weekly.js';

const md = (key) => {
  const d = fromKey(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};

/* 주간 우체국 편지: 지난주 소인을 우표 한 장(7칸)으로 */
export default function WeeklyLetter({ letter, onClose, onKey }) {
  const { title, body } = weeklyText(letter.count);
  const full = letter.count >= 7;
  return (
    <section className="weekly" aria-labelledby="weeklyTitle">
      <p className="weekly__eyebrow">주간 우체국 편지 · {md(letter.start)} ~ {md(letter.end)}</p>
      <h2 className="weekly__title" id="weeklyTitle">{title}{full && ' 💌'}</h2>
      <div className={`weekly__sheet${full ? ' weekly__sheet--full' : ''}`}>
        {full && <span className="weekly__badge">우표 완성</span>}
        <ol className="weekly__cells" aria-label={`지난주 소인 ${letter.count}개`}>
          {letter.cells.map((c) => (
            <li key={c.key} className="weekly__cell">
              <span
                className={`weekly__mark${c.done ? ' weekly__mark--done' : ''}${c.special ? ' weekly__mark--special' : ''}`}
                aria-hidden="true"
              >
                {c.done && <Icon name={c.special ? 'c-special' : 'i-check'} />}
              </span>
              <span className="weekly__day">{c.name}</span>
              <span className="sr-only">{c.done ? (c.special ? ' 반짝 소인' : ' 소인') : ' 비어 있음'}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="weekly__body">{body}</p>
      {onKey && (
        <p className="weekly__key">
          모은 소인을 지키는 열쇠, 아직 저장 전이에요.
          <button type="button" className="weekly__key-btn" onClick={onKey}>열쇠 저장하기</button>
        </p>
      )}
      <button type="button" className="btn btn--block" onClick={onClose}>
        <Icon name="i-check" />
        편지 잘 받았어요
      </button>
    </section>
  );
}

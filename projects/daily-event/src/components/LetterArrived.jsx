import Icon from './Icon.jsx';
import { formatLong } from '../lib/date.js';

/* 30일 전의 내가 쓴 '미래의 나에게 편지'가 도착 */
export default function LetterArrived({ dateKey, memo, onClose }) {
  return (
    <section className="letter-arrived" aria-labelledby="letterTitle">
      <p className="letter-arrived__eyebrow" aria-hidden="true">To. 오늘의 나</p>
      <h2 className="letter-arrived__title" id="letterTitle">30일 전의 나에게서 편지가 왔어요</h2>
      <blockquote className="letter-arrived__text">{memo}</blockquote>
      <p className="letter-arrived__from">From. {formatLong(dateKey)}의 나</p>
      <button type="button" className="btn btn--block" onClick={onClose}>
        <Icon name="i-check" />
        잘 읽었어요
      </button>
    </section>
  );
}

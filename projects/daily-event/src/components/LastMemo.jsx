import { formatLong } from '../lib/date.js';
import { letterLocked } from '../lib/pick.js';

/* PC 오른쪽 단: 가장 최근에 남긴 한 줄 기록 (오늘 제외) */
export default function LastMemo({ today, days, events }) {
  const key = Object.keys(days)
    .filter((k) => k < today && days[k]?.memo?.trim() && !letterLocked(k, days[k], today))
    .sort()
    .pop();
  const rec = key ? days[key] : null;
  const title = rec ? events.find((ev) => ev.id === rec.eventId)?.title : '';

  return (
    <section className="last-memo" aria-labelledby="lastMemoTitle">
      <h2 className="last-memo__title" id="lastMemoTitle">지난 한 줄</h2>
      {rec ? (
        <figure className="last-memo__card">
          <blockquote className="last-memo__text">{rec.memo}</blockquote>
          <figcaption className="last-memo__meta">{formatLong(key)}{title ? ` · ${title}` : ''}</figcaption>
        </figure>
      ) : (
        <p className="last-memo__empty">소인을 찍고 한 줄을 남기면 여기에 보여요.</p>
      )}
    </section>
  );
}

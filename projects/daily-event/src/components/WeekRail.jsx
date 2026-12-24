import Icon from './Icon.jsx';
import { addDays, formatDot, formatLong, fromKey, WEEKDAYS } from '../lib/date.js';

const STATE_TEXT = { done: '완료', today: '오늘', past: '지난 날', future: '다가올 날' };

/* PC 왼쪽 단: 오늘 날짜 + 이번 주(월~일) 소인 */
export default function WeekRail({ today, number, days, onCalendar }) {
  const d = fromKey(today);
  const monday = addDays(today, -((d.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(monday, i);
    const state = days[key]?.done ? 'done' : key === today ? 'today' : key < today ? 'past' : 'future';
    return { key, name: WEEKDAYS[fromKey(key).getDay()], state };
  });
  const count = week.filter((w) => w.state === 'done').length;

  return (
    <aside className="week" aria-label="오늘 날짜와 이번 주 기록">
      <p className="week__date">
        <span className="week__dot">{formatDot(today)}</span>
        <span className="week__sub">{WEEKDAYS[d.getDay()]}요일 · 제 {number}호</span>
      </p>
      <section className="week__box" aria-labelledby="weekTitle">
        <h2 className="week__title" id="weekTitle">이번 주 소인 <span className="week__count">{count}개</span></h2>
        <ol className="week__list">
          {week.map((w) => (
            <li key={w.key} className="week__item">
              <span className="week__name" aria-hidden="true">{w.name}</span>
              <span
                className={`week__mark week__mark--${w.state}`}
                role="img"
                aria-label={`${formatLong(w.key)}, ${STATE_TEXT[w.state]}`}
              >
                {w.state === 'done' && <Icon name="i-check" />}
              </span>
            </li>
          ))}
        </ol>
        <button type="button" className="week__more" onClick={onCalendar}>
          <Icon name="i-calendar" />
          달력에서 모두 보기
        </button>
      </section>
    </aside>
  );
}

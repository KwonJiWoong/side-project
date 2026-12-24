'use client';

import { useRef, type KeyboardEvent } from 'react';
import { TIMES, type Time } from '@/lib/activities';

/* 쉬는 시간 탭 (탭 패턴: 방향키 · Home · End로 이동, 선택된 탭만 Tab 순서에 들어감) */
export default function TimeTabs({ time, onSelect }: { time: Time; onSelect: (t: Time) => void }) {
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});

  function onKeyDown(e: KeyboardEvent) {
    const index = TIMES.indexOf(time);
    const last = TIMES.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = TIMES[moves[e.key]];
    onSelect(next);
    refs.current[next]?.focus();
  }

  return (
    <div className="time-tabs" role="tablist" aria-label="쉬는 시간" onKeyDown={onKeyDown}>
      {TIMES.map((t) => (
        <button
          key={t}
          ref={(node) => { refs.current[t] = node; }}
          type="button"
          className="time-tabs__tab"
          role="tab"
          id={`tab${t}`}
          aria-selected={t === time}
          aria-controls="orderPanel"
          tabIndex={t === time ? 0 : -1}
          onClick={() => onSelect(t)}
        >
          <span className="time-tabs__num">{t}</span>분
        </button>
      ))}
    </div>
  );
}

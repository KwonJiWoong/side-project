'use client';

import type { ReactNode, Ref } from 'react';
import { Icon, StampMark } from '@/components/Icon';
import { DAY_NAMES, addDays, dayIndexOf, getMonday, toDateKey, weekRange } from '@/lib/date';
import type { Stamps } from '@/lib/menu';

interface Props {
  stamps: Stamps | null;        // null = 아직 불러오기 전 (빌드된 HTML에는 빈 칸만)
  newStampDate: string | null;  // 방금 찍은 날 (도장 찍히는 연출)
  isSharing: boolean;
  titleRef: Ref<HTMLHeadingElement>;
  onShare: () => void;
  children?: ReactNode;         // 홈 화면에 추가 안내
}

/* 이번 주 도장판 */
export default function StampBoard({ stamps, newStampDate, isSharing, titleRef, onShare, children }: Props) {
  const now = new Date();
  const monday = getMonday(now);
  const todayKey = toDateKey(now);
  const items = stamps?.items ?? [];
  const hasItems = items.length > 0;

  return (
    <section className="board" id="board" aria-labelledby="boardTitle">
      <h2 className="section-title" id="boardTitle" tabIndex={-1} ref={titleRef}>이번 주 도장판</h2>
      <p className="board__range" suppressHydrationWarning>{stamps ? weekRange(monday) : ''}</p>
      <ol className="board__days">
        {DAY_NAMES.map((name, i) => {
          const key = toDateKey(addDays(monday, i));
          const count = stamps ? items.filter((it) => it.date === key).length : 0;
          const isToday = Boolean(stamps) && key === todayKey;
          return (
            <li key={name} className="board__day" aria-current={isToday ? 'date' : undefined}>
              <span className="board__dayname">{name}</span>
              {count > 0 ? (
                <>
                  <StampMark className={`board__stamp${key === newStampDate ? ' board__stamp--new' : ''}`} />
                  <span className="board__count">{count}개</span>
                  <span className="sr-only"> 도장</span>
                </>
              ) : (
                <>
                  <span className="board__slot" />
                  <span className="sr-only">도장 없음</span>
                </>
              )}
              {isToday && <span className="board__today">오늘</span>}
            </li>
          );
        })}
      </ol>
      {!hasItems && <p className="board__empty">이번 주 첫 도장을 찍어 보세요</p>}
      {hasItems && (
        <>
          <h3 className="board__subtitle" id="boardListTitle">이번 주에 한 일 <span>({items.length}개)</span></h3>
          <ul className="board__list" aria-labelledby="boardListTitle">
            {items.slice().reverse().map((it, i) => (
              <li key={`${it.date}-${it.id}-${i}`} className="board__item">
                <span className="board__when">{DAY_NAMES[dayIndexOf(it.date)]} · {it.time}분</span>
                <span className="board__what">{it.title}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn--block board__share" onClick={onShare} disabled={isSharing}>
            <Icon name="share" /> 도장판 이미지로 공유
          </button>
        </>
      )}
      {children}
      <p className="board__note"><Icon name="info" /> 도장 기록은 이 기기 브라우저에만 저장돼요. 브라우저 데이터를 지우면 사라져요.</p>
    </section>
  );
}

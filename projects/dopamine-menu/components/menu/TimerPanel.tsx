'use client';

import type { Ref } from 'react';
import { Icon } from '@/components/Icon';
import { formatClock, formatHour } from '@/lib/date';
import type { Timer } from '@/lib/menu';

interface Props {
  timer: Timer;
  now: number;
  titleRef: Ref<HTMLHeadingElement>;
  onStamp: () => void;
  onQuit: () => void;
}

/* 타이머 (시작 시각을 저장해 두고 지금 시각과의 차이로 계산 — 화면을 꺼도 정확) */
export default function TimerPanel({ timer, now, titleRef, onStamp, onQuit }: Props) {
  const remaining = timer.isDone ? 0 : timer.startAt + timer.duration - now;
  const percent = Math.round(Math.min(Math.max(1 - remaining / timer.duration, 0), 1) * 100);

  return (
    <section className="timer" id="timer" aria-labelledby="timerTitle">
      <h2 className="section-title" id="timerTitle" tabIndex={-1} ref={titleRef}>
        {timer.isDone ? '다 했어요!' : '지금 하는 중이에요'}
      </h2>
      <article className="timer__card" aria-labelledby="timerWhat">
        <h3 className="timer__what" id="timerWhat">{timer.title}</h3>
        <p className="timer__desc">{timer.desc}</p>
        <p className="timer__clock" role="timer" aria-label="남은 시간"><span>{formatClock(remaining)}</span></p>
        <progress className="timer__progress" max={100} value={percent} aria-label="지난 시간">{percent}%</progress>
        {!timer.isDone && <p className="timer__end">{timer.time}분 · 끝나는 시각 {formatHour(timer.startAt + timer.duration)}</p>}
        {timer.isDone && <p className="timer__done"><Icon name="check" /> 시간이 다 됐어요. 잘하셨어요!</p>}
      </article>
      <div className="timer__actions">
        <button type="button" className="btn btn--primary btn--block" onClick={onStamp}><Icon name="stamp" /> 다 했어요, 도장 찍기</button>
        <button type="button" className="btn btn--block" onClick={onQuit}><Icon name="back" /> 그만하기</button>
      </div>
    </section>
  );
}

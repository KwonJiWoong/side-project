'use client';

import type { Ref } from 'react';
import { categoryLabel, type Activity } from '@/lib/activities';

interface Props {
  pick: Activity | null;
  spinKey: number;            // [다른 거]를 누를 때마다 바뀌어 회전 연출을 다시 시작
  isInstant: boolean;         // 처음 불러올 때는 뒤집기 연출 없이 바로 보여 줌
  titleRef: Ref<HTMLHeadingElement>;
}

/* 추천 카드: 앞면(?) ↔ 뒷면(뽑힌 딴짓) */
export default function Ticket({ pick, spinKey, isInstant, titleRef }: Props) {
  const isFlipped = Boolean(pick);
  const meta = pick
    ? `${categoryLabel(pick.category)} · ${pick.time}분${pick.place === 'out' && pick.category !== 'outside' ? ' · 밖에서' : ''}`
    : '';

  return (
    <div className="ticket" data-flipped={String(isFlipped)} data-instant={isInstant ? 'true' : undefined}>
      <div key={spinKey} className={`ticket__inner${spinKey > 0 ? ' ticket__inner--spin' : ''}`}>
        <div className="ticket__face ticket__face--front" aria-hidden={isFlipped} inert={isFlipped}>
          <p className="ticket__mark" aria-hidden="true">?</p>
          <p className="sr-only">아직 뽑지 않았어요.</p>
        </div>
        <article className="ticket__face ticket__face--back" aria-labelledby="ticketTitle" aria-hidden={!isFlipped} inert={!isFlipped}>
          <p className="ticket__meta">{meta}</p>
          <h3 className="ticket__title" id="ticketTitle" tabIndex={-1} ref={titleRef}>{pick?.title}</h3>
          <p className="ticket__desc">{pick?.desc}</p>
        </article>
      </div>
    </div>
  );
}

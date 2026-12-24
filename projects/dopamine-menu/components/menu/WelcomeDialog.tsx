'use client';

import { useEffect, useRef, useState } from 'react';
import { BrandMark, Icon, StampMark } from '@/components/Icon';

const PAGES = [
  { head: '또 숏폼 열려고 했죠?', text: '괜찮아요. 손이 먼저 가는 건 누구나 그래요.', visual: 'mark' },
  { head: '딱 1번만 뽑아 보세요', text: '숏폼 대신 할 짧은 딴짓 하나를 메뉴판에서 골라 드려요.' },
  { head: '시간이랑 장소만 고르면 돼요', text: '5분·15분·30분, 집 안에서 또는 밖에 나가서. 폰 없이 할 수 있는 것만 담아 뒀어요.' },
  { head: '바꾸기는 하루 3번까지', text: '고르는 데 오래 걸리면 그것도 폰을 보는 시간이 되니까요.' },
  { head: '다 하면 도장 꾹', text: '이번 주 도장판을 채워 보세요. 가입 없이, 기록은 이 기기에만 남아요.', visual: 'stamp' }
] as const;
const CHAR_MS = 60; // 제목 한 글자가 써지는 시간

/* 첫 방문 소개 (화면 전체 dialog). 제목이 한 글자씩 써지고, 다 써진 뒤 설명이 나타남.
 * 움직임 줄이기 설정이면 바로 다 보여 줌 */
export default function WelcomeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(0);
  const frameRef = useRef(0);
  const last = PAGES.length - 1;
  const head = PAGES[page].head;
  const isReady = count >= head.length;

  // 열고 닫기
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (open && !dialog.open) {
      setPage(0);
      setCount(0);
      dialog.showModal();
      labelRef.current?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 제목 타이핑
  useEffect(() => {
    if (!open) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(head.length);
      return;
    }
    setCount(0);
    const startAt = performance.now();
    const step = (now: number) => {
      const n = Math.min(head.length, Math.floor((now - startAt) / CHAR_MS));
      setCount(n);
      if (n < head.length) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [open, page, head]);

  function onNext() {
    if (!isReady) {                                    // 쓰는 중이면 먼저 다 보여 줌
      cancelAnimationFrame(frameRef.current);
      setCount(head.length);
      return;
    }
    if (page === last) dialogRef.current?.close();
    else { setCount(0); setPage(page + 1); }
  }

  return (
    <dialog className="welcome" ref={dialogRef} aria-labelledby="introLabel" onClose={onClose}>
      <div className="welcome__inner">
        <div className="welcome__top">
          <p className="welcome__brand" id="introLabel" tabIndex={-1} ref={labelRef}><BrandMark className="ico welcome__logo" /> 도파민 메뉴판 소개</p>
          <button type="button" className="welcome__skip" onClick={() => dialogRef.current?.close()}>건너뛰기</button>
        </div>

        <div className="welcome__pages">
          {PAGES.map((p, i) => (
            <section key={p.head} className="welcome__page" hidden={i !== page} data-ready={i === page ? String(isReady) : undefined}>
              {'visual' in p && p.visual === 'mark' && <p className="welcome__mark" aria-hidden="true">?</p>}
              {'visual' in p && p.visual === 'stamp' && <StampMark className="welcome__stamp" />}
              <h2 className="welcome__head">
                <span className="sr-only">{p.head}</span>
                <span aria-hidden="true">
                  <span className="welcome__typed">{i === page ? p.head.slice(0, count) : p.head}</span>
                  <span className="welcome__rest">{i === page ? p.head.slice(count) : ''}</span>
                </span>
              </h2>
              <p className="welcome__text">{p.text}</p>
            </section>
          ))}
        </div>

        <div className="welcome__bottom">
          <p className="sr-only" aria-live="polite">{open ? `${page + 1}/${last + 1}. ${head} ${PAGES[page].text}` : ''}</p>
          <ol className="welcome__dots" aria-hidden="true">
            {PAGES.map((p, i) => <li key={p.head} className="welcome__dot" data-on={String(i === page)} />)}
          </ol>
          <button type="button" className="btn btn--primary btn--block" onClick={onNext}>
            <span>{page === last ? '메뉴판 열기' : '다음'}</span> <Icon name="next" />
          </button>
        </div>
      </div>
    </dialog>
  );
}

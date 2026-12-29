'use client';
// ===== 쌓기 화면: 요소를 만들고 game.ts를 시작 · 정리 =====
import { useEffect, useRef, useState } from 'react';

export default function Game() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let stop: (() => void) | undefined;
    let gone = false;
    import('@/game/game')
      .then((m) => m.startGame(root))
      .then((s) => { if (gone) s(); else stop = s; })
      .catch((err) => { console.error(err); setFailed(true); });
    return () => { gone = true; stop?.(); };
  }, []);

  return (
    <div className="game" ref={rootRef}>
      <canvas className="game__canvas" data-el="canvas" aria-label="돌탑을 쌓는 계곡 화면" />

      <div className="game__note">
        <h1 className="game__title" data-el="day">오늘의 돌</h1>
        <span className="game__count" data-el="count" aria-live="polite">돌을 집어 바위 가운데에 올려 보세요</span>
        <span className="game__hint" data-el="hint" />
      </div>
      <p className="game__stand" data-el="stand" role="status">3초 버텼어요. 여기서 계곡에 남길 수 있어요</p>
      <div className="game__meter" data-el="meter" aria-hidden="true" />
      <p className="game__msg" data-el="msg" role="status">
        {failed ? '계곡을 불러오지 못했어요. 새로 고침해 보세요.' : '계곡을 준비하고 있어요'}
      </p>
      <p className="game__tip" data-el="tip" />

      <div className="game__tools" data-el="tools">
        <button type="button" className="game__btn game__btn--menu" data-el="menu" aria-expanded="false">메뉴</button>
        <button type="button" className="game__btn" data-el="again">다시 놓기</button>
        <button type="button" className="game__btn" data-el="other">다른 돌</button>
        <button type="button" className="game__btn" data-el="sound">소리 켜기</button>
        <button type="button" className="game__btn" data-el="mode" />
        <button type="button" className="game__btn" data-el="move" />
      </div>

      <div className="game__ring" data-el="ring">
        <div className="game__knob" data-el="knob" role="img" aria-label="끌어서 돌 돌리기">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3" /><path d="M18 3v4h-4" /><path d="M20 12a8 8 0 0 1-14 5.3" /><path d="M6 21v-4h4" /></svg>
        </div>
        <div className="game__knob game__knob--tilt" data-el="tilt" role="img" aria-label="끌어서 돌 앞뒤로 기울이기">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18" /><path d="M7 8l5-5 5 5" /><path d="M7 16l5 5 5-5" /></svg>
        </div>
      </div>

      <div className="game__hand">
        <button type="button" className="game__btn game__btn--drop" data-el="drop" disabled>내려놓기</button>
      </div>
    </div>
  );
}

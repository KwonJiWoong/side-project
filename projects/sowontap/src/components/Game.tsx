'use client';
// ===== 쌓기 화면: 요소를 만들고 game.ts를 시작 · 정리 =====
import { useEffect, useRef, useState } from 'react';

// 소원 종류 (game.ts의 KINDS와 같은 순서)
const KIND_LIST = [['health', '건강'], ['pass', '합격'], ['family', '가족'], ['love', '사랑'], ['work', '일'], ['just', '그냥']] as const;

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
    <div className="game" ref={rootRef} data-sky="night">
      <canvas className="game__canvas" data-el="canvas" aria-label="등불이 켜진 밤 계곡. 바위 위에 돌을 쌓아요" />

      <h1 className="game__brand" data-el="brand">소원탑</h1>

      <div className="game__note">
        <p className="game__title" data-el="day">오늘의 돌</p>
        <span className="game__count" data-el="count" aria-live="polite">돌을 집어 바위 가운데에 올려 보세요</span>
        <span className="game__hint" data-el="hint" />
        <span className="game__live" data-el="live" aria-live="polite" />
      </div>
      <p className="game__stand" data-el="stand" role="status" />
      <button type="button" className="game__btn game__btn--drop game__leave" data-el="leave" hidden>계곡에 남기기</button>

      {/* 남긴 탑을 눌렀을 때: 날짜 · 소원 종류 · 적어 둔 소원 (나만 봄) */}
      <div className="game__card" data-el="card" hidden>
        <p className="game__card-head" data-el="cardhead" />
        <p className="game__card-wish" data-el="cardwish" />
        <div className="game__card-actions">
          <button type="button" className="game__btn" data-el="cardclose">닫기</button>
          <button type="button" className="game__btn game__btn--drop" data-el="cardplay" hidden>쌓는 모습 보기</button>
        </div>
      </div>

      <dialog className="wish" data-el="wish" aria-labelledby="wish-title">
        <form className="wish__form" data-el="wishform">
          <h2 className="wish__title" id="wish-title">어떤 소원을 빌까요?</h2>
          <p className="wish__help">탑 하나에 소원을 세 개까지 빌 수 있어요.</p>
          {[0, 1, 2].map((n) => (
            <div className="wish__row" data-el="wishrow" key={n} hidden={n > 0}>
              <fieldset className="wish__kinds">
                <legend className="wish__legend">{['첫 번째 소원', '두 번째 소원', '세 번째 소원'][n]}</legend>
                {KIND_LIST.map(([value, label], i) => (
                  <label className="wish__kind" key={value}>
                    <input type="radio" name={`kind${n}`} value={value} defaultChecked={i === KIND_LIST.length - 1} />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
              <label className="wish__label" htmlFor={`wish-text-${n}`}>소원 적기 <span>(안 적어도 돼요)</span></label>
              <textarea className="wish__text" id={`wish-text-${n}`} name={`wish${n}`} rows={2} maxLength={60} />
            </div>
          ))}
          <button type="button" className="game__btn wish__more" data-el="wishmore">소원 하나 더 빌기</button>
          <p className="wish__help" data-el="wishreplace" hidden>오늘 남긴 탑이 있어요. 이 탑으로 바꿔요.</p>
          <p className="wish__help">소원 글은 이 기기에만 남아요. 브라우저 기록을 지우면 사라져요. 탑의 모양과 소원의 종류는 계곡에 30일 동안 보여요.</p>
          <div className="wish__actions">
            <button type="button" className="game__btn" data-el="wishcancel">돌아가기</button>
            <button type="submit" className="game__btn game__btn--drop">등불 켜기</button>
          </div>
        </form>
      </dialog>
      {/* 아이폰 사파리에서만: 일주일쯤 안 들르면 저장이 지워져서, 남기기 전에 홈 화면에 추가하는 법을 알려 줘요 */}
      <dialog className="wish" data-el="keep" aria-labelledby="keep-title">
        <div className="wish__form">
          <h2 className="wish__title" id="keep-title">남긴 탑을 오래 두려면</h2>
          <p>아이폰 사파리는 일주일쯤 들르지 않으면 이 기기에 남긴 탑과 소원을 지워요. 홈 화면에 추가해 두면 이렇게 지워지지 않아요.</p>
          <ol className="wish__steps">
            <li>사파리 아래쪽의 공유 버튼을 눌러요</li>
            <li>&lsquo;홈 화면에 추가&rsquo;를 골라요</li>
            <li>홈 화면의 소원탑으로 들어와서 탑을 남겨요</li>
          </ol>
          <p className="wish__help">홈 화면의 소원탑은 사파리와 따로 저장돼요. 사파리에 남긴 탑은 옮겨지지 않아요.</p>
          <div className="wish__actions">
            <button type="button" className="game__btn" data-el="keepclose">닫기</button>
            <button type="button" className="game__btn game__btn--drop" data-el="keepgo" hidden>여기에 남기기</button>
          </div>
        </div>
      </dialog>
      <div className="game__meter" data-el="meter" aria-hidden="true" />
      <p className="game__msg" data-el="msg" role="status">
        {failed ? '이 브라우저에서는 계곡을 그리지 못했어요. 다른 브라우저나 기기에서 열어 보세요.' : '계곡을 준비하고 있어요'}
      </p>
      <p className="game__tip" data-el="tip" />

      <div className="game__tools" data-el="tools">
        <button type="button" className="game__btn game__btn--menu" data-el="menu" aria-expanded="false">메뉴</button>
        <button type="button" className="game__btn" data-el="again">다시 놓기</button>
        <button type="button" className="game__btn" data-el="other">다른 돌</button>
        <button type="button" className="game__btn" data-el="sound">소리 켜기</button>
        <button type="button" className="game__btn" data-el="mode" />
        <button type="button" className="game__btn" data-el="move" />
        <button type="button" className="game__btn" data-el="keepopen" hidden>홈 화면에 추가</button>
        <button type="button" className="game__btn" data-el="wipe" hidden>계곡에 올린 내 탑 지우기</button>
        <a className="game__btn game__link" href="/privacy/">처리방침</a>
      </div>

      <div className="game__ring" data-el="ring">
        <div className="game__knob" data-el="knob" role="img" aria-label="끌어서 돌 돌리기">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3" /><path d="M18 3v4h-4" /><path d="M20 12a8 8 0 0 1-14 5.3" /><path d="M6 21v-4h4" /></svg>
        </div>
        <div className="game__knob game__knob--tilt" data-el="tilt" role="img" aria-label="끌어서 돌 앞뒤로 기울이기">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18" /><path d="M7 8l5-5 5 5" /><path d="M7 16l5 5 5-5" /></svg>
        </div>
      </div>

      {/* PC: 자판 안내판. 누른 키에 불이 켜지고, 마우스로 눌러도 같은 일을 함 */}
      <div className="game__keys idle" data-el="keys">
        <p className="game__keys-note" data-el="keysnote">돌을 집으면 쓸 수 있어요</p>
        <button type="button" className="game__key" data-k="KeyQ"><b>Q</b><span>↺ 돌리기</span></button>
        <button type="button" className="game__key" data-k="KeyW"><b>W</b><span>안쪽</span></button>
        <button type="button" className="game__key" data-k="KeyE"><b>E</b><span>돌리기 ↻</span></button>
        <i />
        <button type="button" className="game__key" data-k="KeyR"><b>R</b><span>뒤로 눕히기</span></button>
        <button type="button" className="game__key" data-k="KeyA"><b>A</b><span>왼쪽</span></button>
        <button type="button" className="game__key" data-k="KeyS"><b>S</b><span>내 쪽</span></button>
        <button type="button" className="game__key" data-k="KeyD"><b>D</b><span>오른쪽</span></button>
        <i />
        <button type="button" className="game__key" data-k="KeyF"><b>F</b><span>앞으로 눕히기</span></button>
        <button type="button" className="game__key game__key--wide" data-k="Space"><b>스페이스</b><span>내려놓기</span></button>
        <i />
        <button type="button" className="game__key" data-k="KeyZ" data-also="KeyC"><b>Z C</b><span>팽이처럼</span></button>
      </div>
      {/* 집은 돌 둘레의 방향 표시 (위치는 game.ts가 맞춤) */}
      <div className="game__dirs" data-el="dirs" aria-hidden="true">
        <span className="game__dir" data-k="KeyW"><i />W</span>
        <span className="game__dir" data-k="KeyA"><i />A</span>
        <span className="game__dir" data-k="KeyS"><i />S</span>
        <span className="game__dir" data-k="KeyD"><i />D</span>
        <span className="game__dir" data-k="KeyQ">Q</span>
        <span className="game__dir" data-k="KeyE">E</span>
      </div>

      <div className="game__hand">
        <button type="button" className="game__btn game__btn--drop" data-el="drop" disabled>내려놓기</button>
      </div>
    </div>
  );
}

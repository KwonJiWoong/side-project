'use client';
// ===== 쌓기 화면: 요소를 만들고 game.ts를 시작 · 정리 =====
import { useEffect, useRef, useState } from 'react';
import DonateCard, { DONATE_TEXT, DONATE_URL } from './DonateCard';

// 소원 종류 (game.ts의 KINDS와 같은 순서)
// 메뉴 아이콘 (24x24 선 그림). 이모지 대신 직접 그린 것을 써요
const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  again: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>',
  other: '<path d="M3.5 15.5l2-4 5-1.5 4 2 .5 4-3.5 2.5h-5z"/><path d="M13 9l1.5-3.5 4-.5 2.5 3-1 3.5-3 .5"/>',
  sound: '<path d="M4 10v4h3l4 3.5v-11L7 10z"/><path d="M15 9.5a3.5 3.5 0 0 1 0 5"/><path d="M17.5 7a7 7 0 0 1 0 10"/>',
  heart: '<path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',
  more: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  mode: '<path d="M12 4v10M8 10.5l4 4 4-4M5 19h14"/>',
  move: '<path d="M12 3v18M3 12h18M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5"/>',
  keepopen: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
  wipe: '<path d="M5 7h14M9.5 7V5h5v2M7 7l.8 12h8.4L17 7M10.5 10.5v5M13.5 10.5v5"/>',
  about: '<circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8v.4" />',
  privacy: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/>',
} as const;
function Ico({ d }: { d: string }) {
  return <svg className="game__ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: d }} />;
}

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
      {/* 응원하기: 메뉴의 [응원하기]로만 열어요. 탑을 남긴 뒤에는 권하지 않아요. 후원해도 받는 것은 없어요 */}
      <dialog className="wish" data-el="donate" aria-labelledby="donate-title">
        <div className="wish__form">
          <h2 className="wish__title" id="donate-title">소원탑 응원하기</h2>
          <p>{DONATE_TEXT}</p>
          <DonateCard />
          <p className="wish__help">폰 카메라로 QR을 찍거나, 아래 단추를 눌러요. 송금은 카카오페이에서 이뤄져요.</p>
          <div className="wish__actions">
            <button type="button" className="game__btn" data-el="donateclose">닫기</button>
            <a className="game__btn game__btn--drop game__link" href={DONATE_URL} target="_blank" rel="noopener noreferrer" data-el="donatego">카카오페이 열기<span className="sr-only"> (새 창)</span></a>
          </div>
        </div>
      </dialog>
      {/* 조작 설정: 한 번 정하면 잘 안 바꾸는 것과, 잘못 누르면 안 되는 것을 메뉴에서 한 단계 안에 둬요 */}
      <dialog className="wish wish--set" data-el="settings" aria-labelledby="settings-title">
        <div className="wish__form">
          <h2 className="wish__title" id="settings-title">조작 설정</h2>
          <fieldset className="wish__row">
            <legend className="wish__legend">돌을 놓을 때</legend>
            <div className="wish__kinds">
              <label className="wish__kind"><input type="radio" name="set-hold" value="button" /><span>버튼으로</span></label>
              <label className="wish__kind"><input type="radio" name="set-hold" value="release" /><span>손 떼면</span></label>
            </div>
          </fieldset>
          <fieldset className="wish__row">
            <legend className="wish__legend">돌을 옮길 때</legend>
            <div className="wish__kinds">
              <label className="wish__kind"><input type="radio" name="set-move" value="ground" /><span>바닥 따라</span></label>
              <label className="wish__kind"><input type="radio" name="set-move" value="free" /><span>자유롭게</span></label>
            </div>
          </fieldset>
          <div className="wish__row wish__row--tools" data-el="settools" hidden>
            <button type="button" className="game__btn" data-el="keepopen" hidden>홈 화면에 추가</button>
            <button type="button" className="game__btn" data-el="wipe" hidden>계곡에 올린 내 탑 지우기</button>
          </div>
          <div className="wish__actions">
            <button type="button" className="game__btn game__btn--drop" data-el="setclose">닫기</button>
          </div>
        </div>
      </dialog>
      {/* 남긴 뒤: 내 탑 그림(높이·돌 개수·날짜)을 만들어 자랑할 수 있어요. 소원 글은 그림에 넣지 않아요 */}
      <dialog className="wish" data-el="brag" aria-labelledby="brag-title">
        <div className="wish__form">
          <h2 className="wish__title" id="brag-title" data-el="bragtitle">탑을 남겼어요</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="wish__shot" data-el="bragimg" alt="내가 쌓은 탑과 높이가 담긴 그림" width={1080} height={1350} />
          <p className="wish__help">그림에는 탑 모습, 높이, 돌 개수, 날짜만 들어가요. 소원 글은 들어가지 않아요.</p>
          <div className="wish__actions">
            <button type="button" className="game__btn" data-el="bragclose">닫기</button>
            <button type="button" className="game__btn game__btn--drop" data-el="bragshare">자랑하기</button>
          </div>
        </div>
      </dialog>
      <div className="game__meter" data-el="meter" aria-hidden="true" />
      <p className="game__msg" data-el="msg" role="status">
        {failed ? '이 브라우저에서는 계곡을 그리지 못했어요. 다른 브라우저나 기기에서 열어 보세요.' : '계곡을 준비하고 있어요'}
      </p>
      <p className="game__tip" data-el="tip" />

      {/* 오른쪽 위 메뉴: 여섯 가지만 둬요. 후원은 탑을 남긴 뒤에 권하지 않고, 메뉴 끝에 [응원하기]로만 둬요. 조작 방식·내 탑 지우기는 [조작 설정] 창에, 처리방침·약관은 소개 페이지에. 폰에서는 [메뉴] 하나로 접어요 */}
      <div className="game__tools" data-el="tools">
        <button type="button" className="game__btn game__btn--menu" data-el="menu" aria-expanded="false"><Ico d={ICONS.menu} /><span data-el="menutext">메뉴</span></button>
        <div className="game__dock">
          <button type="button" className="game__btn" data-el="again"><Ico d={ICONS.again} /><span>다시 놓기</span></button>
          <button type="button" className="game__btn" data-el="other"><Ico d={ICONS.other} /><span>다른 돌</span></button>
          <button type="button" className="game__btn" data-el="sound"><Ico d={ICONS.sound} /><span data-el="soundtext">소리 켜기</span></button>
          <button type="button" className="game__btn" data-el="more"><Ico d={ICONS.more} /><span>조작 설정</span></button>
          <a className="game__btn game__link" href="/about/"><Ico d={ICONS.about} /><span>소개</span></a>
          <button type="button" className="game__btn" data-el="donateopen"><Ico d={ICONS.heart} /><span>응원하기</span></button>
        </div>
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

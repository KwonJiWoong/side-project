/* 아이콘: Sprite.tsx의 <symbol>을 이름으로 불러 씀. 항상 글자 라벨과 같이 쓴다 */
export type IconName =
  | 'draw' | 'next' | 'check' | 'change' | 'back' | 'stamp' | 'retry' | 'alert' | 'share' | 'info'
  | 'guide' | 'list' | 'book' | 'question' | 'heart' | 'lock' | 'news' | 'mail'
  | 'insta' | 'youtube' | 'menu' | 'close';

export function Icon({ name, className = 'ico' }: { name: IconName; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}

/* 로고: 테이블 위 메뉴판 + 고른 한 줄 (public/images/favicon.svg와 같은 모양, 다크 모드는 색 토큰을 따름) */
export function BrandMark({ className = 'ico' }: { className?: string }) {
  return (
    <svg className={className} viewBox="140 132 744 744" aria-hidden="true" focusable="false">
      <path className="brand__card" d="M330 205H694Q752 205 756 263L784 735Q787 790 732 790H292Q237 790 240 735L268 263Q272 205 330 205Z" stroke="currentColor" strokeWidth="44" strokeLinejoin="round" />
      <path d="M172 802H852M370 352H654M370 668H654" fill="none" stroke="currentColor" strokeWidth="44" strokeLinecap="round" />
      <rect x="312" y="430" width="400" height="164" rx="82" fill="currentColor" />
      <path className="brand__check" d="M366 514L396 543L442 494M492 514H652" fill="none" strokeWidth="38" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 완료 도장 */
export function StampMark({ className = 'ico' }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href="#s-done" />
    </svg>
  );
}

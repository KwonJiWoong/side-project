/* 아이콘: Sprite.tsx의 <symbol>을 이름으로 불러 씀. 항상 글자 라벨과 같이 쓴다 */
export type IconName =
  | 'draw' | 'next' | 'check' | 'change' | 'back' | 'stamp' | 'retry' | 'alert' | 'share' | 'info'
  | 'guide' | 'list' | 'book' | 'question' | 'heart' | 'lock' | 'news' | 'mail'
  | 'insta' | 'youtube';

export function Icon({ name, className = 'ico' }: { name: IconName; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}

/* 로고 · 완료 도장 */
export function StampMark({ className = 'ico' }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href="#s-done" />
    </svg>
  );
}

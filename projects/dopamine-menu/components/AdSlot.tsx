/* 광고 자리 (승인 전에는 숨김). 실제 광고는 public/js/ads.js가 data-ad 이름으로 찾아 넣는다 */
export default function AdSlot({ name, className = 'ad' }: { name: 'bottom' | 'list' | 'article'; className?: string }) {
  return (
    <aside className={className} data-ad={name} aria-label="광고" hidden>
      <p className="ad__label">광고</p>
      <div className="ad__box" />
    </aside>
  );
}

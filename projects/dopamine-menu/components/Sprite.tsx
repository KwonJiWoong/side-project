/* 아이콘 모음 (모든 페이지 맨 위에 한 번) */
const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export default function Sprite() {
  return (
    <svg className="sprite" aria-hidden="true" focusable="false">
      <symbol id="i-draw" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" strokeWidth="2.2" x="4" y="4" width="16" height="16" rx="3" /><circle fill="currentColor" cx="9" cy="9" r="1.6" /><circle fill="currentColor" cx="15" cy="15" r="1.6" /><circle fill="currentColor" cx="15" cy="9" r="1.6" /><circle fill="currentColor" cx="9" cy="15" r="1.6" /></symbol>
      <symbol id="i-next" viewBox="0 0 24 24"><path {...line} strokeWidth="2.2" d="M5 12h14M13 6l6 6-6 6" /></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><path {...line} strokeWidth="2.8" d="m5 12.5 4.5 4.5L19 7.5" /></symbol>
      <symbol id="i-change" viewBox="0 0 24 24"><path {...line} strokeWidth="2.2" d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5" /></symbol>
      <symbol id="i-back" viewBox="0 0 24 24"><path {...line} strokeWidth="2.2" d="M4 9h11a5 5 0 0 1 0 10H9" /><path {...line} strokeWidth="2.2" d="m8 5-4 4 4 4" /></symbol>
      <symbol id="i-stamp" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" d="M9.5 3.5h5v4.5l2 4h-9l2-4zM5 12h14v4H5zM4 20h16" /></symbol>
      <symbol id="i-retry" viewBox="0 0 24 24"><path {...line} strokeWidth="2.2" d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4h-4" /></symbol>
      <symbol id="i-alert" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" d="M12 3 2 20h20z" /><path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" d="M12 10v4.5M12 17.5v.5" /></symbol>
      <symbol id="i-share" viewBox="0 0 24 24"><path {...line} strokeWidth="2.2" d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></symbol>
      <symbol id="i-info" viewBox="0 0 24 24"><circle fill="none" stroke="currentColor" strokeWidth="2.2" cx="12" cy="12" r="8.5" /><path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" d="M12 11v5.5M12 7.5v.5" /></symbol>
      {/* 완료 도장 · 로고 */}
      <symbol id="s-done" viewBox="0 0 64 64"><circle fill="none" stroke="currentColor" strokeWidth="3.5" cx="32" cy="32" r="28" /><circle fill="none" stroke="currentColor" strokeWidth="1.6" cx="32" cy="32" r="22.5" /><path {...line} strokeWidth="5" d="m20 33 8 8 16-17" /></symbol>
    </svg>
  );
}

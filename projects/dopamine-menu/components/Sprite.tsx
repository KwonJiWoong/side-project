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
      {/* 안내 창구 아이콘 */}
      <symbol id="i-guide" viewBox="0 0 24 24"><path {...line} strokeWidth="2" d="M6 3.5h9l3.5 3.5V20.5H6zM9.5 11h6M9.5 15h6" /></symbol>
      <symbol id="i-list" viewBox="0 0 24 24"><path {...line} strokeWidth="2" d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></symbol>
      <symbol id="i-book" viewBox="0 0 24 24"><path {...line} strokeWidth="2" d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h11M9 8.5h6" /></symbol>
      <symbol id="i-question" viewBox="0 0 24 24"><circle fill="none" stroke="currentColor" strokeWidth="2" cx="12" cy="12" r="8.5" /><path {...line} strokeWidth="2" d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.3M12 17h.01" /></symbol>
      <symbol id="i-heart" viewBox="0 0 24 24"><path {...line} strokeWidth="2" d="M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z" /></symbol>
      <symbol id="i-lock" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" strokeWidth="2" x="5" y="10.5" width="14" height="10" rx="2" /><path {...line} strokeWidth="2" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></symbol>
      <symbol id="i-news" viewBox="0 0 24 24"><path {...line} strokeWidth="2" d="M4 10v4h3l6 4.5V5.5L7 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" /></symbol>
      <symbol id="i-insta" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" strokeWidth="2" x="3.5" y="3.5" width="17" height="17" rx="5" /><circle fill="none" stroke="currentColor" strokeWidth="2" cx="12" cy="12" r="4" /><circle fill="currentColor" cx="17" cy="7" r="1.2" /></symbol>
      <symbol id="i-youtube" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" x="2.5" y="5.5" width="19" height="13" rx="4" /><path fill="currentColor" d="M10 9v6l5.2-3z" /></symbol>
      <symbol id="i-menu" viewBox="0 0 24 24"><path {...line} strokeWidth="2.2" d="M4 6.5h16M4 12h16M4 17.5h16" /></symbol>
      <symbol id="i-close" viewBox="0 0 24 24"><path {...line} strokeWidth="2.4" d="m6 6 12 12M18 6 6 18" /></symbol>
      <symbol id="i-mail" viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" strokeWidth="2" x="3.5" y="5.5" width="17" height="13" rx="2" /><path {...line} strokeWidth="2" d="m4 7 8 6 8-6" /></symbol>
      {/* 완료 도장 · 로고 */}
      <symbol id="s-done" viewBox="0 0 64 64"><circle fill="none" stroke="currentColor" strokeWidth="3.5" cx="32" cy="32" r="28" /><circle fill="none" stroke="currentColor" strokeWidth="1.6" cx="32" cy="32" r="22.5" /><path {...line} strokeWidth="5" d="m20 33 8 8 16-17" /></symbol>
    </svg>
  );
}

import { useEffect, useRef } from 'react';
import { menuHtml, initMenu } from '../lib/menu.js';

/* 모바일 [메뉴] 버튼 + 전체 메뉴 (글 페이지와 같은 마크업) */
export default function MobileMenu({ current, onTab }) {
  const ref = useRef(null);
  const tabRef = useRef(onTab);
  tabRef.current = onTab;
  useEffect(() => initMenu(ref.current, (tab) => tabRef.current(tab)), [current]);
  return <div className="menu-root" ref={ref} dangerouslySetInnerHTML={{ __html: menuHtml(current) }} />;
}

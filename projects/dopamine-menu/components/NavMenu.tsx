'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { NAV } from '@/lib/site';

/* 주소 비교용: /list 와 /list.html, /index.html 과 / 를 같게 봄 */
const norm = (p: string) => p.replace(/(index)?\.html$/, '').replace(/\/$/, '') || '/';

/* 헤더 [메뉴]: 누르면 아래로 전체 메뉴가 열림. Esc·바깥 누르기로 닫히고, 지금 페이지는 aria-current */
export default function NavMenu() {
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState('');
  const btnRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => setPath(norm(window.location.pathname)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <div className="navmenu" ref={boxRef}>
      <button
        ref={btnRef}
        type="button"
        className="navmenu__btn"
        aria-expanded={open}
        aria-controls="navMenu"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? 'close' : 'menu'} className="ico navmenu__ico" />
        {open ? '닫기' : '메뉴'}
      </button>
      <nav className="navmenu__panel" id="navMenu" aria-label="전체 메뉴" hidden={!open}>
        <ul className="navmenu__list">
          <li>
            <a className="navmenu__link" href="/" aria-current={path === '/' ? 'page' : undefined}>
              <Icon name="draw" className="ico navmenu__ico" />
              처음 화면 (딴짓 뽑기)
            </a>
          </li>
          {NAV.map((n) => (
            <li key={n.href}>
              <a className="navmenu__link" href={n.href} aria-current={path === norm(n.href) ? 'page' : undefined}>
                <Icon name={n.icon} className="ico navmenu__ico" />
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

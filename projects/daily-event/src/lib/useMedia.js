import { useEffect, useState } from 'react';

/* 미디어 쿼리가 맞는지 (창 크기 · 확대가 바뀌면 다시 계산) */
export default function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

/* PC 화면 (1024px 이상 · 브라우저 200% 확대 시에는 모바일 화면으로) */
export const DESK_QUERY = '(min-width: 1024px)';

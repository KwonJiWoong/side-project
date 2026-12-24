/* 주요 메뉴 — PC 헤더 탭(React 화면 + 글 페이지)이 같이 씀 */
export const NAV = [
  { id: 'today', label: '오늘의 초대장', href: './', icon: 'i-mail' },
  { id: 'calendar', label: '이벤트 달력', href: './?tab=calendar', icon: 'i-calendar' },
  { id: 'guide', label: '이용 방법', href: './guide.html' },
  { id: 'events', label: '이벤트 모음', href: './events.html' },
  { id: 'faq', label: '자주 묻는 질문', href: './faq.html' },
  { id: 'stories', label: '읽을거리', href: './stories.html' }
];

/* 한 페이지 안에서 화면만 바꾸는 탭 (오늘 · 달력) */
export const APP_TABS = ['today', 'calendar'];

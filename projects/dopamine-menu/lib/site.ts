/* 사이트 공통 값 */
export const SITE_URL = 'https://phonedownplz.com/';
export const SITE_NAME = '도파민 메뉴판';
export const OG_IMAGE = `${SITE_URL}images/og-image.png`;
export const CONTACT_EMAIL = 'kjwworks92@naver.com';

/* 공식 SNS 계정 (푸터 링크 · 구조화 데이터 sameAs) */
export const SOCIAL = [
  { name: '인스타그램', icon: 'insta', url: 'https://www.instagram.com/phonedownplz/' },
  { name: '유튜브', icon: 'youtube', url: 'https://www.youtube.com/channel/UCaxSgnM7nz2xnAELlnmgt0Q' }
] as const;
export const SAME_AS = SOCIAL.map((s) => s.url);

/* 주소는 지금처럼 .html로 끝나게 둔다 (검색엔진에 이미 제출한 주소) */
export const PATHS = {
  home: '/',
  list: '/list.html',
  guides: '/guides.html',
  guide: '/guide.html',
  faq: '/faq.html',
  news: '/news.html',
  about: '/about.html',
  privacy: '/privacy.html'
} as const;

export const pageUrl = (path: string) => (path === '/' ? SITE_URL : `${SITE_URL}${path.replace(/^\//, '')}`);

/* 전체 메뉴 (헤더 [메뉴] · 푸터 안내 창구가 같은 목록·순서를 씀) */
export const NAV = [
  { href: PATHS.guide, label: '이용 방법', icon: 'guide' },
  { href: PATHS.list, label: '딴짓 전체 목록', icon: 'list' },
  { href: PATHS.guides, label: '읽을거리', icon: 'book' },
  { href: PATHS.faq, label: '자주 묻는 질문', icon: 'question' },
  { href: PATHS.about, label: '만든 이유', icon: 'heart' },
  { href: PATHS.privacy, label: '개인정보 처리방침', icon: 'lock' },
  { href: PATHS.news, label: '메뉴판 소식', icon: 'news' }
] as const;

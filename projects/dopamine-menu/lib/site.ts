/* 사이트 공통 값 */
export const SITE_URL = 'https://phonedownplz.com/';
export const SITE_NAME = '도파민 메뉴판';
export const OG_IMAGE = `${SITE_URL}images/og-image.png`;
export const CONTACT_EMAIL = 'kjwworks92@naver.com';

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

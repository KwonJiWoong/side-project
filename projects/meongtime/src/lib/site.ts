// ===== 사이트 공통 정보 =====
export type Lang = 'ko' | 'en';
export type SceneName = 'fire' | 'rain' | 'snow';
export type DocPage = '' | 'about/' | 'privacy/' | 'terms/';

export const SCENES: SceneName[] = ['fire', 'rain', 'snow'];

// 도메인은 .env.production 의 NEXT_PUBLIC_SITE_URL 로 정함
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://gamanhi.app').replace(/\/$/, '');

// 실명은 화면에 쓰지 않아요 (2027-01-02, 소원탑과 같은 이름)
export const OPERATOR = { ko: '작은 웹을 만드는 사람', en: 'Small Web Maker (작은 웹을 만드는 사람)' };
export const EMAIL = 'kjwworks92@naver.com';
export const UPDATED = '2026-12-12';

// 언어별 경로: 한국어는 루트, 영어는 /en/
export function pathFor(lang: Lang, page: DocPage = ''): string {
  return (lang === 'ko' ? '/' : '/en/') + page;
}

export function urlFor(lang: Lang, page: DocPage = ''): string {
  return SITE_URL + pathFor(lang, page);
}

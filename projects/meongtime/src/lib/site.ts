// ===== 사이트 공통 정보 =====
export type Lang = 'ko' | 'en';
export type SceneName = 'fire' | 'rain' | 'snow';
export type DocPage = '' | 'about/' | 'privacy/' | 'terms/';

export const SCENES: SceneName[] = ['fire', 'rain', 'snow'];

// 도메인은 .env.production 의 NEXT_PUBLIC_SITE_URL 로 정함
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://meongtime.example').replace(/\/$/, '');

export const OPERATOR = { ko: '권지웅', en: 'Jiwoong Kwon (권지웅)' };
export const EMAIL = 'kjwworks92@naver.com';
export const UPDATED = '2026-12-08';

// 언어별 경로: 한국어는 루트, 영어는 /en/
export function pathFor(lang: Lang, page: DocPage = ''): string {
  return (lang === 'ko' ? '/' : '/en/') + page;
}

export function urlFor(lang: Lang, page: DocPage = ''): string {
  return SITE_URL + pathFor(lang, page);
}

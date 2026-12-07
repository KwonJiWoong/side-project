/* 언어: 영어 페이지는 /en/ 아래에 있고 <html lang="en"> — 화면 문구는 한국어 원문을 키로 영어를 찾음
   - 사전(en.js)에 없는 문구는 한국어 그대로 나옴 → `node scripts/check-i18n.mjs`로 빠진 문구 확인
   - {n} 같은 자리는 vars로 채움 */
import EN from './en.js';

export const LANG = typeof document !== 'undefined' && document.documentElement.lang.startsWith('en') ? 'en' : 'ko';
export const IS_EN = LANG === 'en';

export function tr(lang, ko, vars) {
  let s = lang === 'en' ? (EN[ko] ?? ko) : ko;
  if (vars) Object.keys(vars).forEach((k) => { s = s.replaceAll(`{${k}}`, vars[k]); });
  return s;
}

export const t = (ko, vars) => tr(LANG, ko, vars);

/* 두 언어가 함께 쓰는 파일(public)은 사이트 맨 위 기준 주소로 */
export const ROOT = '/';
/* 다른 언어 같은 페이지 주소: /guide.html ↔ /en/guide.html */
export function otherLangPath(path = typeof location !== 'undefined' ? location.pathname : '/') {
  return path.startsWith('/en/') ? path.replace(/^\/en\//, '/') : `/en${path === '/' ? '/' : path}`;
}

/* 언어 바꾸기 링크(data-lang-switch)를 지금 페이지의 다른 언어판 주소로 */
export function fixLangLinks(root = document) {
  root.querySelectorAll('[data-lang-switch]').forEach((a) => { a.href = otherLangPath() + location.search; });
}

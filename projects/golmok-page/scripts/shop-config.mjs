/* 모든 가게가 함께 쓰는 설정 */
export const SITE = 'https://golmokpage.com';
export const API_BASE = 'https://u3tny8gba7.execute-api.ap-southeast-2.amazonaws.com'; // 휴무 서버 (services/golmok-api)

const PRECONNECT = '<link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>';
const font = (q) => `${PRECONNECT}\n  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${q}&display=swap">`;

/* 디자인 테마: shop-kit/themes/<이름>/ 의 CSS와 짝 */
export const THEMES = {
  navy: { color: '#1b2a3a', fonts: font('family=Hahmlet:wght@500;800') },   // 남색 + 크림 + 살구 (모래시계 커피)
  sign: { color: '#1c1a17', fonts: font('family=Black+Han+Sans') },          // 간판 노랑 + 검정 + 부추 초록 (둥근솥국밥)
  paper: { color: '#f3ecdc', fonts: font('family=Song+Myung') },                                      // 한지 + 도장 빨강 (솥밥집 고요)
};

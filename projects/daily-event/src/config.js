/* 사이트 설정 — 도메인이 정해지면 여기만 고친다 (README: FRONTEND.md 6장) */
export const SITE = {
  name: '소소 우체국',
  /* 예: 'https://example.com/' (끝에 / 포함). 비어 있으면 canonical·og:url·QR을 만들지 않음 */
  url: 'https://tinyevent.kr/',
  /* 공식 SNS — 푸터 · 만든 이유 · 구조화 데이터(sameAs)에 쓰임 */
  sns: [
    { id: 'instagram', label: '인스타그램', href: 'https://www.instagram.com/kjwworks92' },
    { id: 'youtube', label: '유튜브', href: 'https://www.youtube.com/@tinyevent' }
  ]
};

/* 광고 (구글 애드센스) — 셋 다 채우고, 사이트 주소가 domain일 때만 광고 자리가 보임 */
export const ADS = {
  client: 'ca-pub-7672607002636101',   /* 12/15 신청 · 승인 뒤 domain을 채워야 광고가 보임 */
  domain: '',   /* 예: 'example.com' (www 포함 여부 상관없음) */
  slots: {
    bottom: ''  /* 애드센스 '디스플레이 광고' 단위 ID */
  }
};

/* 방문 분석 (Google Analytics 4) — domain에서 열렸을 때만 켜짐 */
export const GA = {
  id: 'G-1VG5MVW0S7',
  domain: 'tinyevent.kr'
};

/* 화면 테마 — 지금은 파스텔만 보임. 항공우편을 다시 열려면 switchable: true */
export const THEME = {
  default: 'pastel',  /* 'pastel' | 'airmail' */
  switchable: false   /* true면 소개 편지 · 유형 고르기에 테마 고르기가 나타남 */
};

/* 사서함(기록 백업 · 동기화, SYNC.md) — 공개 날(처리방침 시행일) enabled: true.
   그 전에는 주소 끝 ?box 로만 시험 */
export const BOX = {
  enabled: true, /* 2026-12-15 공개 */
  api: '/api/box'
};

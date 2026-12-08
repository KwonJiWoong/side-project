// ===== 한국어 / 영어 문구 =====
import type { Lang, SceneName } from './site';

const ko = {
  site: '멍타임',
  brandSub: 'SPACE OUT',
  skip: '본문 바로가기',
  langNav: '언어 선택',
  footerNav: '사이트 정보',
  about: '소개',
  privacy: '개인정보 처리방침',
  terms: '이용약관',
  contact: '문의',
  copy: '© 2026 멍타임 · Space Out',
  title: '멍타임 — 보면서 멍때리는 시간 | 모닥불·빗소리·눈 내리는 밤',
  desc: '모닥불, 비 오는 창문, 눈 내리는 밤을 켜두고 바라보며 쉬는 사이트예요. 로그인·설치 없이 바로, 백색소음과 타이머로 잠깐 멍때려 보세요.',
  ogAlt: '어두운 밤 배경 위 모닥불과 멍타임 글자',
  h1: ['잠깐, 아무것도', '안 해도 괜찮아요'],
  lead: '마음에 드는 풍경을 고르고 바라보기만 하세요. 로그인도, 설치도 필요 없어요.',
  themesTitle: '풍경 고르기',
  theme: { fire: '모닥불', rain: '비 오는 창문', snow: '눈 내리는 밤' } as Record<SceneName, string>,
  themeDesc: {
    fire: '타닥타닥, 불꽃이 천천히 흔들려요',
    rain: '창을 타고 빗방울이 흘러내려요',
    snow: '소리 없이 눈이 쌓여요',
  } as Record<SceneName, string>,
  settings: '감상 설정',
  timer: '타이머',
  timerOff: '없음',
  minUnit: (m: number) => (m >= 60 && m % 60 === 0 ? `${m / 60}시간` : `${m}분`),
  soundOnLabel: '소리 켜짐',
  soundOffLabel: '소리 꺼짐',
  start: '멍때리기 시작',
  faqTitle: '자주 묻는 질문',
  faq: [
    ['멍타임은 어떤 사이트인가요?', '모닥불, 비 오는 창문, 눈 내리는 밤 같은 풍경을 켜두고 바라보며 쉬는 사이트예요. 로그인이나 설치 없이 바로 쓸 수 있어요.'],
    ['무료인가요?', '네, 모두 무료예요. 시작 화면에 광고가 나올 수 있지만 풍경을 보는 동안에는 광고를 띄우지 않아요.'],
    ['소리가 안 들리거나 너무 커요.', '소리는 일부러 아주 작게 시작해요. 감상 화면 아래 볼륨 막대로 천천히 올려 보세요. 휴대폰 무음 모드에서는 소리가 나지 않을 수 있어요.'],
    ['멍때린 시간 기록은 어디에 저장되나요?', '기록과 설정은 지금 쓰는 브라우저에만 저장되고 서버로 보내지 않아요. 브라우저 데이터를 지우면 함께 사라져요.'],
    ['단축키가 있나요?', '감상 화면에서 ←/→로 풍경을 바꾸고, Space로 소리를 켜고 끄고, F로 전체 화면, Esc로 그만할 수 있어요.'],
  ] as [string, string][],
  ad: '광고',
  watchMenu: '감상 메뉴',
  watchThemes: '풍경 바꾸기',
  volume: '볼륨',
  progress: '타이머 진행',
  fullscreen: '전체 화면',
  stop: '그만하기',
  toast: '가만히 있으면 메뉴가 사라져요',
  continue: '계속 보기',
  left: '남음',
  elapsed: '지남',
  soundOn: '소리 끄기',
  soundOff: '소리 켜기',
  stat: (today: string, week: string) => `오늘 멍때린 시간 · ${today} · 이번 주 ${week}`,
  doneTitle: (min: string) => `${min} 동안\n멍때렸어요`,
  doneWeek: (week: string) => `이번 주에는 모두 ${week} 쉬었어요.`,
  liveLeft: (min: string) => `${min} 남았어요.`,
  liveDone: '타이머가 끝났어요.',
  liveTheme: (name: string) => `${name}(으)로 바꿨어요.`,
  hour: (h: number) => `${h}시간`,
  minute: (m: number) => `${m}분`,
};

type Dict = typeof ko;

const en: Dict = {
  site: 'Space Out',
  brandSub: '멍타임',
  skip: 'Skip to content',
  langNav: 'Language',
  footerNav: 'Site information',
  about: 'About',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  contact: 'Contact',
  copy: '© 2026 Space Out · 멍타임',
  title: 'Space Out — a place to do nothing | Campfire, rain and snow ambience',
  desc: 'Watch a campfire, a rainy window or a snowy night and simply space out. No sign-up, no install — just calm scenes, gentle ambient sound and an optional timer.',
  ogAlt: 'A campfire on a dark night background with the words Space Out',
  h1: ["It's okay to do", 'nothing for a while'],
  lead: 'Pick a scene and just watch. No sign-up, nothing to install.',
  themesTitle: 'Choose a scene',
  theme: { fire: 'Campfire', rain: 'Rainy window', snow: 'Snowy night' },
  themeDesc: {
    fire: 'Crackling flames, slowly swaying',
    rain: 'Raindrops sliding down the glass',
    snow: 'Snow falling without a sound',
  },
  settings: 'Settings',
  timer: 'Timer',
  timerOff: 'Off',
  minUnit: (m) => (m >= 60 && m % 60 === 0 ? `${m / 60} h` : `${m} min`),
  soundOnLabel: 'Sound on',
  soundOffLabel: 'Sound off',
  start: 'Start spacing out',
  faqTitle: 'Questions',
  faq: [
    ['What is Space Out?', 'A site where you leave a calm scene running — a campfire, a rainy window or a snowy night — and simply watch. It works right away, with no sign-up or install.'],
    ['Is it free?', 'Yes, completely. Ads may appear on the start page, but never while you are watching a scene.'],
    ["I can't hear anything, or it's too loud.", 'Sound starts very quietly on purpose. Raise it slowly with the volume slider at the bottom of the scene. Phones in silent mode may not play sound.'],
    ['Where is my time saved?', 'Your time and settings stay in this browser only and are never sent to a server. Clearing your browser data removes them.'],
    ['Are there keyboard shortcuts?', 'While watching: ←/→ to change scene, Space to toggle sound, F for full screen and Esc to stop.'],
  ],
  ad: 'Advertisement',
  watchMenu: 'Scene controls',
  watchThemes: 'Change scene',
  volume: 'Volume',
  progress: 'Timer progress',
  fullscreen: 'Full screen',
  stop: 'Stop',
  toast: 'Stay still and the menu fades away',
  continue: 'Keep watching',
  left: 'left',
  elapsed: 'elapsed',
  soundOn: 'Mute sound',
  soundOff: 'Turn on sound',
  stat: (today, week) => `Today · ${today} · This week ${week}`,
  doneTitle: (min) => `You spaced out\nfor ${min}`,
  doneWeek: (week) => `${week} of rest this week.`,
  liveLeft: (min) => `${min} left.`,
  liveDone: 'Your timer is done.',
  liveTheme: (name) => `Switched to ${name}.`,
  hour: (h) => `${h} h`,
  minute: (m) => `${m} min`,
};

export const dict: Record<Lang, Dict> = { ko, en };
export type { Dict };

// 초 → "1시간 5분" / "1 h 5 min"
export function duration(t: Dict, sec: number): string {
  const total = Math.floor(sec / 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h > 0 && m > 0) return `${t.hour(h)} ${t.minute(m)}`;
  if (h > 0) return t.hour(h);
  return t.minute(m);
}

/* 유형 · 분류 이름과 아이콘 (영어는 i18n/en.js 사전으로) */
import { t } from '../i18n/index.js';

export const TYPES = [
  { id: 'student', name: t('학생'), sub: '', slots: t('등굣길 · 쉬는 시간 · 하굣길') },
  { id: 'worker', name: t('직장인'), sub: '', slots: t('출근길 · 점심시간 · 퇴근길') },
  { id: 'free', name: t('자유인'), sub: t('잠시 쉬어 가는 중'), slots: t('아침 산책 · 낮 시간 · 저녁') }
];

export const SLOT_NAMES = {
  student: { morning: t('등굣길'), day: t('쉬는 시간'), evening: t('하굣길') },
  worker: { morning: t('출근길'), day: t('점심시간'), evening: t('퇴근길') },
  free: { morning: t('아침 산책'), day: t('낮 시간'), evening: t('저녁') }
};

export const CATEGORY_ICON = {
  '길 바꾸기': 'c-route',
  '먹어보기': 'c-taste',
  '관찰하기': 'c-look',
  '말 걸기': 'c-talk',
  '기록하기': 'c-note'
};

export function typeName(id) {
  return TYPES.find((t) => t.id === id)?.name ?? '';
}

/* 화면 테마 (편지지) */
export const THEMES = [
  { id: 'airmail', name: t('항공우편'), desc: t('단정한 남색 편지') },
  { id: 'pastel', name: t('파스텔'), desc: t('마스킹테이프와 꽃 편지') }
];

/* 분류 이름: 데이터에는 한국어 이름이 키로 들어 있음 (영어 초대장도 같은 키) */
export function categoryName(key) {
  return t(key);
}

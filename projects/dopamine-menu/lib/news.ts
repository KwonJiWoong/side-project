/* 메뉴판 소식 (업데이트 이력). 새 소식은 맨 위에 추가 — 메인 화면 '최근 소식' 줄은 첫 번째 날의 첫 항목을 보여 줌
 * 작은 수정은 적지 않는다. link는 있으면 '→ 보기' 링크가 붙음 */
import { PATHS } from './site';

export interface NewsItem { text: string; link?: { href: string; label: string } }
export interface NewsDay { date: string; items: NewsItem[] }   // date: YYYY-MM-DD

export const NEWS: NewsDay[] = [
  {
    date: '2026-12-13',
    items: [
      { text: '인스타그램 @phonedownplz와 유튜브 채널을 열었어요. 딴짓 모음과 짧은 영상을 올려요. 아래 안내 창구의 공식 계정에서 볼 수 있어요.' }
    ]
  },
  {
    date: '2026-12-05',
    items: [
      { text: '자주 묻는 질문을 한 페이지에 모았어요. 기록 · 설치 · 비용까지 갈래별로 볼 수 있어요.', link: { href: PATHS.faq, label: '자주 묻는 질문' } },
      { text: '처음 오신 분을 위한 이용 방법 페이지가 생겼어요.', link: { href: PATHS.guide, label: '이용 방법' } },
      { text: '어느 페이지에서든 아래쪽 안내 창구에서 원하는 곳으로 바로 갈 수 있어요.' }
    ]
  },
  {
    date: '2026-12-04',
    items: [
      { text: '화면을 새로 다듬었어요. 딴짓 전체 목록이 더 빨리 열리고, 목록을 읽는 동안 화면이 밀리지 않아요.', link: { href: PATHS.list, label: '딴짓 전체 목록' } }
    ]
  },
  {
    date: '2026-12-01',
    items: [
      { text: '이번 주 도장판을 이미지 한 장으로 공유하거나 저장할 수 있어요.' },
      { text: '휴대폰에서 첫 도장을 찍으면 홈 화면에 추가하는 방법을 알려 드려요.' },
      { text: '자기 전 · 쉬는 시간 · 비 오는 날 · 도파민 디톡스, 읽을거리 4편이 생겼어요.', link: { href: PATHS.guides, label: '읽을거리' } },
      { text: '서비스를 더 낫게 만들기 위해 방문 통계(Google Analytics)를 시작했어요. 뽑은 딴짓 이름과 도장 목록은 보내지 않아요.', link: { href: `${PATHS.privacy}#p4`, label: '개인정보 처리방침' } }
    ]
  },
  {
    date: '2026-11-30',
    items: [
      { text: '도파민 메뉴판이 phonedownplz.com에서 문을 열었어요. 딴짓 124가지를 5분 · 15분 · 30분, 집 안 · 밖으로 골라 뽑을 수 있어요.' }
    ]
  }
];

export const formatNewsDate = (date: string) => {
  const [, m, d] = date.split('-').map(Number);
  return `${m}월 ${d}일`;
};

export const LATEST_NEWS = { date: NEWS[0].date, item: NEWS[0].items[0] };

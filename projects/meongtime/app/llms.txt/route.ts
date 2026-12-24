// ===== llms.txt (AI 검색용 사이트 요약) — 주소는 SITE_URL을 따라감 =====
import { EMAIL, urlFor } from '@/lib/site';

export const dynamic = 'force-static';

const body = `# 가만히 (Space Out) — 보면서 멍때리는 사이트

> 모닥불, 비 오는 창문, 눈 내리는 밤 풍경을 켜두고 바라보며 쉬는 웹 서비스예요. 로그인·설치 없이 브라우저에서 바로 쓰고, 기록은 이용자 기기에만 저장돼요. 무료예요.

- 주소(한국어): ${urlFor('ko')}
- 주소(영어, Space Out): ${urlFor('en')}
- 대상: 잠깐 아무것도 안 하고 쉬고 싶은 사람, 백색소음·화면 멍때리기가 필요한 사람
- 언어: 한국어, 영어

## 쓰는 방법
1. 풍경을 골라요: 모닥불 · 비 오는 창문 · 눈 내리는 밤
2. 타이머는 [+5분] [+30분] [+1시간] [−5분] 버튼으로 더하고 빼서 정해요(없음 ~ 최대 3시간). 소리 켜기/끄기도 정해요.
3. [멍때리기 시작]을 누르면 풍경이 화면 가득 펼쳐져요. 가만히 있으면 메뉴가 사라져요.
4. 타이머가 끝나면 멍때린 시간과 이번 주 합계를 보여줘요.

## 기능
- 풍경은 그림 파일 없이 화면에서 직접 그려요(Canvas). 소리도 음원 없이 코드로 만들어요(Web Audio).
- 소리는 일부러 아주 작게 시작해요. 볼륨 막대로 천천히 올릴 수 있어요.
- 전체 화면, 화면 꺼짐 방지, 단축키(←/→ 풍경 바꾸기, Space 소리, F 전체 화면, Esc 그만하기)
- 오늘 · 이번 주 멍때린 시간 기록
- 움직임 줄이기 설정을 존중해요.

## 개인정보 · 광고
- 개인정보를 받지 않아요. 기록과 설정은 브라우저 저장 공간(localStorage)에만 있어요.
- 시작 화면에 광고(구글 애드센스)가 붙을 수 있지만, 풍경을 보는 동안에는 광고를 띄우지 않아요.

## 페이지
- 소개: ${urlFor('ko', 'about/')}
- 개인정보 처리방침: ${urlFor('ko', 'privacy/')}
- 이용약관: ${urlFor('ko', 'terms/')}
- About (English): ${urlFor('en', 'about/')}
- Privacy Policy (English): ${urlFor('en', 'privacy/')}
- Terms of Use (English): ${urlFor('en', 'terms/')}
- 문의: ${EMAIL}

## In English
Space Out is a free web app for doing nothing for a while: pick a campfire, a rainy window or a snowy night, set an optional timer by adding or taking away time (up to 3 hours) and just watch, with gentle ambient sound generated in the browser. No sign-up or install; your time and settings stay in your browser only.
`;

export function GET() {
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

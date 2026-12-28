# 소소 우체국 — 작업 이어받기 노트

> 새 세션에서 소소 우체국(daily-event) 작업을 이어갈 때 **이 파일 → ADSENSE.md 순서로 먼저 읽는다.**
> 노트는 **이 파일 한 곳**에만 둔다 (claude.ai 프로젝트에는 이 파일 위치를 알려 주는 한 줄 안내만 있음).
> 자세한 규칙은 각 문서가 원본이고, 여기에는 "어디에 뭐가 있고, 지금 어디까지 왔고, 사용자가 어떻게 일하길 원하는지"만 모아 둔다.
> 마지막 갱신: 2026-12-28 (애드센스 거절 → 읽을거리 정리)
>
> 2026-12-28 · 애드센스 거절(가치가 별로 없는 콘텐츠) · 읽을거리를 8편으로 합치고 날짜 · 글쓴이를 넣음, 다음은 직접 해 본 후기 글 · 자세한 내용과 버린 안은 ADSENSE.md 맨 아래
>
> 2026-12-26 · 예산 알림 `tinyevent-monthly-1usd`를 월 10달러, 크레딧을 빼지 않은 실제 사용 금액 기준으로 변경 · 크레딧 때문에 사용액이 0으로 보여 알림이 울리지 않았고, WAF만으로 월 5~6달러를 씀 · 버린 안: 1달러 유지(매달 경고)

> 2026-12-27 · 유튜브 소개 영상(가로, 약 1분)을 만들기 시작 · 실제 사이트를 폰 화면 틀에 넣어 녹화 + 구글 TTS(Chirp 3 HD, 도파민 메뉴판의 Kore · Leda와 다른 목소리) + 자막. 조회수용이 아니라 대표 영상 · 사이트 · 블로그에 붙이는 자료 · 버린 안: AI 영상 생성(Veo, 초당 0.4달러 · 실제 화면과 다름), 1분 30초 길이
>   - 녹화: `marketing/intro-video/film.html`(장면 · 자막) + `record.mjs`(가짜 시계로 한 프레임씩). `npm run build` → `npx vite preview --port 4180` → `node marketing/intro-video/record.mjs`. 달력 장면의 소인은 예시 기록
>   - 목소리: 스택 `tinyevent-tts`(Lambda `tinyevent-tts` · 역할 `tinyevent-tts-role`), 키는 SSM `/tinyevent/tts/api-key`, 결과는 S3 `tinyevent-yt-videos/tts/`. 코드 `services/tinyevent-tts`
>   - 음성 가져오기: 사용자가 claude.ai 설정 → 기능의 추가 허용 도메인에 `s3.ap-southeast-2.amazonaws.com`을 넣음(12/27). Lambda `{sign:[key]}`가 주는 경로형 주소로 내려받음
>   - 소리: `marketing/intro-video/mix.py <목소리>`(배경음 합성 + 내레이션 배치), 장면 · 문장 길이는 `timing.json`. 목소리는 **Achernar**로 결정(12/27, 버린 안: Sulafat · Vindemiatrix). 말이 조금 느리다는 의견 → TTS `rate` 1.12는 빠르다고 해서 1.06으로 맞춰 확정(42.8초). 썸네일은 `marketing/intro-video/thumb.html`. 12/27 일부 공개로 업로드 https://youtu.be/q0UeXVamPzo (Lambda `tinyevent-yt-daily-post` 직접 모드, 영상 파일은 `yt-shorts` 브랜치 `intro/`, 링크 `?utm_source=youtube&utm_medium=intro`). 남은 일: 사용자가 확인 뒤 공개 전환 · 썸네일 직접 넣기 · 대표 영상 지정

## 1. 서비스 한눈에

| 항목 | 내용 |
|---|---|
| 이름 · 주소 | 소소 우체국 · https://tinyevent.kr (11/28 공개, 11/29에 '소소한 일상의 이벤트'에서 이름 변경) |
| 대상 | 일반(인스타를 쓰는 20~30대 F감성 여성) · 실서비스 · 메인 포트폴리오 카드 없음 |
| 하는 일 | 학생/직장인/자유인 선택 → 매일 초대장 1통 → 해낸 날 소인 찍기 + 한 줄 기록(30자) → 달력에 소인이 쌓임 |
| 초대장 | `public/data/events.json` 75개 (유형별 35개, 공통 c01~c15 포함). 갈래 5개: 길 바꾸기 18 · 관찰하기 16 · 기록하기 15 · 먹어보기 13 · 말 걸기 13 |
| 말 원칙 | '미션' · '실패' 금지 → '초대장' · '소인'. 연속 기록 숫자 · 재촉 알림 없음. 지난날 몰아 찍기 불가. 다른 초대장 받기 하루 1번 |
| 기록 저장 | 가입 없음, localStorage(`daily-event`)에만. 기록 옮기기 링크(합치기/덮어쓰기), 아이폰은 첫 소인 뒤 홈 화면 추가 안내 |

## 2. 문서 지도 (원본은 각 문서)

| 문서 | 내용 |
|---|---|
| `ADSENSE.md` | **작업 전 필수.** 애드센스 기준 · 페이지별 글자 수 표 · 지금 상태. 작업 끝나면 상태 표 갱신 |
| `DESIGN.md` | 색 · 글꼴 · 컴포넌트 · 화면별 결정 |
| `FRONTEND.md` | 폴더 구조 · 빌드 플러그인 · 데이터 파일 |
| `BACKEND.md` | AWS 자원 · 배포 방법 |
| `ANALYTICS.md` | GA4 이벤트 · 맞춤 측정기준 · 확인 방법 |
| `INSTAGRAM.md` | 인스타 매일 게시 — 결정 · 지금 상태(수동 예약 중) · API 열리면 할 일 |
| `UPDATES.md` | 우체국 소식(업데이트 이력 · 개발자 노트) 작성 규칙 |
| `MARKETING.md` | **SNS · 홍보 · 마케팅** (포지셔닝 · 채널 · 판 · 디스콰이엇 문구 · utm · 4주 계획 · 홍보 이미지 `marketing/`) |
| `PLAN.md` | 처음 기획 |

## 3. 구조 요점

- **Vite 멀티 페이지.** React는 `index.html`(앱)만. 나머지 html은 정적 + `vite.config.js` 플러그인이 채움:
  - `<!-- SITE_NAV:id -->` PC 탭 + 모바일 [메뉴], `<!-- SITE_FOOTER:id -->` 푸터 우표 타일 7개
  - 메인 소개 영역(FAQ 요약 · '최근 소식' 한 줄), `faq.html`, `events.html`, `news.html` 이력
- **한 곳만 고치면 되는 데이터**
  - FAQ: `src/data/faq.js` (17개, main 표시 4개)
  - 업데이트 이력: `src/data/updates.js` (맨 위에 추가 → news.html + 메인 최근 소식). 12월부터, 큰 변화만
  - 메뉴: `src/data/nav.js`(PC 탭 6개), `src/lib/menu.js`(모바일 줄), `src/lib/footer.js`(타일)
- **글 페이지 생성기** (html을 직접 고치지 말고 생성기 수정 → 다시 실행)
  - `python3 scripts/gen-stories.py` → 읽을거리 11편(`story-*.html`, 갈래별 5 · 하루별 3 · 오래 쓰는 법 3) + `stories.html`
  - `python3 scripts/gen-news.py` → `news.html` + 개발자 노트 2편(`note-*.html`)
  - 새 페이지는 `vite.config.js` input, `public/sitemap.xml`, `public/llms.txt`, ADSENSE.md 표에 함께 추가
- **PC(≥1024px)** 는 '책상 위 편지' 배치(1024~1279 2열, 1280↑ 3열). 달력 소인 칸은 이중 테두리, 날짜 누르면 그날 소인 + 이전/다음 소인

## 4. 배포 · 계정

| 항목 | 값 |
|---|---|
| 브랜치 | `feature/daily-event` (PR #56 머지 대기, 머지 뒤엔 main) |
| AWS | 계정 `843012954327`, 시드니 `ap-southeast-2` (조직 SCP로 서울 불가 — **우회하지 않기**) |
| 배포 | push → CodeBuild `tinyevent-kr-deploy` StartBuild → BatchGetBuilds로 SUCCEEDED 확인 (AWS MCP `run_script`, 먼저 GetCallerIdentity로 계정 확인) |
| 금지 | GitHub Actions에 AWS 권한 주지 않기, 비용 드는 AWS 자원은 만들기 전에 사용자 확인 |
| GA4 | `G-1VG5MVW0S7`, 계정 a417818524 · 속성 566484037. 주요 이벤트 `stamp_done`, `pwa_installed`. 내부 트래픽 필터 · 서치 콘솔 연결 완료 |
| 서치 콘솔 | 도메인 속성 `sc-domain:tinyevent.kr`, sitemap 12/4 재제출 완료 |
| 네이버 서치어드바이저 | `http://tinyevent.kr`로 등록(https 등록이 안 됨). 확인 메타 2개 index.html에 있음. **크롬 확장에서 차단돼 사용자가 직접** 제출. sitemap · 웹 페이지 수집 요청 완료(사용자, 12/7 확인) |

- 크롬 확장(`claude-in-chrome`)으로 GA · 서치 콘솔 확인 가능. `browser_batch` 안에는 navigate를 넣지 않는다
- AWS MCP 로그인이 자주 풀림 → 사용자에게 다시 연결해 달라고 하고 재시도

## 5. 확인(테스트) 방법

- `npm run build` → `npx vite preview --port 4180` → Playwright로 375/390px · 1440px 스크린샷, `scrollWidth == innerWidth`(가로 넘침 없음), pageerror 없음
- 기록 있는 화면은 `localStorage.daily-event`에 `{v:1,type,introSeen:true,handoffClosed:true,homeTipClosed:true,days:{'YYYY-MM-DD':{type,eventId,opened,done,memo}}}`를 넣고 `?tab=calendar`로 연다
- 결과 카드 이미지는 dev 서버에서 `import('/src/lib/shareCard.js')` → `makeShareCard({monthDay, dateDot:'12.03', slotName, title, desc, memo})`

## 6. 지금 상태 (2026-12-06 저녁)

- 글 페이지 17개(이용 방법 · 이벤트 모음 · 질문 · 만든 이유 · 읽을거리 11 · 개발자 노트 2) + 목록 2개. **애드센스 신청은 아직**, 1주 안팎 뒤
- 12/6 배포: 읽을거리 '소소하게 오래 쓰는 법' 3편(`story-stamp` · `story-winter` · `story-small`) + 우체국 소식 한 줄
- **유튜브 쇼츠 자동 업로드(12/8)**: 스택 `tinyevent-yt-daily-post`(Lambda 인라인 코드 · EventBridge 매일 22:30 UTC=07:30 KST · 재시도 0 · 실패 시 SNS 메일 `tinyevent-yt-alerts`). 영상 75편은 GitHub `yt-shorts` 브랜치(manifest 순서, START_DATE 2026-12-08(1편은 12/8 아침 수동 공개) → 2/20 마지막). 생성기 `scripts/shorts/gen-shorts.mjs`. 테스트 1편 일부 공개로 잠김 없음 확인. S3 `tinyevent-yt-videos`는 비어 있음(쓰지 않음). 자세히는 `services/yt-daily-post/README.md`
- **인스타 자동 게시(12/9 켜짐)**: 스택 `tinyevent-ig-daily-post`, 매일 07:30 KST, START_DATE 12/5 — No.01~04 수동, No.05 12/9 API 첫 게시 성공, 12/10 No.06부터 자동. SUAT 토큰(만료 없음) · `graph.facebook.com`. 실패 메일은 유튜브와 같은 SNS → `INSTAGRAM.md`
- 네이버 블로그: 공식 자동 발행 방법 없음(글쓰기 API 2020년 종료) → 글은 아티팩트로 만들어 사용자가 직접 올림
  - 1편 만든 이유 · 2편 사용법 · 3편 다섯 갈래(https://claude.ai/artifact/TJ7Z9uDYW5aqr1eswmXdub) · 4편 소인과 달력(https://claude.ai/artifact/Vgr35mYm8cozwc6Qyhiyaw) · 5편 스티커 수첩(https://claude.ai/artifact/LGd4gfhf2kGVzSCUFA3ALz)
  - 블로그 사진은 이 브랜치를 빌드해 Playwright로 캡처(390px · 3배) → 1100×1100 연분홍 바탕에 얹음. 한 줄 기록은 예시라고 밝힘
- **영어 버전(Tiny Post Office)은 별도 브랜치 `feature/daily-event-en`에 완성돼 있음 (12/7)** — 앱 · 초대장 75 · 글 20 페이지. **공개는 애드센스 신청 뒤** 이 브랜치를 합쳐서 배포. 공개 순서 · 구조는 그 브랜치의 SESSION_NOTES.md · FRONTEND.md '영어 버전'. **영어판에 반영할 변경은 `EN_SYNC.md`에 모음 — 사용자에게 보이는 변경을 하면 같은 작업 안에서 그 표에 한 줄 추가** (영어 브랜치는 공개 전까지 따로 고치지 않음)
- **사이트 공유 버튼(12/7)**: 소인 찍은 뒤 'P.S.' 쪽지(`SiteShare.jsx`) + 모든 페이지 푸터 위 띠(`lib/siteShare.js` `shareBandHtml`, 소인 쪽지가 있는 화면에선 띠 숨김). 제목 '오늘의 소소한 행복, 다른 사람에게도 전해 볼까요?', 버튼 '소소 우체국 알려 주기'. 공유 시트 → 안 되면 주소 복사. GA `site_share`, utm_source=site_share. ⚠ 영어 브랜치 합칠 때 이 문구들도 `t()` 처리
- **반짝 우표 초대장(12/7)**: `events.json`의 `special` 4개(x01 미래의 나에게 편지 · x02 고마운 사람에게 엽서 · x03 작은 사치 · x04 오늘 배달된 행운). 약 20일에 한 번(`pick.js` `isSpecialDay`, 날짜+유형으로 정해짐, 첫날·최근 7일 안에 받았으면 제외), 바꾸기는 다른 반짝 초대장으로. 금빛 봉투·초대장, 처음 열 때 우표 1초 흩날림(움직임 줄이기면 생략), 달력 금색 소인 + ★. x01 기록은 30일 동안 달력·지난 한 줄에서 숨기고 30일 뒤 오늘 화면에 '30일 전의 나에게서 편지가 왔어요'(`LetterArrived.jsx`, 읽으면 `letterRead`, 기록 옮기기 플래그 16). 이벤트 모음·처리방침 글자 수 표에는 안 넣음(75개 그대로). 테스트: `?test`에서 18일 뒤(12/25)가 반짝 날(직장인). ⚠ 영어 브랜치 합칠 때 `events.en.json`에 `special` 영어판 + 새 문구 `t()`
- **사서함(기록 백업 · 동기화) 설계 중(12/7)** — `SYNC.md`. 결정: 모두 자동 · 바뀔 때마다 저장 · QR + 열쇠 단어 8개 · 브라우저에서 암호화(운영자도 못 읽음). Lambda 함수 URL + DynamoDB(프로비저닝, 무료 범위), CloudFront `/api/box`. 서버 자원 만들어져 있고(스택 `tinyevent-box`, CloudFront `/api/*`) 실제 주소 경유 시험 통과, 화면은 배포됐지만 `BOX.enabled: false`(`?box`로만 시험). **12/15 공개함**: `BOX.enabled: true`, 처리방침 본문(새 3장 사서함 · 2장 표 · 6장 지우기, 시행일 12/15), FAQ · 소개 · 읽을거리 · 인트로 · PC 안내 문구를 사서함 기준으로 바꿈, 우체국 소식 12/15. 공유 링크(C)는 처리방침에만 미리 넣고 기능은 다음. 실기기(안드로이드 · 아이폰) 확인 완료, 애드센스 12/15 신청(메타 · ads.txt, `ADS.domain`은 승인 뒤 채움). 공개 전 실기기: 아이폰 사파리 · 안드로이드 크롬에서 `?box` → 열쇠 QR을 다른 폰 카메라로 찍어 열기, 단어 8개로 열기, [기록 모두 지우기] 후 다른 기기 확인.
- **스티커 수첩(12/8 공개)** — 코드: `src/data/stickers.js`(목록 · 문구), `lib/stickers.js`(받기 계산 · `data.stk` 받은 날 · `data.stkSeen`), `lib/stickerCard.js`(자랑 카드 · 저장), `StickerBook.jsx` · `StickerDialog.jsx` · `StickerGot.jsx`. 우체국 소식 12/8 항목 추가함. 스티커 기록은 지금 기기에만, 12/15 사서함이 켜지면 `stk`가 함께 보관됨
- (결정 기록): 이미지 `public/stickers/*.webp`(1024 · `-sm` 320, ChatGPT 생성, 로고 · 오늘도 쾅 · 말풍선 3장은 시트에서 잘라 흐림 → 새로 받아야 함). 달력 탭 달력 아래 미리 보기(최근 4장 + [수첩 펼치기]) → 사서함 순. 받는 법: 첫 인사 · 첫 봉투 · 첫 소인 · **내 유형 1칸**(다른 유형은 받으면 보너스 칸) · 소인 5 · 한 줄 10 · 주 7칸 · 반짝/미래 편지(비밀 '어느 날, 문득') · 알려 주기 · 열쇠 저장(12/15 전엔 '곧 열리는 칸'). 소인 뒤 추가 카드는 **한 번에 하나**(스티커 > 열쇠 권유 > 알려 주기). 자랑: 한 장 카드(4:5) · 수첩 카드(9:16, 받은 것만 콜라주). **서버 없는 부분(수첩 · 자랑 카드)은 12/10~11 먼저 공개**, 공유 링크(C, 읽기 전용 열쇠 · 3일 안 열리면 삭제 · 한 사람 한 링크)는 12/15 처리방침 시행 뒤, 실기기 확인 후 켬
- ⚠ **운영 AWS 작업 규칙**: 스택 · CloudFront · WAF처럼 운영 자원을 만들거나 바꾸기 전에 이 노트를 먼저 확인하고, 바꾼 뒤 바로 여기에 적기 (12/8 사서함 스택을 다른 세션이 먼저 만든 일이 있었음)
- 사서함 끄기 없음(대신 [기록 모두 지우기]). **12/8 처리방침 맨 위에 변경 예정 공지 올림 → 12/15 시행·공개 때: 공지 상자(`<!-- 변경 예정 안내 -->`) 지우고 본문 1·2·5장 + 새 장(사서함 보관) 반영, 바뀐 기록에 12/15 줄, 시행일 변경, FAQ·소개·영어판도**
- **주간 우체국 편지(12/7)**: `lib/weekly.js` + `WeeklyLetter.jsx`. 새 주 첫 방문에 지난주 7칸 우표 전지, 개수별 문구 3종, 0개면 없음. 닫으면 `weeklySeen`(그 주 월요일 전날 주 시작일) 저장 — 기록 옮기기에는 안 실림. ⚠ 영어 브랜치 합칠 때 `t()` (영어권은 일요일 시작 주 고려)
- **메인 · 초대장 글 줄이기(12/12)**: 처음 온 사람/다시 온 사람(`lib/visit.js`, `html[data-visit]`)으로 소개 · 질문 · 공유 띠를 나눔, 초대장 · 소인 화면 정리. 결정 내용 DESIGN.md '메인 글 줄이기', 효과 비교 ANALYTICS.md 7장(12/12 전후 1~2주)
- 홍보 진행 중: 디스콰이엇 프로덕트 등록함(12/7 기준 승인 대기). 네이트판은 사용자가 하루 1편씩 올릴 계획 — 판은 본문 주소를 자동으로 지움(사진 속 주소로 안내). 캡처 3장 + 합친 1장 있음
- 사용자 할 일: PR #56 머지, 1주 뒤 GA 퍼널 보기, Meta 개발자 가입 재시도
- 결과 카드 공유 유도 C안("12월 소인 N개째 모으는 중" + 캡션 복사 버튼)은 보류. 공유 링크에 `utm_source=share_card`만 넣음(12/6). GA 공유가 주 20회쯤 되면 다시 검토. 다른 채널 링크도 `?utm_source=` 사용 (`?source=`는 GA로 안 감)
- 생각해 볼 것: '소인'이라는 말이 20~30대에게 낯설 수 있음 → 디스콰이엇 피드백 보고 판단 (소인 설명 글 `story-stamp`로 일부 보완)

## 7. 사용자가 원하는 작업 방식

- 한국어, **설명은 짧고 명료하게**. 끝나면 바뀐 파일 2~3줄 요약 + 대상 사용자 관점 근거 한 줄
- 디자인 변경은 **시안 먼저**(여러 안 + 추천 1개) → 고른 뒤 구현 → 배포까지
- 큰 변화를 배포하면 `src/data/updates.js`에 한 줄, 필요하면 ADSENSE.md 표 갱신
- 블로그 글(네이버 블로그)은 글과 사진을 순서대로 넣은 아티팩트 페이지로 (전체 복사 · 태그 복사 버튼 + 사진 파일). 사진 자리는 본문에 **`[사진1 - 이미지 alt값]`** 형식으로 표시 (📷 사진 1 아님, 2026-12-08~)
- 계정 설정 변경(GA 등)은 채팅에서 먼저 허락받기
- 홍보 글은 만든 사람임을 밝히고, 후기 · 사용자 목소리를 지어내지 않기
- 새 페이지를 배포하면 **색인 요청할 주소를 복사하기 쉬운 목록**으로 함께 주기 (구글 서치 콘솔 URL 검사 · 네이버 웹 페이지 수집)

## 8. 결정 기록 (날짜 · 결정 · 이유 · 버린 안)
- 2026-12-26 · GA에 저장된 세그먼트 '실제 이용자'(`open_invite`를 한 사람) · '한국 방문자'(국가 ID KR)를 만들고, 탐색 분석 '실제 이용자 한눈에'로 봄 · 활성 사용자에 해외 서버 봇이 많이 섞여 실제 이용자를 가려낼 수 없었음(28일 기준 전체 88 · 한국 31 · 실제 16) · 버린 안: `stamp_done` 기준(써 본 사람이 빠짐)
- 2026-12-27 · 쇼츠 설명의 주소 줄을 "매일 새 초대장은 채널 프로필 링크에서 받아요 · tinyevent.kr"로 바꿈 (No.21~75, `yt-shorts`의 manifest.json과 `scripts/shorts/gen-shorts.mjs`) · 쇼츠 설명 · 댓글의 주소는 눌리지 않고, 눌리는 곳은 채널 프로필 링크뿐 · 버린 안: 그대로 두기, 긴 영상을 만들어 관련 동영상으로 연결(손이 많이 감). 채널 프로필 링크는 이미 '소소 우체국 → tinyevent.kr'로 들어가 있음. 이미 올라간 No.01~20의 설명은 그대로

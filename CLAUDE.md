# 프로젝트 목적
웹 퍼블리셔 포트폴리오용 정적 사이트 + 실제로 운영하는 작은 웹 서비스. 퍼블리싱 역량(시맨틱 마크업, 반응형, 접근성, 인터랙션)을 보여주고, 실서비스는 실제 사용자가 쓰기 편한 것이 목표.

# 디자인 모토
**"노약자도 쉽게 쓸 수 있는 UI/UX"**
기본 판단 기준은 고령자와 시력·운동 능력이 낮은 사용자다. 화려함보다 명확함과 편안함을 우선한다.
대상이 다른 사이트도 아래 "모든 사이트 공통" 기준은 줄이지 않는다.

# 사이트 유형
사이트마다 **대상**(시니어 / 일반)과 **운영**(포트폴리오 / 실서비스)을 정한다. 목록과 자세한 수치는 `docs/CODING_GUIDE.md` 0-1 · 6장 · 8장.
- **시니어**(기본): 루트 글자 112.5%(본문 18px), 터치 3.5rem, 대비 7:1, 글자 크기 3단계 + 고대비 필수, "처음으로" 버튼 항상
- **일반**(스마트폰에 익숙한 20~30대): 루트 100%(본문 16~18px), 터치 3rem(48px) 이상, 대비 최소 4.5:1(목표 7:1), 보기 설정은 선택(기기 글자 크기·다크 모드를 따라도 됨)
- **실서비스**: 개인정보 처리방침·문의처, 광고 기준, 공유 미리보기, 검색·AI 검색(FAQ·구조화 데이터·sitemap·llms.txt), 실기기 확인. 메인 포트폴리오 카드는 선택, 푸터에 포트폴리오 문구 없음
- 대상이 애매하면 시니어로 정한다

# UI/UX 원칙 (모든 사이트 공통, 시니어 수치는 괄호)
## 글자·가독성
- 본문 16px 이상 (시니어 18px), 중요 안내·버튼 18px 이상 (시니어 20px)
- 행간 1.6 이상, 자간 여유 있게, 한 줄 40~60자 내외
- 얇은 폰트 금지 (font-weight 400 이상, 강조는 700)
- 가독성 좋은 고딕 계열 사용 (Pretendard, Noto Sans KR)
- 브라우저 확대 200%에서도 레이아웃 유지 (시니어: 글자 크기 조절 버튼 보통/크게/아주 크게 필수)

## 색상·대비
- 텍스트 대비 최소 4.5:1, 목표 7:1 (시니어 7:1 이상)
- 색만으로 정보를 전달하지 않기 (아이콘, 텍스트 라벨 병행)
- 배경은 흰색 또는 아주 밝은 톤이 기본, 강조색은 1~2가지로 제한
- 어두운 화면(다크 모드, 타이머 진행 같은 집중 화면)은 이유가 있을 때만, 색 토큰 값만 바꾸고 대비 기준은 똑같이
- (시니어) 고대비 모드 토글 필수

## 터치·조작
- 버튼·링크 터치 영역 최소 48x48px (시니어 3.5rem), 간격 최소 8px
- 버튼은 명확한 테두리·배경으로 "눌러야 하는 것"임이 보이게
- 호버에만 의존하는 기능 금지, 더블클릭·드래그·길게 누르기 등 복잡한 제스처 금지
- 자동 슬라이드·자동 재생·깜빡임 금지 (필요 시 정지 버튼 제공)

## 구조·내비게이션
- 한 화면에 한 가지 목적, 정보 밀도 낮게, 여백 넉넉하게
- 메뉴는 최대 5~6개, 라벨은 쉬운 우리말 (전문 용어·영어 약어 지양)
- 현재 위치 표시(활성 메뉴 강조), 항상 홈으로 돌아가는 버튼 노출 (일반 서비스는 로고 링크로 대신 가능)
- 집중 화면(타이머 진행 등)은 메뉴를 숨길 수 있다. 대신 [그만두기] 버튼 + 확인 단계 필수
- 아이콘은 반드시 텍스트 라벨과 함께 사용
- 폼은 한 화면에 입력 항목 최소화, 오류 메시지는 원인과 해결 방법을 쉬운 말로 안내

## 피드백·안전
- 클릭·제출 후 결과를 즉시 명확하게 표시 (완료/실패 메시지)
- 되돌릴 수 없는 동작은 확인 단계 추가
- 처음·비어 있음·불러오는 중·실패·저장 불가 중 해당하는 상태 화면을 모두 만든다
- 모션: 상태 변화는 0.15초 이하, 기능을 설명하는 연출(자라기, 카드 뒤집기)은 1초 안팎까지. 자동 재생·반복·깜빡임 금지, `prefers-reduced-motion` 존중
- 문구는 해요체 + 쉬운 말, 사용자를 탓하지 않기, 숫자는 단위와 함께

# 기술 스택
- HTML5 / CSS3 / Vanilla JS (프레임워크·빌드 도구 없음)
- **예외: 도파민 메뉴판(`projects/dopamine-menu`) · 멍타임(`projects/meongtime`)은 Next.js 16 + React 19 + TypeScript (정적 내보내기)**. 다른 사이트에는 프레임워크를 쓰지 않는다
- CSS: 변수(:root) 기반 디자인 토큰, BEM 네이밍
- 레이아웃: Flexbox / Grid, Mobile First, 브레이크포인트 768px / 1024px

# 코딩 규칙
- 시맨틱 태그 사용 (header, nav, main, section, article, footer), div 남용 금지
- 이미지에 alt 필수, 폼 요소에 label 연결, 키보드 포커스 스타일을 굵고 선명하게 (outline 3px 이상)
- 헤딩(h1~h6) 순서 준수, 페이지당 h1은 1개
- 스킵 내비게이션(본문 바로가기) 제공, 필요한 곳에 aria 속성 사용 (스크린리더 대응)
- 인라인 스타일 금지, CSS/JS는 별도 파일로 분리
- 단위: font는 rem, 레이아웃은 %, fr, clamp() 우선 (px 고정 지양)
- 외부 라이브러리는 꼭 필요할 때만 (CDN 1~2개 이내)
- 주석은 섹션 구분용으로만 간단히

# 폴더 구조
```
/                       포트폴리오 메인 (GitHub Pages 첫 화면)
├─ index.html
├─ css/ (reset.css, common.css, style.css)
├─ js/ (main.js)
├─ images/
├─ projects/             개인 작업 사이트 (유형 표는 docs/CODING_GUIDE.md 0-1)
│  ├─ garden-guide/     우리집 텃밭 수첩
│  ├─ menu/             오늘 뭐 먹지? (‘귀여운 화면’ 버튼으로 밥풀이 테마 전환)
│  ├─ politics-news/    오늘의 정치 소식 (scraper/를 GitHub Actions가 하루 3번(07·12·18시) 실행해 data/news.json 갱신)
│  ├─ easy-phone/       쉬운 폰 배우기 (어르신 스마트폰·키오스크 사용법, guides/)
│  ├─ pill-check/       아 맞다 약! (실서비스·시니어, 메인 카드 있음. 푸시는 services/pill-push)
│  ├─ dopamine-menu/    도파민 메뉴판 (실서비스·메인 카드 없음, **Next.js 예외**, 주소 phonedownplz.com, 배포는 scripts/deploy-dopamine-menu.sh(빌드 포함). 광고 설정은 public/js/ads.js. 숏폼 대신 고르는 딴짓 메뉴판. 노약자 전용이 아니라 스마트폰에 익숙한 세대 대상 — 심플한 앱 느낌, 글자 크기·고대비 대신 기기 다크 모드를 따름. 활동 목록은 data/activities.json에서 고침. 디자인 기준은 DESIGN.md, 코드 구조는 FRONTEND.md, 호스팅·배포는 BACKEND.md, 방문 통계 설정은 ANALYTICS.md)
│  ├─ phone-timer/      자라는 시간 (실서비스·메인 카드 없음. 폰 내려놓기 타이머. 식물 종류·해금 기준은 js/plants.js, 배지는 js/badges.js에서 고침, 주소 끝 ?fast로 1분=1초 확인. 디자인 기준은 DESIGN.md, 코드 구조는 FRONTEND.md)
│  ├─ meongtime/        멍타임 / Space Out (실서비스·메인 카드 없음, **Next.js 예외**, 한국어 + 영어(/en/). 모닥불·비·눈 풍경을 켜두고 보는 멍때리기 사이트. 풍경은 src/lib/scenes.ts, 소리(Web Audio)는 src/lib/audio.ts, 문구는 src/lib/i18n.ts. AWS 계정 meongtime · 시드니, 배포는 CodeBuild `meongtime-deploy`가 scripts/deploy-meongtime.sh 실행. 작업 시작 전 SESSION_NOTES.md → README.md · DEPLOY.md)
│  ├─ golmok-page/      골목페이지 (동네 카페·식당 한 장짜리 가게 페이지 제작 서비스, 주소 golmokpage.com. 홍보 사이트·디지털 명함 card/·넘겨 보는 소개 화면 intro/는 일반·실서비스(가게 홈페이지를 맡길 사장님 대상, 글자 크기·고대비 버튼 없음). 홍보 사이트(index.html · css/home.css · js/main.js)는 사진과 체험이 주인공 — 흰 바탕 + 먹남색 + 주황, 첫 화면은 고른 예시 가게 색을 따라감. 사업자등록 전이라 '곧 시작해요 · 상담만 받아요'를 보여 주고 요금은 index.html·intro/ 안에 주석으로 둠(푸는 순서는 PLAN.md 5번). card/·intro/·처리방침·이용약관 terms/는 아이콘의 초록·주황·크림, 예시 가게는 demo/cafe(모래시계 커피) · demo/gukbap(둥근솥국밥) · demo/restaurant(솥밥집 고요) (가상 가게, 일반. 맨 위 [사장님 체험하기]는 예시에만, 화면은 shop-kit/demo.css), **가게 페이지는 shop.json만 고치고 `node scripts/build-shops.mjs` 실행(index.html 직접 수정 금지), 공용 동작·테마(navy 남색·크림·살구 / sign 간판 노랑·검정·초록 / paper 한지·도장)는 shop-kit/. 색은 테마마다 바탕 2 + 강조 1, 빨강은 '오늘 쉬어요' 띠에만**, 사장님용 소식 올리기 도구 post-tool/와 휴무 관리 화면 admin/는 시니어. AWS 계정 golmok-page · 시드니, 배포는 CodeBuild `golmok-page-deploy`가 buildspec.yml 실행. 휴무 서버는 services/golmok-api. 기획은 PLAN.md. 화면에 보이는 글에는 '웹 퍼블리셔'라는 말을 쓰지 않음 — 문구 규칙은 PLAN.md 7-1)
│  └─ workout-planner/  핏루틴 (운동 루틴 플래너. 첫 화면에서 일반용/노약자용과 화면 밝기(자동=기기 다크 모드 설정 따름 / 밝게·어둡게 직접 고정) 선택. 루틴·자세 팁은 각 HTML에서 직접 고침)
├─ services/
│  ├─ pill-push/       아 맞다 약! 웹 푸시 알림 서버 (AWS SAM · Lambda, 올리는 법은 README.md)
│  ├─ golmok-api/      골목페이지 휴무 입력 서버 (AWS SAM · Lambda · DynamoDB, 시드니. 올리는 법은 README.md)
│  └─ sns-autopost/    도파민 메뉴판 인스타그램 자동 게시 (Lambda + 매일 21:30 예약, 게시물은 사이트 버킷 sns/queue.json, 자세한 건 README.md)
├─ docs/                작업 규칙 문서 (포트폴리오에는 노출하지 않음)
│  ├─ CODING_GUIDE.md
│  ├─ CSS_GUIDE.md
│  └─ guide/            가이드 HTML 뷰어 (build.py로 생성)
└─ CLAUDE.md
```
- 사이트마다 index.html · css/ · js/ · images/ 구조를 똑같이 둔다
- 새 개인 작업은 `projects/사이트이름/`에 추가하고, 대상·운영 유형을 `docs/CODING_GUIDE.md` 0-1 표와 위 목록에 적는다
- 포트폴리오 사이트는 메인 index.html의 "직접 만든 사이트"에 카드를 단다 (실서비스는 선택)

# 참고 가이드
- 전체 코딩 규칙: `docs/CODING_GUIDE.md` (HTML · CSS · JS · 서버·배포 · 작업 방식 · 체크리스트)
- CSS 세부 규칙: `docs/CSS_GUIDE.md`
- 두 문서와 이 파일이 다르면 이 파일(CLAUDE.md)을 우선한다
- **가이드 HTML 자동 갱신:** `CODING_GUIDE.md` 또는 `CSS_GUIDE.md`를 수정하면, 같은 작업 안에서 반드시 `python3 docs/guide/build.py`를 실행해 `docs/guide/index.html`, `docs/guide/css.html`을 다시 만든다 (`markdown` 패키지가 없으면 `pip install markdown`)
- `docs/guide/*.html`은 직접 고치지 않는다. 가이드 내용은 md 파일이 원본이고, 페이지 모양은 `docs/guide/css/`, `docs/guide/js/`, `docs/guide/build.py`의 틀에서 고친다

# 작업 방식
- 수정 전 기존 파일과 스타일을 먼저 확인하고 톤을 맞출 것
- 요청한 것만 수정하고, 관련 없는 파일은 건드리지 않기
- 디자인 제안 시 그 사이트 대상(시니어 / 일반)의 사용성 관점에서 왜 그렇게 했는지 한 줄로 근거 설명
- 완료 후 변경한 파일과 내용을 2~3줄로 요약
- 한국어로 답변, 코드 주석도 한국어

# 응답 효율
- 설명은 최소화하고, 변경된 코드 부분만 출력
- 요청과 관련된 파일만 읽기
- 전체 파일 재출력 금지 (새 파일 생성 시 제외)

# 완료 체크리스트
- [ ] 모바일(375px) / 태블릿 / PC 확인
- [ ] 브라우저 글자 200% 확대 시 깨짐 없음 (시니어: "아주 크게"·고대비도)
- [ ] 텍스트 대비 7:1 목표 (최소 4.5:1), 어두운 화면 포함
- [ ] 키보드만으로 전체 기능 사용 가능
- [ ] 터치 영역 48px 이상 (시니어 3.5rem)
- [ ] 콘솔 에러 없음
- [ ] Lighthouse 접근성 95점 이상, SEO 90점 이상
- [ ] 크로스브라우저 (Chrome, Safari, Edge)
- [ ] (실서비스) 처리방침·문의처, 공유 미리보기, 검색·AI 검색(FAQ·JSON-LD·sitemap·llms.txt), 아이폰 Safari·안드로이드 Chrome 실기기 확인

# side-project
직접 만든 정적 사이트와 실제로 운영하는 작은 웹 서비스 모음. 답변·주석·커밋 메시지는 한국어로 쓴다.

# 작업 전에 읽을 것
- 그 사이트 폴더의 `SESSION_NOTES.md`. 없으면 `PLAN.md`
- 화면 작업은 `DESIGN.md`, 배포는 `DEPLOY.md` 또는 `BACKEND.md`
- 공통 규칙은 `docs/CODING_GUIDE.md`, CSS는 `docs/CSS_GUIDE.md`에서 필요한 장만 읽는다
- 화면·코드 규칙이 서로 다르면 사이트별 문서 > 이 파일 > `docs/` 가이드 순서로 따른다. 아래 "작업 방식"의 확인받는 것은 어느 문서보다 먼저다
- 문서에 이미 정해진 것은 다시 묻지 않는다. 바꾸자고 할 때는 예전 결정과 이유를 함께 말한다

# 사이트별로 알아 둘 것
| 폴더 | 대상 | 주의할 점 |
|---|---|---|
| `/` · `garden-guide` · `menu` · `politics-news` · `easy-phone` | 시니어 | 포트폴리오. main에 머지하면 GitHub Pages에 바로 공개. `politics-news`의 `data/news.json`은 GitHub Actions가 하루 3번 갱신 |
| `workout-planner` | 일반 + 시니어 | 포트폴리오. 첫 화면에서 고른 쪽 기준을 전체에 적용 |
| `pill-check` (아 맞다 약!) | 시니어 | 실서비스. 배포는 `scripts/deploy-pill-check.sh`, 푸시 서버는 `services/pill-push` |
| `golmok-page` | 일반 (`admin/`·`post-tool/`은 시니어) | 실서비스. 가게 페이지는 `shop.json`만 고치고 `node scripts/build-shops.mjs` 실행, 만들어진 `index.html`은 직접 고치지 않기. 휴무 서버는 `services/golmok-api`. 사업자등록 전이라 요금은 주석으로 둠(푸는 순서는 PLAN.md 5번). 문구 규칙은 PLAN.md 7-1 |
| `daily-event` (소소 우체국) | 일반 | 실서비스. `feature/daily-event` 브랜치에 있음. `ADSENSE.md`도 읽기. 보이는 변경은 `EN_SYNC.md`에 한 줄 추가 |
| `dopamine-menu` | 일반 | 실서비스. 활동 목록은 `data/activities.json`, 광고는 `public/js/ads.js`. 인스타·유튜브 자동 게시는 `services/sns-autopost` |
| `meongtime` (가만히 / Space Out) | 일반 | 실서비스. 문구는 `src/lib/i18n.ts`에서 한국어·영어를 함께 고치기. 폴더·AWS 이름은 meongtime 그대로 |
| `sowontap` (소원탑) | 일반 | 실서비스, 주소 sowontop.com(도메인은 sowont**o**p, 이름·폴더·자원은 sowont**a**p), 검색 노출 전. 돌탑 쌓기 3D 게임(three.js + Rapier). 정한 것과 지금 상태는 `PLAN.md`, 화면은 `DESIGN.md`, 배포는 `DEPLOY.md`. 손맛 값은 `src/game/game.ts`의 `TUNE`. 탑 저장·실시간 서버는 `services/sowontap-api` (처리방침 `app/privacy`와 보관 기간을 맞출 것) |
| `phone-timer` (자라는 시간) | 일반 | 실서비스, 오픈 미정. 주소 끝 `?fast`로 1분을 1초로 확인 |
| `life-calc` (생활 계산기) | 일반 | `feat/life-calc` 브랜치에 있음. 포트폴리오 문구 없이 광고를 붙이는 사이트 |

새 사이트는 `projects/사이트이름/`에 만들고, 위 표와 `docs/CODING_GUIDE.md` 0-1 표에 적는다.

# 스택
- 기존 사이트는 지금 쓰는 스택을 유지한다
  - Next.js + TypeScript(정적 내보내기): `dopamine-menu`, `meongtime`, `sowontap`
  - Vite + React: `daily-event`
  - 나머지: HTML · CSS · Vanilla JS (빌드 도구 없음)
- 새 사이트는 대상(시니어 / 일반)과 스택을 먼저 묻는다. 간단하면 Vanilla, 화면과 기능이 많으면 React나 Next.js를 추천한다
- 라이브러리는 꼭 필요할 때만 추가한다

# 화면 기준
자세한 수치는 `docs/CODING_GUIDE.md` 6장.
- 공통: 본문 16px 이상, 대비 4.5:1 이상(목표 7:1), 터치 48px 이상, 키보드로 모두 사용 가능, 200% 확대에서 안 깨짐, `prefers-reduced-motion` 존중
- 시니어: 본문 18px, 터치 3.5rem, 대비 7:1, 글자 크기 3단계, 고대비, "처음으로" 버튼
- 모바일 375px부터 만들고 768px / 1024px에서 넓힌다
- 색·크기는 CSS 변수(`:root`)로, 클래스는 BEM으로. 인라인 스타일은 쓰지 않는다
- 한 줄은 40~60자 안팎, 강조색은 1~2가지
- 처음 · 비어 있음 · 불러오는 중 · 실패 화면을 빠뜨리지 않는다

# 디자인
흔한 템플릿처럼 보이지 않는 것이 중요하다. 위 화면 기준은 지키면서 구성과 분위기를 그 사이트답게 만든다.
- 새 사이트의 첫 화면을 만들거나 화면을 크게 바꿀 때는 구성이 서로 다른 시안 2~3개를 먼저 보여 주고, 고른 뒤에 만든다
- 시안마다 그 사이트에서만 볼 수 있는 것 하나를 정한다. 서비스의 물건이나 행동에서 가져온다
- 사진·체험·실제 화면을 글보다 앞에 둔다
- 쓰지 않는 구성: 가운데 정렬 큰 제목 + 버튼 두 개, 똑같은 카드 세 장, 보라·파랑 그라데이션, 제목마다 붙는 작은 영문 라벨, 아이콘 대신 이모지
- 기존 사이트에 화면을 더할 때는 그 사이트의 `DESIGN.md`와 지금 화면의 톤을 따른다
- 시니어 사이트는 "노약자도 쉽게 쓸 수 있는 UI/UX"가 먼저다. 화려함보다 명확함과 편안함을 고른다
- 정한 방향과 버린 안은 `DESIGN.md`나 노트에 남긴다

# 작업 방식
- 요청한 것만 고치고 관련 없는 파일은 건드리지 않는다
- 브랜치 → PR → main 머지까지 직접 한다. 커밋은 `종류: 한국어 요약` (feat · fix · style · refactor · docs · chore)
- 먼저 확인받는 것: 실서비스 배포, 유료 서비스와 비용이 드는 AWS 자원, 데이터 삭제, 요금·약관·처리방침 내용
- 저장소가 공개라서 비밀번호 · 토큰 · 사장님 개인 연락처를 넣지 않는다
- GitHub Actions에 AWS 권한을 주지 않는다. AWS는 시드니(`ap-southeast-2`)를 쓰고, CloudFront에 붙는 인증서와 WAF만 `us-east-1`
- 운영 중인 AWS 자원을 만들거나 바꾸기 전에 노트에서 이미 있는지 확인하고, 바꾼 뒤 바로 노트에 적는다
- 서버에 저장하는 것이나 방문 분석이 생기면 처리방침을 먼저 고친다
- `docs/*_GUIDE.md`를 고치면 `python3 docs/guide/build.py`를 실행한다. `docs/guide/*.html`은 직접 고치지 않는다

# 확인 명령
| 사이트 | 명령 (그 폴더에서) |
|---|---|
| `dopamine-menu` | `npm run typecheck && npm run build && npm test` |
| `meongtime` · `sowontap` | `npm run typecheck && npm run build` |
| `daily-event` | `npm run build && npx vite preview --port 4180` |
| `golmok-page` | `node scripts/build-shops.mjs` (`shop.json`이 틀리면 멈춤) |
| 그 밖 | 로컬 서버로 열어 확인 |

# 끝내기 전에
- [ ] 375px · 768px · 1280px 스크린샷을 직접 보고, 가로 스크롤과 콘솔 에러가 없는지 확인
- [ ] Lighthouse 접근성 95점 이상, SEO 90점 이상
- [ ] 실서비스는 `docs/CODING_GUIDE.md` 10장의 실서비스 항목도 확인
- [ ] 새로 정한 것과 지금 상태를 그 사이트의 노트(`SESSION_NOTES.md`, 없으면 `PLAN.md`)에 기록 (날짜 · 결정 · 이유 · 버린 안). 둘 다 없을 때만 `SESSION_NOTES.md`를 만들기
- [ ] 바꾼 내용을 2~3줄로 요약하고, 확인하지 못한 것(아이폰 실기기 등)은 따로 적기

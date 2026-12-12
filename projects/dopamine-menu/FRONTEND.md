# 도파민 메뉴판 프론트엔드 가이드

도파민 메뉴판의 화면 코드가 어떻게 짜여 있고, 고칠 때 무엇을 지켜야 하는지 정리한 문서입니다.
모양(색·글자·간격)은 [`DESIGN.md`](DESIGN.md), 저장소 공통 규칙은 `docs/CODING_GUIDE.md`를 따릅니다. 이 문서와 코드가 다르면 **코드를 기준으로 이 문서를 고칩니다.**

- **Next.js 16 + React 19 + TypeScript**, 정적 내보내기(`output: 'export'`). 저장소에서 이 사이트만 프레임워크를 쓴다 (CLAUDE.md 예외)
- 서버 없음. `next build`가 `out/`에 HTML · JS · CSS를 만들고 그대로 S3에 올린다. 기록은 모두 이용자 브라우저(localStorage)
- 외부 파일은 Pretendard 글꼴 CDN, 구글 애널리틱스, (승인 후) 애드센스뿐

---

## 1. 파일

```
dopamine-menu/
├─ app/                       페이지 (파일 하나 = 주소 하나, 빌드하면 out/주소.html)
│  ├─ layout.tsx              모든 페이지 공통: <html lang="ko">, 글꼴, CSS, 본문 바로가기, 아이콘 모음, 통계 · 광고 스크립트
│  ├─ page.tsx                메인 (/ → index.html). 메타 · JSON-LD + <MenuApp>
│  ├─ list/page.tsx           딴짓 전체 목록 (list.html). activities.json으로 빌드할 때 HTML을 만듦
│  ├─ guides/page.tsx         읽을거리 모음 (guides.html)
│  ├─ [slug]/page.tsx         읽을거리 글 한 편 (before-sleep.html 등). 내용은 lib/articles.ts
│  ├─ guide/page.tsx          이용 방법 (guide.html)
│  ├─ faq/page.tsx            자주 묻는 질문 모음 (faq.html, 갈래별 + FAQPage JSON-LD)
│  ├─ news/page.tsx           메뉴판 소식 (news.html, 내용은 lib/news.ts)
│  ├─ about/page.tsx          소개 · 만든 이유 (about.html)
│  ├─ privacy/page.tsx        개인정보 처리방침 (privacy.html)
│  └─ not-found.tsx           없는 주소 (404.html)
├─ components/
│  ├─ Header · Footer · Sprite · Icon · JsonLd · AdSlot · RichText
│  └─ menu/                   메인 화면 (브라우저에서 동작하는 'use client' 부품)
│     ├─ MenuApp.tsx          상태 · 동작 전부 (아래 부품을 조립)
│     ├─ TimeTabs · PlacePicker · Ticket · TimerPanel · StampBoard · InstallPrompt · WelcomeDialog
├─ lib/
│  ├─ activities.ts           activities.json 읽기, 시간 · 장소 · 종류 이름, 개수(COUNTS)
│  ├─ menu.ts                 규칙 (저장값 읽기, 뽑기, 바꾸기 횟수) — 화면과 상관없는 순수 함수
│  ├─ storage.ts              localStorage 키 · 읽기 · 쓰기 (못 쓰면 메모리)
│  ├─ date.ts                 날짜 · 시계 표시
│  ├─ shareImage.ts           도장판 공유 이미지(canvas)
│  ├─ track.ts                통계 이벤트 보내기, 광고에 화면 바뀜 알리기
│  ├─ articles.ts             읽을거리 글
│  ├─ faq.ts                  자주 묻는 질문 (갈래별. home: true 4개는 메인에도)
│  ├─ news.ts                 메뉴판 소식 (새 소식은 맨 위에 — 메인 '최근 소식' 줄이 첫 항목을 보여 줌)
│  ├─ meta.ts · site.ts       페이지 메타 태그 · 주소 · 사이트 이름 · 공식 SNS(SOCIAL)
├─ data/activities.json       활동 목록 (활동은 여기서만 고침)
├─ styles/                    reset.css → common.css → style.css (예전 정적 버전 그대로, BEM)
├─ public/                    그대로 복사되는 파일
│  ├─ images/ · manifest.webmanifest · robots.txt · sitemap.xml · llms.txt · IndexNow 키(.txt)
│  └─ js/analytics.js · js/ads.js   통계 · 광고 (설정값은 파일 맨 위)
├─ tests/smoke.mjs            빌드 결과 스모크 테스트
└─ next.config.ts · tsconfig.json · package.json
```

**주소 규칙**
- 주소는 예전 그대로 `.html`로 끝난다 (`/list.html`). 링크는 `<a href="/list.html">`로 쓴다 (`lib/site.ts`의 `PATHS`)
- 공식 SNS 계정은 `lib/site.ts`의 `SOCIAL` 한 곳에서 고친다. 푸터 "공식 계정" 링크와 메인·소개 페이지 구조화 데이터의 `sameAs`가 함께 바뀐다
- 페이지 사이 이동은 일반 링크(새로 불러오기)다. Next의 `<Link>` 클라이언트 이동은 쓰지 않는다
- 확장자 없이 들어와도(`/list`) CloudFront 함수가 `.html`로 보낸다

**새 페이지 · 글**
- 푸터 '메뉴판 안내 창구' 타일 7개는 `components/Footer.tsx`의 `DESK`에서 고친다. 지금 페이지는 `aria-current`로 테두리 강조
- 큰 변화가 생기면 `lib/news.ts` 맨 위에 소식을 추가한다 (메인 '최근 소식' 줄이 자동으로 바뀜)
- 새 글: `lib/articles.ts`에 추가하면 페이지 · 읽을거리 목록 · "다른 읽을거리"가 자동으로 생긴다. `public/sitemap.xml` · `public/llms.txt`에는 손으로 추가
- 페이지 내용을 고치면 `public/sitemap.xml`의 그 주소 `lastmod`를 그날 날짜로 바꾼다 (배포 때 IndexNow가 이 날짜로 바뀐 주소를 골라 보냄)
- 활동 수는 `COUNTS`로 화면 · 메타 · JSON-LD에 자동 반영된다. `public/llms.txt`의 숫자만 손으로 고친다

---

## 2. 메인 화면 흐름과 상태

한 페이지 안에서 섹션을 숨기고 보여 준다. 상태는 모두 `MenuApp`의 `useState`에 있다.

```
[뽑기 전] ─오늘의 추천 뽑기→ [뽑은 뒤] ─다른 거(하루 3번)→ [뽑은 뒤]
                                │이걸로 할게요
                                ▼
                          [타이머 진행] ─시간 끝 / 다 했어요→ 도장 → [뽑기 전] + 도장판 갱신
                                │그만하기
                                ▼
                          [뽑은 뒤] (뽑은 메뉴 그대로)
```

| 상태 | 화면 | 판단 기준 |
|---|---|---|
| 불러오기 전 | 빌드된 HTML(5분 · 뽑기 전 · 빈 도장판), 뽑기 버튼 비활성 | `isLoaded === false` |
| 뽑기 전 | 카드 앞면(?), [오늘의 추천 뽑기] | 지금 탭 시간대에 오늘 뽑은 메뉴가 없음 |
| 뽑은 뒤 | 카드 뒷면, [이걸로 할게요] [다른 거] | `today.picks[시간]`이 있음 |
| 타이머 | 메뉴판 숨김, `TimerPanel` 보임 | `timer`가 있음 |
| 타이머 완료 | "시간이 다 됐어요", 00:00 | `timer.isDone` |
| 저장 불가 | 위쪽 안내 문구 | `isStorageOk() === false` |

- **빌드된 HTML은 기본 화면**이다. 브라우저에서 `useLayoutEffect`로 저장값을 읽은 뒤 이어서 보여 준다 (서버 렌더 결과와 처음 화면이 같아야 hydration 오류가 안 남)
- 저장된 카드는 처음에 뒤집기 연출 없이 보여 주고(`data-instant`), 그다음부터 연출한다
- 날짜에 따라 달라지는 것(이번 주 날짜, 오늘 표시)은 저장값을 읽은 뒤에만 그린다
- 활동 데이터는 빌드할 때 JS에 들어가서 "불러오기 실패" 상태는 없다

---

## 3. 활동 데이터 (`data/activities.json`)

```json
{
  "categories": { "move": "몸 움직이기", "hand": "손으로 하기", "tidy": "정리", "outside": "바깥", "rest": "쉬기" },
  "activities": [
    { "id": "t5-01", "time": 5, "title": "창문 열고 바깥 소리 3가지 찾기", "desc": "…", "category": "rest", "place": "home" }
  ]
}
```

| 필드 | 규칙 |
|---|---|
| `id` | `t{시간}-{두 자리 번호}`. **한 번 정하면 바꾸거나 다른 활동에 다시 쓰지 않는다** (오늘 뽑은 메뉴·최근 목록이 id로 저장됨) |
| `time` | `5`, `15`, `30` 중 하나. 다른 값이면 빠짐 |
| `title` · `desc` | 한 줄 제목, 한 문장 설명 |
| `category` | `categories`의 키. 없으면 "딴짓" |
| `place` | `home`(집 안에서) / `out`(밖에 나가야 함). 없으면 `home`. 창가·베란다는 `home` |

- 작성 기준: 준비물 없이, 혼자, 안전하게, 한 문장으로. 시간대별 30개 안팎
- JSON을 고치면 **다시 빌드해야** 화면에 반영된다 (배포 스크립트가 빌드함)

---

## 4. 저장소 (localStorage) — 키 이름은 예전 정적 버전과 같음

| 키 | 내용 | 언제 새로 시작하나 |
|---|---|---|
| `dopamine-today` | `{ date, changesLeft, picks: { 5: id, 15: id, 30: id } }` | 날짜가 바뀌면 |
| `dopamine-recent` | `{ 5: [id×3], 15: [...], 30: [...] }` | 안 지움 |
| `dopamine-timer` | `{ id, title, desc, category, time, startAt, duration, isDone }` | 도장 찍기 · 그만하기 때 삭제 |
| `dopamine-stamps` | `{ weekStart, items: [{ date, id, title, time, category }] }` | 월요일이 바뀌면 |
| `dopamine-place` | `all` / `home` / `out` | 안 지움 |
| `dopamine-intro` | `seen` | 안 지움 |
| `dopamine-install` | `done` 또는 [다음에]를 누른 시각(ms) | 안 지움 |

- 읽기 · 쓰기는 `lib/storage.ts`의 `store` · `readJSON` · `writeJSON`으로만 한다. 읽은 값은 `lib/menu.ts`의 `load*`가 형식을 확인한다
- **키 이름을 바꾸면 기존 이용자 기록이 사라진다.** 새 키는 `dopamine-` 접두어 + 처리방침 2번 표에 추가

---

## 5. 규칙 (`lib/menu.ts`)

| 규칙 | 구현 |
|---|---|
| 첫 뽑기는 무료, 바꾸기 하루 3번 | `CHANGE_LIMIT = 3`, [다른 거]마다 `changesLeft - 1`. **세 시간대가 함께 쓴다** |
| 탭을 오가도 공짜 뽑기 없음 | 시간대마다 뽑은 메뉴를 그날 동안 `picks`에 유지 |
| 장소 | 뽑기 후보를 `place`로 거름. 이미 뽑은 카드는 그대로 (장소를 바꿔 공짜로 다시 뽑는 것을 막음) |
| 최근 3개 제외 | `RECENT_SIZE = 3`. 후보가 없으면 지금 메뉴만 빼고, 그래도 없으면 전체에서 |
| 도장 찍으면 그 시간대 새로 뽑기 | 도장 찍은 시간대의 `picks`를 지움 |
| 날짜 · 주가 바뀜 | 동작할 때와 화면으로 돌아올 때(`visibilitychange`) 다시 확인 |

---

## 6. 타이머 · 첫 방문 소개 · 공유 · 홈 화면 추가

**타이머**
- 시작할 때 `startAt`, `duration`을 저장하고 남은 시간 = `startAt + duration - Date.now()`. 화면을 끄거나 새로고침해도 정확하다
- 1초 `setInterval`은 `now`를 바꿔 다시 그리게 할 뿐 시간을 세지 않는다. 타이머가 없거나 끝나면 멈춘다
- 진행 중에는 탭 제목 앞에 `04:59 남음 · `, 끝나면 `다 했어요! · `

**첫 방문 소개 (`WelcomeDialog`)**
- 처음 들어오면 화면 전체 `<dialog>`로 5장 소개. 닫으면 `dopamine-intro = seen`. 푸터 [처음 소개 다시 보기]로 다시 열기
- 제목이 한 글자씩 써지고(60ms, `requestAnimationFrame`) 다 써지면 설명이 나타남. 써지는 중에 [다음]을 누르면 바로 다 보임. 움직임 줄이기 설정이면 처음부터 다 보임
- 낭독기는 제목 전체(`sr-only`)를 읽고, 장이 바뀌면 aria-live가 "2/5. 제목 설명"을 읽음
- [건너뛰기] · Esc · [메뉴판 열기]는 모두 `dialog.close()` → `onClose` 한 곳에서 저장 · 포커스 복귀

**공유 이미지** — 도장이 1개 이상이면 [도장판 이미지로 공유]. `lib/shareImage.ts`가 canvas로 1080×1350 PNG(밝은 색 고정, 최근 5개)를 그려 공유 창 또는 내려받기. 서버로 보내는 것 없음

**홈 화면에 추가 (`InstallPrompt`)** — 휴대폰(`pointer: coarse`)에서 도장을 찍은 직후, 앱으로 열지 않았다면 도장판 아래에 안내. 안드로이드 Chrome은 `beforeinstallprompt` 설치 창, 아이폰 Safari 등은 방법을 글로. [다음에]는 7일 동안 다시 안 띄움

---

## 7. 접근성

- **탭**: `role="tablist"` / `tab` / `tabpanel`. 방향키 ←→(끝에서 처음으로), Home, End로 이동하며 바로 선택. 선택된 탭만 `tabIndex=0`
- **포커스 이동**: 동작 뒤 다음에 볼 곳으로. `MenuApp`의 `focusNext`에 넣어 두면 그린 다음에 옮긴다

| 동작 | 포커스 |
|---|---|
| 뽑기 | 카드 제목 |
| 다른 거 | [다른 거] 그대로 (다 쓰면 카드 제목) |
| 이걸로 할게요 | 타이머 제목 |
| 도장 찍기 | 도장판 제목 |
| 그만하기 | [이걸로 할게요] |
| 소개 닫기 | 연 버튼, 없으면 "얼마나 쉴까요?" |

- **결과 알림**: 모든 동작은 `say()`로 `role="status"`에 한 문장. 같은 문장도 다시 읽히게 비웠다가 다음 프레임에 씀
- 타이머 숫자는 `role="timer"`(매초 읽지 않음). 시작 · 끝만 알림
- 카드 뒷면/앞면은 `inert` + `aria-hidden`으로 보이는 면만 읽힘
- 데이터는 JSX로만 넣는다. `dangerouslySetInnerHTML`은 JSON-LD에만

---

## 8. CSS (`styles/`)

- 예전 정적 버전 CSS를 그대로 쓴다. `layout.tsx`에서 `reset → common → style` 순서로 불러옴. CSS Modules · Tailwind는 쓰지 않는다
- 색은 `var(--color-*)` 토큰만. 다크 모드는 `common.css`의 `@media (prefers-color-scheme: dark)`에서 토큰 값만 바꿈
- BEM 블록: `header` `note` `intro` `section-title` `time-tabs` `place` `order` `ticket` `timer` `board` `install` `faq` `ad` `footer` `ideas` `article` `guides` `policy` `welcome`
- 3D 뒤집기: `.ticket`(perspective) → `.ticket__inner`(회전) → `.ticket__face`(겹치기). [다른 거]의 회전은 `Ticket`의 `key`를 바꿔 애니메이션을 다시 시작

---

## 9. 광고 (`public/js/ads.js`)

- `client` · `domain` · `slots`가 모두 차 있고 접속 주소가 `domain`일 때만 애드센스를 불러와 `[data-ad]` 자리(`components/AdSlot.tsx`)를 보여 준다
- 자리 이름: `bottom`(메인 도장판 아래) · `list`(목록 맨 아래) · `article`(글 맨 아래). 늘릴 때는 `<AdSlot name="…">`과 `slots`에 같은 이름
- 스크립트 주소에 `client`를 붙이지 않아 **자동 광고가 켜지지 않는다**
- 첫 방문 소개가 열려 있거나(`html[data-intro="open"]`) 타이머 중(`html[data-timer="on"]`)에는 광고를 불러오지 않고 `dopamine:screen-change`를 기다린다. 타이머 중에는 CSS로 숨김 (구글 정책: 화면에서 눈을 떼는 게 목적인 화면엔 광고 금지). 표시는 `MenuApp`이 붙인다

---

## 10. 검색 · AI 검색

- 페이지마다 `lib/meta.ts`의 `pageMeta()`로 설명 · canonical · 공유 미리보기를 만든다
- JSON-LD: 메인 `WebApplication` + `FAQPage`, 목록 `ItemList`, 읽을거리 `CollectionPage`, 글 `Article` + `BreadcrumbList`, 소개 `AboutPage`
- 자주 묻는 질문은 `lib/faq.ts` 하나에서 화면과 JSON-LD가 같이 쓴다. `FAQPage` JSON-LD는 질문이 전부 보이는 `faq.html`에만 넣고, 메인에는 4개만 보여 주고 [질문 N가지 모두 보기]로 보낸다
- 네이버 소유 확인 태그는 `app/page.tsx`의 `verification`

---

## 11. 방문 통계 이벤트 (`public/js/analytics.js` → `window.dopamineTrack`)

컴포넌트는 `lib/track.ts`의 `track(이름, 값)`만 부른다. analytics.js가 꺼져 있으면(localhost · ID 없음) 아무 일도 없다.

| 이벤트 | 언제 | 값 |
|---|---|---|
| `draw_menu` | [오늘의 추천 뽑기] | `menu_time`, `place`, `category` |
| `change_menu` | [다른 거] | `menu_time`, `changes_left` |
| `start_activity` | [이걸로 할게요] | `menu_time`, `category` |
| `stamp` | 도장 찍기 | `menu_time`, `category`, `week_total`, `timer_finished` |
| `quit_activity` | 그만하기 | `menu_time` |
| `share_board` | 도장판 이미지 | `method`(share · download) |
| `install_prompt` | 홈 화면 추가 안내 | `step`(shown · accepted · dismissed · steps · later) |

활동 이름 · id · 도장 목록은 보내지 않는다 (처리방침 4번). 새 매개변수는 GA 맞춤 측정기준에도 등록 (ANALYTICS.md)

---

## 12. 만들기 · 확인

```bash
cd projects/dopamine-menu
npm install            # 처음 한 번 (Node.js 20.9 이상)
npm run dev            # 개발 서버 http://localhost:3000 (고치면 바로 반영)
npm run typecheck      # 타입 검사
npm run build          # out/ 만들기
npm test               # out/으로 핵심 흐름 스모크 테스트 (크롬 필요, CHROME_PATH)
```

- 처음 상태로 되돌리기: 개발자 도구 → Application → Local Storage에서 `dopamine-` 키 삭제
- 타이머 끝을 빨리 보기: `dopamine-timer`의 `startAt`을 줄이고 새로고침 (예: 300000 = 5분 전)
- 다크 모드 · 움직임 줄이기: 개발자 도구 → Rendering

**올리기 전 체크**
- [ ] `npm run typecheck` · `npm run build` · `npm test` 통과
- [ ] 375px · 768px · 1280px에서 가로 스크롤 없음, 밝은 · 어두운 화면 대비
- [ ] 키보드만으로 탭 이동 → 뽑기 → 시작 → 도장
- [ ] 새로고침해도 뽑은 메뉴 · 남은 횟수 · 타이머 · 도장 유지
- [ ] 콘솔 에러(hydration 포함) 없음

---

## 13. 하지 않는 것

- 활동 `id` · localStorage 키 이름 바꾸기
- 서버가 필요한 Next 기능 (API 라우트, `cookies()`, ISR, 미들웨어, `next/image` 최적화) — 정적 내보내기라 빌드가 실패한다
- `<Link>` 클라이언트 이동 (주소가 `.html`이라 새로 불러오기로 이동)
- 데이터를 `dangerouslySetInnerHTML`로 넣기 (JSON-LD 제외), `alert` · `confirm` · `prompt`
- `setTimeout`으로 순서 맞추기 (시간은 `Date.now()` 차이로)
- 화면 안에 다크 모드 · 글자 크기 전환 버튼 (기기 설정을 따름)

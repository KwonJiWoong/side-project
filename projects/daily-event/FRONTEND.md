# 소소 우체국 — 프론트엔드 가이드

화면 코드가 어떻게 짜여 있고, 고칠 때 무엇을 지켜야 하는지 정리한 문서입니다.
모양(색·글자·간격)은 [`DESIGN.md`](DESIGN.md), 저장소 공통 규칙은 `docs/CODING_GUIDE.md`를 따릅니다. 이 문서와 코드가 다르면 **코드를 기준으로 이 문서를 고칩니다.**

- **이 사이트만 Vite + React** (저장소의 다른 사이트는 Vanilla JS). 마크업·CSS 규칙(시맨틱 태그, BEM, 토큰, 인라인 스타일 금지)은 다른 사이트와 같다
- 서버 없음. 기록은 모두 이용자 브라우저(localStorage)에 저장
- 외부 파일: Pretendard 글꼴 CDN, 고운바탕(Google Fonts), (승인 후) 애드센스

---

## 1. 실행

```bash
cd projects/daily-event
npm install
npm run dev       # 개발 서버 (http://localhost:5173)
npm run build     # dist/ 에 올릴 파일 만들기
npm run preview   # dist/ 미리 보기 (http://localhost:4173)
npm run qr        # SITE.url로 public/images/qr.svg 만들기 (도메인 정한 뒤)
```

- Node 20.19 이상. `node_modules/`, `dist/`는 저장소에 올리지 않는다
- GitHub Pages에서는 이 폴더가 빌드 전 원본이라 열리지 않는다. 배포는 [`BACKEND.md`](BACKEND.md)

---

## 2. 파일

```
daily-event/
├─ index.html              뼈대: <head>(SEO · 공유 미리보기), 아이콘 모음(<symbol>), #root
├─ privacy.html            개인정보 처리방침 (React 없음, CSS만)
├─ stories.html · story-*.html  읽을거리 목록 + 갈래별 글 5편 (글 페이지. 원본 생성 스크립트 없이 직접 고침)
├─ guide.html · about.html · faq.html  이용 방법 · 만든 이유 · 자주 묻는 질문 (React 없음, 글 페이지. faq.html 질문은 빌드 때 faq.js로 채움)
├─ events.html             이벤트 모아보기 — 빌드할 때 events.json으로 목록을 채움 (vite.config.js eventsPagePlugin)
├─ 404.html                없는 주소 안내 (CloudFront 403·404 → 이 페이지)
├─ vite.config.js          빌드 설정 + JSON-LD 넣기, __SITE_URL__ 채우기
├─ src/
│  ├─ main.jsx             React 시작, CSS 불러오기
│  ├─ App.jsx              상태 전부 (유형, 날짜, 기록, 탭) + 화면 배치
│  ├─ config.js            사이트 주소(SITE), 광고 설정(ADS)
│  ├─ components/
│  │  ├─ Header.jsx        사이트 이름 + (PC 메뉴) + 유형 버튼
│  │  ├─ Tabs.jsx          오늘의 초대장 / 이벤트 달력 (PC는 desk: 헤더 안 + 안내 페이지 링크)
│  │  ├─ WeekRail.jsx      PC 오늘 화면 왼쪽: 날짜 + 이번 주 소인
│  │  ├─ LastMemo.jsx      PC 오늘 화면 오른쪽: 지난 한 줄 기록
│  │  ├─ MobileMenu.jsx    모바일 [메뉴] 버튼 + 전체 메뉴 (lib/menu.js)
│  │  ├─ Intro.jsx         첫 방문 소개 편지 5장 (화면 전체, 타자 효과)
│  │  ├─ ThemeSwitch.jsx   테마 고르기 (항공우편 / 파스텔)
│  │  ├─ TypePicker.jsx    유형 고르기 (fieldset + 라디오 카드) + 테마
│  │  ├─ TodayPanel.jsx    봉투 → 초대장 → 도전 중(소인 · 한 줄 기록)
│  │  ├─ Envelope.jsx      봉투 그림
│  │  ├─ InviteCard.jsx    초대장 카드
│  │  ├─ StampMark.jsx     완료 소인
│  │  ├─ CalendarPanel.jsx 월간 달력(소인 찍은 날은 이중 테두리 작은 소인) + 고른 날 상세(그날 소인 · 이전/다음 소인으로 넘기기)
│  │  ├─ HandoffCard.jsx   PC 전용 휴대폰 안내 (QR · 링크 복사)
│  │  ├─ AdSlot.jsx        광고 자리
│  │  ├─ TestBar.jsx       테스트 모드 막대 (#test)
│  │  ├─ Faq.jsx · Footer.jsx · Icon.jsx
│  ├─ data/faq.js          자주 묻는 질문 (분류 · 짧은 답 · 자세히 · main 표시) → 메인 요약 4개 · faq.html 전체 · JSON-LD
│  ├─ data/updates.js      우체국 소식 업데이트 이력 → news.html 이력 · 메인 '최근 소식' 한 줄 (규칙 UPDATES.md)
│  ├─ lib/
│  │  ├─ date.js           날짜 키(YYYY-MM-DD), 달력 칸
│  │  ├─ useMedia.js       미디어 쿼리 훅 (DESK_QUERY = 1024px 이상)
│  │  ├─ entry.js          첫 주소의 ?tab · ?intro · ?source 를 읽고 지움 (분석 켜지기 전)
│  │  ├─ menu.js           모바일 전체 메뉴 마크업 + 열고 닫기 (React 화면 · 글 페이지 공용)
│  │  ├─ pick.js           오늘의 초대장 고르기
│  │  ├─ storage.js        localStorage 읽기·쓰기
│  │  └─ meta.js           유형 · 시간대 · 분류 이름과 아이콘
│  └─ styles/              reset.css → common.css(토큰 · 공통 부품) → style.css(화면 순서)
├─ public/                 그대로 복사되는 파일
│  ├─ data/events.json     이벤트 75개
│  ├─ images/              favicon.svg, icon-180/192/512.png, og-image.png, (qr.svg)
│  ├─ manifest.webmanifest · llms.txt · robots.txt · ads.txt
├─ scripts/make-qr.mjs
└─ PLAN.md · DESIGN.md · FRONTEND.md · BACKEND.md
```

- 아이콘은 `index.html`의 `<svg class="sprite">` 안 `<symbol>`을 `<Icon name="i-이름" />`으로 쓴다 (`i-` UI, `c-` 분류, `t-` 유형)
- 스타일은 `className`으로만. `style={{…}}` 금지

---

## 3. 상태와 저장

`App.jsx` 한 곳에서 관리하고, 바뀔 때마다 localStorage `daily-event` 키에 통째로 저장한다.

```js
{
  v: 1,
  type: 'worker',                // student | worker | free | null(첫 방문)
  handoffClosed: false,          // PC 안내 카드를 닫았는지
  homeTipClosed: false,          // 아이폰 홈 화면 안내(첫 소인 뒤)를 닫았는지
  introSeen: true,               // 소개 편지를 끝까지 봤는지
  theme: 'airmail',              // airmail | pastel
  days: {
    '2026-11-24': {
      type: 'worker',            // 이 초대장을 받을 때의 유형
      eventId: 'w02',            // 지금 초대장
      firstId: 'w01',            // 바꾸기 전 초대장 (바꾼 날만)
      opened: true, swapped: true, accepted: true, done: true,
      memo: '3번 출구 쪽이 더 한산했다'
    }
  }
}
```

| 화면 | 판단 기준 |
|---|---|
| 소개 편지 (화면 전체) | `type`도 `introSeen`도 없음 |
| 유형 고르기 | `type`이 없음, 또는 헤더 버튼을 누름(`picking`) |
| 봉투 | 오늘 기록이 없거나 `opened`가 아님 |
| 초대장 | `opened` && !`accepted` |
| 도전 중 | `accepted` (소인은 `done`) |
| 불러오기 실패 | `status === 'error'` |

- 날짜 키는 **기기 현지 시간**. 1분마다 · 화면 복귀 때 `today`를 다시 계산한다
- 유형을 바꾸면 소인 안 찍은 오늘 기록은 지워 새 유형으로 다시 받는다

---

## 4. 초대장 고르기 (`lib/pick.js`)

1. 이 유형의 이벤트(`types`에 포함)만 남긴다
2. 최근 7일 기록의 `eventId` · `firstId`를 뺀다 (모두 빠지면 빼지 않고 고름)
3. `날짜-유형` 문자열의 해시로 하나를 고른다 → 같은 날 같은 결과
4. 바꾸기는 지금 초대장을 빼고 `-swap1`을 붙인 해시로 고른다

---

## 5. 접근성 처리

- 화면 전환(유형 고르기 ↔ 탭) 때 그 화면 `h2`로 포커스 (`headingRef`). 첫 로드는 옮기지 않음
- 초대장이 나오거나 바뀌면 초대장 제목(`h3`)으로 포커스
- 동작 결과는 `App` 아래 `role="status"` 한 곳에서 알림
- 탭은 `nav` 안 버튼 + `aria-current="page"`, 소인 버튼·달력 날짜는 `aria-pressed`
- 교체 소진은 `disabled` 대신 `aria-disabled` (포커스는 남기고 이유 문구를 읽게)

---

## 6. 도메인 · 광고 연결

1. `src/config.js` → `SITE.url = 'https://도메인/'`
2. `npm run qr` → `public/images/qr.svg` (PC 안내 카드에 QR이 나타남)
3. `npm run build` → `canonical`, `og:url`, `og:image`, JSON-LD `url`이 채워짐 (`SITE.url`이 비어 있으면 그 줄이 빠짐)
4. `public/robots.txt`의 Sitemap 줄, `public/sitemap.xml` 추가
5. 애드센스 승인 뒤 `ADS.client` · `domain` · `slots.bottom`, `public/ads.txt` 게시자 ID

---

## 7. 테스트 모드

주소 끝에 `#test`(또는 `?test`)를 붙이면 화면 위에 테스트 막대가 나온다. 하루 1통 규칙 때문에 여러 번 확인하기 어려운 것을 돕는다.

| 버튼 | 하는 일 |
|---|---|
| 다음 날로 | 가상 날짜를 하루 뒤로 (`daily-event-test-offset`에 저장). 7일 중복 방지 · 달력 확인용 |
| 오늘 다시 받기 | 가상 오늘의 기록만 지우고 봉투부터 |
| 실제 날짜로 | 가상 날짜를 되돌림 |
| 처음부터 | 기록을 모두 지우고 유형 고르기부터 |

- 가상 날짜로 만든 기록도 같은 저장소에 남는다. 테스트가 끝나면 [처음부터]로 지운다
- `#test`를 빼면 실제 날짜로 돌아간다 (저장된 offset은 테스트 모드에서만 씀)

---

## 8. 함께 고치기

- 자주 묻는 질문은 `src/data/faq.js` 하나만 고치면 화면과 JSON-LD가 같이 바뀐다
- 업데이트 이력은 `src/data/updates.js` 맨 위에 추가하면 news.html과 메인 '최근 소식'이 같이 바뀐다 (`news.html` · `note-*.html` 틀은 gen/news.py로 생성)
- 규칙(교체 횟수, 7일, 이벤트 수)이 바뀌면 `faq.js` · `public/llms.txt` · `index.html` description · `vite.config.js` featureList를 함께 고친다
- 저장 항목이 바뀌면 `privacy.html` 2장 표도 고친다
- 글 페이지를 더하면 `vite.config.js` input, 푸터 링크(`Footer.jsx`와 각 정적 페이지), `public/sitemap.xml`, `public/llms.txt`를 같이 고친다

## 검색 · 광고 검토용 정적 글 (index.html)
- 서비스 소개와 자주 묻는 질문은 React가 아니라 빌드할 때 `vite.config.js`의 `siteInfoPlugin`이 `index.html`의 `<!-- SITE_INFO -->` 자리에 HTML로 채운다 (자바스크립트 없이도 읽힘)
- 질문 글은 `src/data/faq.js` 하나만 고치면 화면 · JSON-LD에 같이 반영된다
- 푸터는 `#footer-root`에 따로 그린다 (`main.jsx`). 인트로 편지를 보는 동안은 소개 · 질문 · 푸터를 숨긴다

## 결과 카드 이미지 공유
- 소인을 찍으면 `ShareCard.jsx`가 `lib/shareCard.js`로 1080×1350(인스타 4:5) PNG를 캔버스에 그려 둔다 (한 줄 기록을 고치면 0.4초 뒤 다시 그림)
- 휴대폰은 Web Share API(파일 공유)로 공유 창을 열고, 안 되는 브라우저는 PNG 저장으로 바꾼다
- 미리보기는 data URL을 쓴다 (CSP `img-src`에 blob:이 없어서). 이미지는 기기 안에서만 만들고 어디에도 보내지 않는다

## 기록 옮기기 (브라우저끼리)
- `lib/transfer.js`: 기록을 압축(deflate-raw)해 `#import=` 뒤에 담은 링크를 만든다. `#` 뒤는 서버로 가지 않는다
- 행 형식: `[날짜, eventId, firstId(바꿨을 때만), 진행 플래그(열기1·바꿈2·도전4·완료8), 한 줄 기록, 유형 번호]`
- 링크로 열면 `ImportPanel`에서 방법을 고름 → 주소창에서 `#import=` 지움
  - 합치기(추천): 같은 날은 더 진행된 쪽 기록을 통째로 남김. 한 줄 기록은 남긴 쪽 것을 따르고, 비어 있으면 같은 초대장일 때만 다른 쪽 기록으로 채움
  - 덮어쓰기: 이 브라우저 기록을 모두 지우고 가져온 기록으로 바꿈 (지울 기록이 있으면 한 번 더 확인)
- 카카오톡 앱 안에서는 `kakaotalk://web/openExternal`로 Safari · Chrome을 바로 연다 (공식 약속된 기능은 아니라 [링크 복사]도 함께 둠)

## 방문 분석 (Google Analytics 4)
- 이벤트 목록 · GA 설정 · 보는 법은 `ANALYTICS.md`
- 측정 ID는 `src/config.js`의 `GA` — `tinyevent.kr`에서 열렸을 때만 켜진다 (로컬 · 미리보기는 꺼짐)
- `lib/analytics.js`: gtag를 외부 파일로 불러옴 (CSP가 인라인 스크립트를 막아서). 글 페이지는 `src/static-page.js`
- 보내는 이벤트: `choose_type` · `open_invite` · `swap_invite` · `accept_invite` · `stamp_done` · `stamp_cancel` · `share_card` · `transfer_export` · `transfer_import` (유형 · 갈래 · 초대장 ID · 방법만, 한 줄 기록은 보내지 않음)

## PWA (앱처럼 설치 · 인터넷 없이 열기)
- `public/manifest.webmanifest`: 이름 · 아이콘(일반 + 마스크용 `icon-maskable-512.png`) · 설치 화면 스크린샷(`images/screens/`)
- 서비스 워커 `sw.js`는 빌드할 때 `vite.config.js`의 `swPlugin`이 `src/sw-template.js`로 만든다. 빌드 결과(assets · 글 페이지)와 꼭 필요한 public 파일을 미리 담고, 내용이 바뀌면 버전이 바뀌어 예전 캐시를 지운다
  - 페이지: 인터넷 먼저 → 안 되면 저장본 / events.json: 저장본 먼저 + 뒤에서 새로 받음 / 나머지: 저장본 먼저
  - 바깥 주소(글꼴 · 통계)는 건드리지 않음 (CSP connect-src 때문)
- `lib/pwa.js`: 서비스 워커 등록(배포 빌드에서만), 설치 가능한 브라우저(안드로이드 Chrome 등)에서는 푸터에 [앱으로 설치하기] 버튼. 아이폰은 기존 홈 화면 안내(HomeTip)
- public에 미리 담을 파일을 늘리려면 `swPlugin`의 `PUBLIC_KEEP` 정규식을 고친다

## 영어 버전 (`/en/`, 브랜치 `feature/daily-event-en`에서 작업 · 2026-12-07)

- **주소**: 같은 페이지를 `en/` 아래에 둠 (`/en/`, `/en/guide.html` …). `<html lang="en">`이면 영어
- **화면 문구**: `src/i18n/index.js`의 `t('한국어 원문', { n })` → `src/i18n/en.js` 사전(키 = 한국어 원문). 빌드 때 쓰는 메뉴 · 푸터는 `tr(lang, …)`
  - 새 문구를 넣으면 `node scripts/check-i18n.mjs`로 사전에 빠진 문구 확인 (빠지면 한국어가 그대로 보임)
  - 굵게가 섞인 문장은 `**` 표시 + `<Rich>` 컴포넌트, 날짜는 `lib/date.js`의 `formatMonthDay` · `formatMonth` · `weekdayLong`
- **데이터**: 초대장 `public/data/events.en.json`(같은 id · 분류와 난이도는 한국어 키 그대로, 화면에서 번역), FAQ `src/data/faq.en.js`, 소식 `src/data/updates.en.js`
- **글 페이지**: `python3 scripts/gen-en.py` (읽을거리 내용은 `scripts/en_stories.py`) → `en/*.html`. 이벤트 목록 · FAQ · 소식 목록은 빌드 플러그인이 언어별로 채움
- **빌드 플러그인**: `langOf(ctx)`로 언어 판단. hreflang(ko · en · x-default)은 canonical 줄 뒤에 자동으로 들어감 (`PAIR_PAGES`)
- **언어 바꾸기**: 메뉴 맨 아래 · 푸터 맨 아래 `data-lang-switch` 링크 → `fixLangLinks()`가 지금 페이지의 다른 언어판으로 주소를 맞춤
- **기록**: 두 언어가 같은 localStorage를 씀 (초대장 id가 같아서 달력 · 소인이 이어짐). 한 줄 기록은 한국어 30자 · 영어 60자
- 영어에서 다른 점: 헤더 유형 이름을 짧게(Worker 등), QR 안 보임(한국어 첫 화면 주소라), 처리방침 변경 예고 띠 없음

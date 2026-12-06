# 생활 계산기 — 작업 이어받기 노트

> 새 세션에서 생활 계산기 작업을 시작하면 이 파일부터 읽는다. 상태가 바뀌면 이 노트를 고친다.
> 마지막 갱신: 2026-12-06

## 한 줄 소개
할인·퍼센트, 평↔㎡ 평수 변환, D-day·날짜 더하기, 만 나이를 한 페이지에서 바로 계산하는 정적 사이트.
검색으로 반복 유입되는 "생활 도구" 사이트로 기획했다.

## 위치
- 저장소: `KwonJiWoong/side-project` 의 `projects/life-calc/`, 브랜치 `feat/life-calc` (아직 main에 합치지 않음)
- claude.ai 프로젝트 문서에도 사본이 있음 (저장소가 원본)
- 미리보기 아티팩트: https://claude.ai/artifact/Rx5n6YKyN2k8P9XyUKjRph (본인만 볼 수 있음, FAQ·처리방침 반영 전 버전)

## 호스팅 (AWS, 2026-12-06 구성)
- 계정: 조직 멤버 계정 `life-calc` (531146454651). 관리 계정에서 **역할 전환**(OrganizationAccountAccessRole)으로 들어감
- 주소: https://dfz486cej0zap.cloudfront.net/ (도메인 정하면 ACM 인증서 us-east-1 + 대체 도메인 추가)
- S3 버킷 `life-calc-site-531146454651` (ap-southeast-2 시드니 — 조직 SCP가 서울 리전을 막음). 퍼블릭 차단, SSE-S3, CloudFront OAC(`E39KFFW1UFG8IU`)로만 읽기
- CloudFront `E2I6Z60KGN0G5F`: 기본 문서 `index.html`, HTTP→HTTPS, 자동 압축, 관리형 CachingOptimized + 보안 헤더 정책, HTTP/2·3, PriceClass_All(종량제)
- 캐시: html·css·js는 `no-cache`(매번 확인), `images/`는 하루. 파일에 버전이 없어서 css·js도 no-cache로 둠
- 올리는 파일: `index.html`, `privacy.html`, `404.html`, `css/`, `js/`, `images/` (SESSION_NOTES.md는 안 올림)
- 404: CloudFront 오류 응답 403·404 → `/404.html`(응답 코드 404, 오류 캐시 60초)
- 아직 없음: WAF, 정액 요금제(Free) — 도파민 메뉴판처럼 콘솔에서 Free 요금제로 바꾸면 월 0원(WAF 연결 필요)
- 다시 올릴 때: 본인 컴퓨터에서 `aws s3 sync projects/life-calc s3://life-calc-site-531146454651 --exclude "*.md" --cache-control no-cache` 뒤 `aws cloudfront create-invalidation --distribution-id E2I6Z60KGN0G5F --paths "/*"`

## 사이트 유형 (CLAUDE.md 기준)
- **대상: 일반** (스마트폰에 익숙한 20~40대가 검색으로 들어옴)
  - 루트 글자 100%, 본문 17px(1.0625rem), 터치 3rem(48px)
  - 글자 크기 버튼·고대비 토글 없음 → 기기 다크 모드(`prefers-color-scheme`)를 따름
- **운영: 실서비스 방향** (광고 수익), 메인 카드 없음. 화면·문구에 "포트폴리오" 표현 없음
- `CLAUDE.md` 폴더 목록, `docs/CODING_GUIDE.md` 0-1 표에 등록함

## 파일 구조
```
projects/life-calc/
├─ index.html          탭 4개 + 계산 카드 + 광고 2자리 + FAQ + JSON-LD
├─ privacy.html        개인정보 처리방침 (광고·쿠키, localStorage 탭 기억, 문의처)
├─ 404.html            없는 화면 (제목·한 줄·버튼 하나, noindex, 경로는 / 로 시작)
├─ css/reset.css       공통 리셋 (fieldset 리셋 추가)
├─ css/common.css      디자인 토큰, 라이트/다크, 포커스, skip-link, sr-only
├─ css/style.css       헤더·탭·카드·입력·칩·결과·광고·FAQ·푸터·처리방침, 768/1024 분기
├─ js/main.js          탭, 계산 로직, 결과 표시, 빠른 입력 칩
├─ js/ads.js           애드센스 설정 (아 맞다 약! ads.js와 같은 방식)
└─ images/favicon.svg
```

## 화면 구성
1. 헤더: h1 "생활 계산기" + "숫자만 넣으면 바로 계산해요."
2. **광고 영역 2** (`data-ad="top"`, 상단 띠 배너, 자리 높이 3.75rem)
3. 탭 4개 (`role="tablist"`, 모바일 2×2 / 768px 이상 4열)
4. 탭 패널 (1024px 이상 카드 2장 나란히)
   - **할인·퍼센트**: 할인가 계산(10/20/30/50% 칩) + "A는 B의 몇 %"
   - **평수 변환**: 평 ↔ ㎡ 양방향 연동 (칩: 59㎡, 84㎡, 24평, 32평). 1평 = 400/121㎡
   - **D-day**: 오늘 기준 D-N / D-Day / D+N + "N주 N일" / 날짜 더하기 ("시작일을 1일로 세기" 체크, 기본 켜짐)
   - **만 나이**: 만 나이, 연 나이, 예전 세는 나이, 다음 생일까지 남은 날
5. **광고 영역 1** (`data-ad="bottom"`, 계산 카드 아래, 자리 높이 6.25rem)
6. **자주 묻는 질문** 8개 (`details`, 탭과 상관없이 항상 보임)
7. 푸터: 참고용 안내 + 개인정보 처리방침 · 문의 메일 링크 + ©

## 구현 결정 사항
- 계산은 입력 즉시(`input` 이벤트). 결과 영역은 `role="status"`로 스크린리더에 알림
- 결과 상태 3가지: 처음(안내 문구, `.result--empty`) / 오류(`.result--error`, 원인+해결 방법) / 결과(`dl` 목록, 주요 값 크게)
- 각 카드는 `form` + `novalidate`, Enter 제출 막음, [지우기]는 `type="reset"` 후 다시 계산
- 날짜는 `YYYY-MM-DD` 문자열을 `{y, m, d}`로 다루고 `Date.UTC`로 계산 (시간대·서머타임 영향 없음)
- 날짜 더하기 시작일·만 나이 기준일은 오늘이 기본값 (`defaultValue`도 오늘이라 지우기 후에도 오늘)
- 2월 29일생: 평년엔 3월 1일에 나이가 바뀜 (월·일 비교로 자연스럽게 처리)
- 탭: 화살표·Home·End 키 이동, 주소 `#discount|#area|#dday|#age`로 바로 열기, 마지막 탭 localStorage(`lifeCalcTab`) 기억 (try/catch)
- **광고**: `<aside class="ad" data-ad="top|bottom" hidden>` + `.ad__label` + `.ad__box`. `js/ads.js`의 `client`·`domain`·`slots`가 비었거나 주소가 `domain`과 다르면 숨긴 채 아무것도 안 불러옴. 자동 광고는 코드에서 막음(애드센스 화면에서도 끌 것). 맞춤 광고 허용(`nonPersonalized: false`) — 처리방침 4항과 맞춰 둠
- **버튼·링크 기호** (`.ico`, 인라인 SVG, `aria-hidden`): 다른 화면으로 가기 →, 돌아가기 ←, 바깥 사이트·메일 ↗(문장 안은 `.ico--inline`), 지우기 ↺. 탭·빠른 입력 칩·FAQ(+/−)에는 기호 없음 — 화살표가 "페이지 이동"으로 오해되지 않게
- **FAQ**: 화면의 `details` 8개와 `<head>`의 JSON-LD `FAQPage` 문구가 같아야 함 (하나 고치면 둘 다)
- JSON-LD: `WebApplication` + `FAQPage`. `url`·`image`는 도메인 정한 뒤 추가
- 문의 메일은 다른 실서비스와 같은 `kjwworks92@naver.com`
- 처리방침 시행일은 2026-12-06으로 적어 둠 → 실제 공개일에 맞춰 고칠 것

## 디자인 토큰 (common.css)
| 토큰 | 라이트 | 다크 |
|---|---|---|
| `--color-primary` | #0b5e52 | #6fd6c3 |
| `--color-text` | #16191d | #eef1f4 |
| `--color-bg` | #f6f7f8 | #121417 |
| `--color-surface` | #ffffff | #1c1f24 |
| `--color-soft` (결과 배경) | #e8f3f1 | #17302c |
| `--color-error` | #b3261e | #ffb4ab |
| `--color-ad-bg` | #ececec | #26292e |

## 확인한 것
- 헤드리스 Chrome(Playwright)에서 375px·768px(라이트)·1280px(다크) 화면 확인, 콘솔 에러 없음 (index·privacy)
- 광고 ID가 비어 있을 때 광고 자리 2곳 모두 숨겨짐, JSON-LD 파싱 정상
- 계산 검증: 39,000원 20% → 31,200원 / 84㎡ → 25.41평 / 2026-12-01 + 100일(시작일 1일) → 2027-03-10(수) / 1990-12-02생 기준 2026-12-01 → 만 35세

## 남은 일
- [x] GitHub 저장소 `projects/life-calc/`에 파일 올리기 (브랜치 `feat/life-calc`)
- [x] `CLAUDE.md` 폴더 목록 + `docs/CODING_GUIDE.md` 0-1 표에 사이트 추가 → `build.py` 실행
- [x] `privacy.html` + 푸터 처리방침·문의 링크
- [x] FAQ + JSON-LD
- [x] 광고 ID 비어 있으면 광고 자리 숨기기, 자리 높이 미리 확보
- [ ] `feat/life-calc` 브랜치를 main에 합치기 (PR)
- [ ] Lighthouse 접근성 95 / SEO 90 이상 확인
- [ ] Safari·Edge, 아이폰 Safari·안드로이드 Chrome 실기기 확인
- [ ] 브라우저 글자 200% 확대 확인
- [x] 호스팅: S3+CloudFront (계정 531146454651) — 위 "호스팅" 참고
- [x] 404 페이지 + CloudFront 오류 응답 연결 (가이드 8-1에 실서비스 기본 규칙으로 추가)
- [ ] CloudFront 정액 요금제(Free)·WAF 검토
- [ ] 도메인 결정 → ACM·Route 53·CloudFront 대체 도메인
- [ ] (도메인 뒤) `og:image`, `og:url`, `canonical`, JSON-LD `url`·`image`, `sitemap.xml`, `robots.txt`, `llms.txt`
- [ ] (도메인 뒤) 애드센스 승인 → `js/ads.js`에 `client`·`domain`·`slots` 채우기, 사이트 루트 `ads.txt`

## 수익 관련 메모
- 할인·평수·나이는 광고 단가가 낮은 주제. 계산기는 체류가 짧아 RPM이 낮은 편
- RPM 1,000~3,000원 가정 시 월 페이지뷰 10만에 약 10만~30만 원
- 키우려면:
  - 계산기별 페이지 분리 + 설명·FAQ로 검색 유입 늘리기
  - 단가 높은 계산기 추가 (대출 이자, 연봉 실수령액, 부동산 취득세·중개수수료)
  - 계산 뒤 "관련 계산기"로 이어지게 해서 페이지뷰 늘리기
  - 제휴 링크(예: 평수 변환 옆 이사·인테리어 용품) 검토

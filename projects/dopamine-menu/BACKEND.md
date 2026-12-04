# 도파민 메뉴판 백엔드 가이드

도파민 메뉴판을 **어디에 올리고, 데이터가 어디에 있고, 서버 쪽을 어떻게 다루는지** 정리한 문서입니다.
화면 코드는 [`FRONTEND.md`](FRONTEND.md), 모양은 [`DESIGN.md`](DESIGN.md), 저장소 공통 규칙은 `docs/CODING_GUIDE.md` 9장(서버 · 배포)을 따릅니다.

> **지금 도파민 메뉴판에는 서버가 없습니다.** 정적 파일만 올리고, 이용자 기록은 모두 이용자 브라우저에 저장합니다.
> 이 문서의 "백엔드"는 호스팅 · 배포 · 도메인 · 광고 인증 · 보안 설정, 그리고 나중에 서버 기능을 붙일 때의 규칙입니다.

---

## 1. 지금 구조

```
이용자 ──▶ phonedownplz.com (Route 53 · ACM 인증서 us-east-1)
            └─▶ CloudFront (압축 · 보안 헤더 · 404 · www→루트) + WAF 속도 제한
                  └─▶ S3 버킷 (퍼블릭 차단, OAC로만 읽기)
이용자 브라우저
 ├─ Pretendard 글꼴                ◀── jsDelivr CDN
 ├─ 광고 (ID를 넣은 뒤에만)         ◀── Google AdSense
 └─ 뽑은 메뉴 · 타이머 · 도장 기록   ──▶ localStorage (이 기기 브라우저에만)
```

| 데이터 | 있는 곳 | 바꾸는 방법 |
|---|---|---|
| 활동 목록 | `data/activities.json` (정적 파일) | 파일 고쳐서 커밋 → 배포 스크립트 |
| 이용자 기록 | 이용자 브라우저 localStorage (FRONTEND.md 4장) | 이용자만 지울 수 있음 |
| 광고 설정 | `js/ads.js`, 사이트 루트 `ads.txt`(승인 후 만듦) | 파일 고쳐서 커밋 → 배포 스크립트 |

- 운영자가 받는 데이터는 **없다.** 접속 기록(IP 등)은 AWS · jsDelivr 쪽에서만 처리된다 (`privacy.html` 3번)
- 방문 통계는 구글 애널리틱스 GA4(`G-S2J75GM9RS`, `js/analytics.js`). GA 관리 화면 설정 · 보는 법은 ANALYTICS.md. localhost에서는 안 보낸다. 주소 끝 `?ga-test`를 붙이면 DebugView에 보인다. Google 신호 데이터 끔, 데이터 보관 14개월
- 이벤트를 추가 · 변경하면 처리방침 4번 "모으는 것"과 FRONTEND.md 이벤트 표를 같이 고친다. 활동 이름 · 도장 목록 같은 내용은 보내지 않는다

---

## 2. AWS 구성

- 조직 SCP(`AdvancedModeRegionRestrictionSecurityControlPolicy`)가 리전을 시드니 · 버지니아(전역 서비스만) · 오리건으로 막는다. 정액 요금제 관리를 위해 `pricingplanmanager:*`를 us-east-1 허용 목록에 넣어 두었다
- 계정: 조직 멤버 계정 `phonedownplz` (507974150416). 관리 계정에서 **역할 전환**(OrganizationAccountAccessRole)으로 들어간다. 이 계정은 루트 비밀번호가 없다
- 도메인: 가비아에서 구매, 네임서버만 Route 53으로 바꿔 둠. DNS 레코드는 Route 53에서만 고친다

| 항목 | 설정 |
|---|---|
| S3 | 퍼블릭 차단, CloudFront OAC로만 읽기 |
| ACM | `phonedownplz.com`, `www.phonedownplz.com` (us-east-1, DNS 검증 — 자동 갱신) |
| CloudFront | 자동 압축, 기본 문서 `index.html`, HTTP→HTTPS, 관리형 보안 헤더 정책, 403·404 → `/404.html`(404), www → 루트 301 (CloudFront 함수) |
| WAF | IP당 5분 1,000건 넘으면 차단 |
| 요금 | **CloudFront 정액 요금제 Free** (월 0원 · 요청 100만 건 · 전송 100GB까지, 넘어도 추가 요금 없음). WAF · CloudFront 함수 · Route 53 별칭 조회 포함. 이 요금제는 웹 ACL을 떼면 안 되고, WAF 규칙은 5개까지 |
| Route 53 | 루트 · www 모두 CloudFront 별칭(A · AAAA) |

| 실제 값 | |
|---|---|
| S3 버킷 | `phonedownplz-site-507974150416` (ap-southeast-2 시드니 — 조직 정책상 서울 리전은 막혀 있음. CloudFront가 앞에서 캐시하므로 속도 차이는 거의 없음) |
| CloudFront | `E1G1OR2HX7BGZP` (`d344quafq691wr.cloudfront.net`), 정액 요금제라 모든 엣지 사용 |
| WAF | `phonedownplz-acl` (us-east-1) |
| CloudFront 함수 | `phonedownplz-www-redirect` (www → 루트, `/폴더/` → `index.html`) |
| Route 53 | 호스팅 영역 `Z03162933B1J1X5X36AG0` |

---

## 3. 배포

순서: 브랜치 → PR → `main` 병합 → 배포. 배포 방법은 둘 중 하나.

**가) CodeBuild (기본)** — AWS 콘솔(시드니 리전) → CodeBuild → `phonedownplz-deploy` → **빌드 시작**.
GitHub `main`을 받아서(Node.js 22) 아래 스크립트를 그대로 실행한다 — `npm ci` → `next build` → `out/` 올리기. 역할 `phonedownplz-deploy`는 이 버킷 올리기와 캐시 비우기만 할 수 있다. 로그는 CloudWatch `/codebuild/phonedownplz-deploy` (14일 보관).

**나) 본인 컴퓨터에서**

처음 한 번, `~/.aws/config`에 멤버 계정으로 역할 전환하는 프로필을 만든다 (`default`는 관리 계정 키):

```ini
[profile phonedownplz]
role_arn = arn:aws:iam::507974150416:role/OrganizationAccountAccessRole
source_profile = default
```

올릴 때마다:

```bash
AWS_PROFILE=phonedownplz BUCKET=phonedownplz-site-507974150416 DISTRIBUTION_ID=E1G1OR2HX7BGZP ./scripts/deploy-dopamine-menu.sh
```

**캐시 규칙** (스크립트가 정한다)

| 파일 | 보관 |
|---|---|
| `_next/static/*` (파일 이름에 해시가 붙음) | 1년 (`immutable`) — 내용이 바뀌면 이름이 바뀜 |
| `images/*` | 하루 |
| 그 밖에 전부 (`*.html`, Next의 `*.txt`, `js/analytics.js` · `js/ads.js`, `sitemap.xml` · `robots.txt` · `llms.txt`, `manifest.webmanifest`) | 매번 새로 (`no-cache`) |

- 올리는 것은 빌드 결과 `out/`뿐이다 (소스 · 문서는 안 올라감)
- 예전 정적 버전의 `css/` · `data/` · `js/main.js` · `js/list.js`는 스크립트가 지운다
- 확장자 없는 주소(`/list`)는 CloudFront 함수 `phonedownplz-www-redirect`가 `.html`로 바꿔 준다
- 마지막에 **IndexNow**로 빙 · 네이버 등에 바뀐 주소를 알린다. `sitemap.xml`에서 `lastmod`가 오늘(한국 날짜)인 주소만 보낸다. 키 파일은 `public/85da711d62d5d9365224de7618d129cc.txt` (지우거나 바꾸지 않기)
- 그래서 **페이지 내용을 고치면 `public/sitemap.xml`의 그 주소 `lastmod`를 그날 날짜로 바꾼다** (구글도 lastmod를 참고한다)
- 올린 뒤 캐시 비우기(`/*`)까지 스크립트가 한다

---

## 4. 광고 · 검색 등록

애드센스는 **도메인 단위로 심사**하고, `ads.txt`를 **도메인 맨 위**에서 찾는다. 그래서 서비스를 `phonedownplz.com` 루트에 둔다.

1. Search Console에 도메인 속성으로 등록 (Route 53에 TXT 레코드) → `sitemap.xml` 제출
2. 애드센스 신청 → 승인되면
   - `ads.txt`를 이 폴더에 만들어 배포 (`google.com, pub-…, DIRECT, f08c47fec0942fa0`)
   - `js/ads.js`의 `client` · `domain`(`phonedownplz.com`) · `slots.bottom` · `slots.list` 채우기
   - 애드센스 → 개인정보 보호 및 메시지에서 **구글 CMP(유럽 동의 메시지)** 켜기, 자동 광고는 끄기
3. 광고는 **타이머 중 · 첫 방문 소개 중에는 안 보인다** (화면을 보지 말라는 화면이라서. FRONTEND.md 참고)
- 옛 주소(github.io)는 "새 주소로 옮겼어요" 안내로 바꾸거나 Pages에서 빼서, 검색에 두 곳이 잡히지 않게 한다
- localStorage는 도메인별이라 옛 주소의 도장 기록은 따라오지 않는다

---

## 5. 서버 기능을 붙일 때

지금 기획(PLAN.md)에는 서버가 필요한 기능이 없다. 아래 같은 기능을 넣게 되면 이 규칙을 따른다.

| 생길 수 있는 기능 | 서버가 필요한 이유 |
|---|---|
| 주간 도장판 공유 링크 | 다른 사람이 볼 수 있게 저장 |
| 활동 제안 받기 | 이용자가 보낸 글 저장 |
| 기기 바꿔도 기록 유지 | 계정 · 동기화 |

1. **먼저 서버 없이 되는지 본다.** 공유는 링크 주소에 담거나(서버 안 거침) 이미지로 저장하는 방법이 먼저다
2. **구성은 `services/dopamine-…/`에 AWS 서버리스로.** API Gateway(HTTP API) + Lambda(Node.js) + DynamoDB, SAM `template.yaml`로 한 번에 만든다. 기준 예: `services/pill-push/`
3. **저장은 최소로.** 꼭 필요한 값만, 이름 · 연락처 같은 개인정보는 받지 않는다. DynamoDB TTL로 기간이 지나면 자동 삭제
4. **입력은 서버에서 다시 확인.** 길이 · 형식 · 허용 값 검사, 틀리면 400. 화면 검사만 믿지 않는다
5. **CORS는 서비스 도메인 하나만** 허용
6. **속도 제한:** API Gateway 제한(초당 건수)을 걸고, 이용자가 늘면 WAF를 붙일 수 있는 구성으로 바꾼다
7. **비밀 값**(키 · 토큰)은 저장소에 올리지 않는다. `sam deploy --guided` 매개변수나 AWS 비밀 저장소에 둔다
8. **로그는 짧게, 숫자만.** CloudWatch 보관 14일, 이용자 입력 내용은 남기지 않는다
9. **테스트와 문서:** `npm test`로 입력 검사 · 흐름 테스트, `README.md`에 올리는 순서와 확인 방법
10. **처리방침 먼저:** 서버에 무엇을 얼마나 저장하는지 `privacy.html`에 적고 나서 기능을 켠다. 화면 쪽은 서버가 응답하지 않아도 지금처럼 동작해야 한다 (서버는 덤)

---

## 6. 체크리스트

**배포할 때마다**
- [ ] `https://phonedownplz.com/`에서 뽑기 → 시작 → 도장까지 한 번
- [ ] `activities.json`을 고쳤다면 형식이 맞는지(쉼표 · 따옴표) 확인 — 틀리면 화면이 "메뉴를 불러오지 못했어요"가 된다
- [ ] 새 CSS · JS가 반영됐는지 (소스 보기에서 `?v=` 값이 바뀌었는지)

**처음 열 때 한 번**
- [ ] HTTPS, `www` → 루트 이동, 없는 주소의 404 페이지, 보안 헤더
- [ ] `/robots.txt`, `/sitemap.xml`, (승인 후) `/ads.txt`가 열리는지
- [ ] 옛 github.io 주소 정리

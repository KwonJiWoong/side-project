# 골목페이지 배포

## 한눈에
- 주소: https://golmokpage.com (www는 자동으로 넘어감) · 가비아에서 구매, 네임서버는 Route 53
- AWS 계정 `golmok-page` (486559661935), **시드니 `ap-southeast-2`** (조직 정책상 서울 불가)
- 사이트: 비공개 S3 `golmok-page-site-486559661935` + CloudFront `E188FN6156DUD1` (`d2qop232leapld.cloudfront.net`)
  - 스택 `golmok-page-site` = `deploy/cloudfront-s3.yml` (DomainName·CertificateArn 넣어 둠)
  - 인증서: ACM us-east-1 (`golmokpage.com`, `www.golmokpage.com`)
  - DNS: Route 53 호스팅 영역 `Z074265727ZTAIC9YOVB` (A·AAAA 별칭 → CloudFront)
- 배포: CodeBuild `golmok-page-deploy` (스택 `golmok-page-deploy` = `deploy/codebuild.yml`)가 공개 저장소 main을 받아 `deploy/buildspec.yml` 실행
  - 올리기 전에 `scripts/build-shops.mjs`로 가게 페이지를 다시 만든다. shop.json이 틀리면 배포가 멈추고 지금 사이트는 그대로 남음
  - 올리지 않는 것: PLAN.md, DEPLOY.md, deploy/, scripts/, shop.json, images/brand/, _old/
- 휴무 · 가격 서버: `services/golmok-api/README.md` (스택 `golmok-api`)
- 요금: **CloudFront 정액 무료 플랜**(구독 `sub_3NmOi15fXeFvTEMjIYghYPWEM94`) — 배포·WAF·Route 53 호스팅 영역까지 월 $0 (요청 100만·전송 100GB까지)
  - 필수 조건: WAF 웹 ACL `golmok-page-plan-acl`(us-east-1) 연결, PriceClass_All. 이 둘을 바꾸면 플랜이 깨질 수 있음
  - 예산 알림 `golmok-page-monthly-5usd`: 실제 4달러(80%) 넘거나 5달러 넘을 것으로 예상되면 kjwworks92@gmail.com 으로 메일. 크레딧으로 깎기 전 실제 사용 금액 기준 (2026-12-26 변경 · 크레딧 때문에 사용액이 0으로 보여 알림이 안 울렸음 · 버린 안: 그대로 두기)

## 사이트 고친 뒤 올리기
1. 변경을 main에 머지
2. AWS 콘솔 → CodeBuild(시드니) → `golmok-page-deploy` → **빌드 시작** (또는 AWS MCP로 StartBuild)
3. 몇 분 뒤 https://golmokpage.com 확인 (CloudFront 캐시는 빌드가 비움)

## 휴무 서버가 받아 주는 사이트 주소 바꾸기 (SiteOrigins)
- 지금: `https://golmokpage.com`, CloudFront 기본 주소, `https://kwonjiwoong.github.io`
- SAM 템플릿이라 **파라미터만 바꾸면 "변경 없음"으로 무시됨** → 템플릿 Description 한 글자를 같이 바꿔서 변경 세트로 업데이트

## 가게 정보 고치기 (메뉴·가격·영업시간)
- 그 가게의 `shop.json`만 고치고 `node scripts/build-shops.mjs` → 머지 → 배포. `index.html`은 자동으로 만든 파일이라 직접 고치지 않기
- `hours`: `"화": ["10:00-21:00"]`, 쉬는 시간이 있으면 `["11:30-15:00", "17:00-21:30"]`, 쉬는 날은 `[]`. 영업시간 표, "지금 영업 중", 쉬는 시간 안내가 모두 여기서 나옴 (밤 12시를 넘는 영업은 아직 못 넣음)
- `price`: `4000`처럼 숫자, 또는 `"무료"`. 글 안에서 `\n`은 줄바꿈, `**굵게**`는 굵은 글씨
- 없는 항목(`notice`, `reserve`, `gallery`, `place.photo`, `links.kakaoTalk` 등)은 지우거나 비우면 화면에서도 빠짐
- 모든 가게에 같이 적용할 것: 동작은 `shop-kit/shop.js`, 디자인은 `shop-kit/themes/`, 화면 구조는 `scripts/shop-template.mjs`
- 저장소가 공개라서 shop.json에 비밀번호나 공개하지 않을 연락처는 적지 않기
- shop.json에서 골라 쓰는 항목 (없으면 그 부분이 안 나옴)
  - `hero.photo`: 첫 화면 사진. `src`와 사진 설명 `alt` 둘 다 적기
  - `menu.featured`: "많이 찾는 메뉴"에 사진으로 보여 줄 메뉴 이름 (4개까지, 그 메뉴에 `image`가 있어야 함). 넣으면 아래 전체 메뉴는 글자만 나옴
  - `menu.layout: "board"`: 메뉴판형. 사진(`image`)이 있는 메뉴는 왼쪽 작은 사진 + 오른쪽 이름·가격, 없는 메뉴는 한 줄. `featured`와 같이 못 쓰고 navy 테마에서만 됨. 첫 화면에 메뉴가 바로 보이게 `hero.photo`는 빼고, 공유 사진은 `shareImage`로 넣기
  - `menu.title`: 메뉴 제목 바꾸기 (예: "차림표"), `menu.photo`: 메뉴 아래 사진 한 장
  - `callout`: 포장·단체 같은 안내 + 전화 버튼 (`title`, `text`, `label`)
  - 메뉴의 `sizes`: 소·중·대처럼 크기별 가격 (`"sizes": [{ "label": "소", "price": 32000 }, …]`, 2~4개). `price` 대신 쓰고, 이름 아래에 나란히 나옴
  - `photoNote`: 많이 찾는 메뉴 사진 아래(메뉴판형은 메뉴 맨 아래)에 붙는 한 줄 (연출·AI 이미지를 쓸 때 꼭 적기)
  - `notice`: 가게 소식 한 줄. 쉬는 날은 여기 적지 말고 휴무로 넣기 (날짜가 자동으로 붙음)
- 테마: navy(남색·크림·살구, 카페) · sign(간판 노랑·검정·초록, 메뉴를 차림표로 크게) · paper(한지·도장, 예약 식당)
- 예시 가게에만 쓰는 항목: `trial`(사장님 체험하기 버튼), 메뉴의 `"trial": true`(체험에서 나오는 새 메뉴), 휴무의 `nextWeekDay`(항상 다음 주 그 요일). 실제 가게에 쓰면 만들기가 멈춤

## 사장님이 직접 바꾸는 가격
- 관리 화면(admin) → [가격 바꾸기]. **숫자 가격만** 바꿀 수 있고, "가격 변동" 같은 글자 가격·메뉴 추가·이름·사진은 `shop.json`에서 고침
- 바꾼 가격은 서버에 있고 가게 페이지가 열릴 때 덮어씀. 파일(`shop.json`)의 가격이 그 뒤에 바뀌면 파일 가격이 이김
- 검색에는 파일 가격이 읽힐 수 있어서, 가게 페이지를 고쳐 배포할 때 먼저 `node scripts/sync-prices.mjs`로 바뀐 가격을 `shop.json`에 옮겨 적기
- 메뉴 이름이나 크기 이름을 바꾸면 그 메뉴에 바꿔 둔 가격은 풀리므로, 이름을 바꾸기 전에도 위 명령을 먼저 실행

## 새 가게 등록
- `services/golmok-api/src`에서 `node add-shop.mjs --table golmok-api-ShopsTable-15DQS1S6RYW4L --shop <가게코드> --name "<가게 이름>" --pin <6자리>` (AWS 로그인, 리전 ap-southeast-2)
- 가게 페이지: `projects/golmok-page`에서
  1. `node scripts/build-shops.mjs --new <가게코드> navy` (테마는 navy · sign · paper 중 하나, 가게 코드는 위와 같게)
  2. `shops/<가게코드>/shop.json`에서 "여기에"라고 적힌 곳을 채우고 사진은 `images/`에 넣기
  3. `node scripts/build-shops.mjs` → 틀린 곳이 있으면 알려 줌
  4. main에 머지하고 배포 → `https://golmokpage.com/shops/<가게코드>/` (관리 화면의 [내 가게 페이지 보기]는 자동 연결), `sitemap.xml`에 주소 추가
- 예시 가게(demo-cafe, demo-gukbap, demo-restaurant)는 비밀번호가 공개돼 있어서 서버가 있어도 항상 예시 모드

## 방문 통계에서 내 방문 빼기
- `https://golmokpage.com/my-visit/`를 열고 [이 기기 빼기] 누르기 (기기·브라우저마다 한 번, 검색에는 안 나옴)
- 빼 둔 기기로 통계를 시험할 때는 주소 끝에 `?ga-test`

## 실제 이용자만 보기 (GA)
- 활성 사용자에는 해외 서버 봇이 많이 섞임. GA 관리 → 데이터 표시 → 세그먼트에 저장해 둔 '실제 이용자' · '한국 방문자'를 탐색 분석에서 골라 봄
- 사람이 눌러야 생기는 이벤트: `trial_action`(사장님 체험 버튼) · `shop_pick`(예시 가게 고르기) · `consult_click`(카톡 채널 · 메일 · 전화 · 문자)
- 버튼을 더할 때는 `window.gpTrack('이름', { 값 })`으로 보냄. 첫 화면 휴대폰 틀(iframe) 안과 통계를 빼 둔 기기에서는 아무것도 안 보냄

## 명함 QR
- 종이 명함 QR은 `https://golmokpage.com/c/` → 소개 화면으로 이동. **인쇄한 뒤에는 `c/`를 지우지 않기**
- 도착 화면을 바꾸려면 `c/index.html`과 `c/js/main.js`의 주소만 고치면 됨 (명함은 다시 안 찍어도 됨)
- GA 보고서 → 획득 → 트래픽 획득에서 세션 소스/매체가 `namecard / qr`인 것이 명함으로 온 방문

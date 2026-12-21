# 골목페이지 배포

## 한눈에
- 주소: https://golmokpage.com (www는 자동으로 넘어감) · 가비아에서 구매, 네임서버는 Route 53
- AWS 계정 `golmok-page` (486559661935), **시드니 `ap-southeast-2`** (조직 정책상 서울 불가)
- 사이트: 비공개 S3 `golmok-page-site-486559661935` + CloudFront `E188FN6156DUD1` (`d2qop232leapld.cloudfront.net`)
  - 스택 `golmok-page-site` = `deploy/cloudfront-s3.yml` (DomainName·CertificateArn 넣어 둠)
  - 인증서: ACM us-east-1 (`golmokpage.com`, `www.golmokpage.com`)
  - DNS: Route 53 호스팅 영역 `Z074265727ZTAIC9YOVB` (A·AAAA 별칭 → CloudFront)
- 배포: CodeBuild `golmok-page-deploy` (스택 `golmok-page-deploy` = `deploy/codebuild.yml`)가 공개 저장소 main을 받아 `deploy/buildspec.yml` 실행
  - 올리지 않는 것: PLAN.md, DEPLOY.md, deploy/, scripts/, images/brand/, _old/
- 휴무 서버: `services/golmok-api/README.md` (스택 `golmok-api`)
- 요금: **CloudFront 정액 무료 플랜**(구독 `sub_3NmOi15fXeFvTEMjIYghYPWEM94`) — 배포·WAF·Route 53 호스팅 영역까지 월 $0 (요청 100만·전송 100GB까지)
  - 필수 조건: WAF 웹 ACL `golmok-page-plan-acl`(us-east-1) 연결, PriceClass_All. 이 둘을 바꾸면 플랜이 깨질 수 있음
  - 예산 알림 `golmok-page-monthly-5usd`: 실제 4달러(80%) 넘거나 5달러 넘을 것으로 예상되면 kjwworks92@gmail.com 으로 메일

## 사이트 고친 뒤 올리기
1. 변경을 main에 머지
2. AWS 콘솔 → CodeBuild(시드니) → `golmok-page-deploy` → **빌드 시작** (또는 AWS MCP로 StartBuild)
3. 몇 분 뒤 https://golmokpage.com 확인 (CloudFront 캐시는 빌드가 비움)

## 휴무 서버가 받아 주는 사이트 주소 바꾸기 (SiteOrigins)
- 지금: `https://golmokpage.com`, CloudFront 기본 주소, `https://kwonjiwoong.github.io`
- SAM 템플릿이라 **파라미터만 바꾸면 "변경 없음"으로 무시됨** → 템플릿 Description 한 글자를 같이 바꿔서 변경 세트로 업데이트

## 새 가게 등록
- `services/golmok-api/src`에서 `node add-shop.mjs --table golmok-api-ShopsTable-15DQS1S6RYW4L --shop <가게코드> --name "<가게 이름>" --pin <6자리>` (AWS 로그인, 리전 ap-southeast-2)
- 관리 화면 `admin/js/main.js`의 `SHOP_PAGES`에 가게 코드 → 가게 페이지 주소 추가
- 예시 가게(demo-cafe, demo-restaurant)는 비밀번호가 공개돼 있어서 서버가 있어도 항상 예시 모드

# 멍타임 AWS 배포 가이드

정적 사이트라 **S3(파일 보관) + CloudFront(HTTPS·전 세계 배포)** 만 씁니다. 서버가 없어 관리할 것이 거의 없고, 방문자가 적을 땐 비용도 아주 적어요.

```
npm run build → out/ 폴더 → S3 (비공개) ← CloudFront (HTTPS, 캐시) ← 방문자
```

## 현재 구성 (2026-12-09)
- **AWS 계정**: `meongtime` (135336844440), 조직 KwonOtter-Team 소속
- **리전**: 시드니 `ap-southeast-2` — 조직 SCP상 일반 리소스는 이 리전만 허용됨 (서울 불가, 우회하지 않기)
- **주소**: https://d9nx7pi29d5f3.cloudfront.net (CloudFront `E3HCY67FX3OX76`, 도메인 연결 전)
- **인프라**: meongtime 계정의 CloudFormation 스택 `meongtime-site` (템플릿 `deploy/cloudfront-s3.yml`, `UploaderAccountId=781415762648`로 관리 계정 업로드도 허용)
- **AWS MCP 연결**: 관리 계정 콘솔에서 역할 전환(계정 135336844440, 역할 `OrganizationAccountAccessRole`) 후 MCP 로그인
- **배포**: CodeBuild `meongtime-deploy`(시드니, 스택 `meongtime-deploy`, 템플릿 `deploy/codebuild.yml`, 배포 뒤 캐시 비우기까지)가 공개 저장소를 받아 `scripts/deploy-meongtime.sh` 실행. GitHub Actions에는 AWS 권한을 주지 않음
  1. 바뀐 내용을 `feature/meongtime`(머지 뒤엔 `main`) 브랜치에 push
  2. AWS 콘솔 → CodeBuild(시드니) → `meongtime-deploy` → **빌드 시작** (또는 AWS MCP로 StartBuild)
  3. 1~3분 뒤 사이트 확인
- **본인 컴퓨터 / CloudShell에서**: `BUCKET=meongtime-site-135336844440 ./scripts/deploy-meongtime.sh` (저장소 루트에서)

## 0. 준비
- AWS CLI 설치 후 로그인: `aws configure` (또는 `aws sso login`)
- 사이트 전용 계정/프로필을 쓰는 게 안전해요 (다른 프로젝트 리소스와 분리)

## 1. 인프라 만들기 (처음 한 번)
도메인 없이 먼저 만들 수 있어요. 이때는 `xxxx.cloudfront.net` 주소로 열려요.

```bash
aws cloudformation deploy \
  --template-file deploy/cloudfront-s3.yml \
  --stack-name meongtime \
  --region ap-southeast-2
```

만들어지는 것: 비공개 S3 버킷, CloudFront 배포(OAC로 버킷 접근), 폴더 주소 → `index.html` 변환 함수, 404 페이지 연결, 보안 헤더.

## 2. 사이트 올리기 (수정할 때마다)
```bash
npm install
BUCKET=버킷이름 npm run deploy   # 빌드 → S3 업로드 (→ DISTRIBUTION_ID 있으면 캐시 비우기)
```
리전 기본값은 `ap-southeast-2`

## 3. 도메인 연결 (도메인 정한 뒤)
1. **`.env.production`** 의 `NEXT_PUBLIC_SITE_URL`을 실제 주소로 바꾸기 (예 `https://meongtime.com`) → 검색용 주소(canonical, sitemap, llms.txt, 공유 이미지)가 모두 바뀜
2. **인증서 발급 — 반드시 us-east-1 리전**
   ```bash
   aws acm request-certificate --region us-east-1 \
     --domain-name meongtime.com --validation-method DNS
   ```
   ACM 콘솔(us-east-1)에서 안내하는 CNAME을 도메인 DNS에 추가 → 상태가 ‘발급됨’이 될 때까지 기다리기
3. **스택에 도메인 넣기**
   ```bash
   aws cloudformation deploy --template-file deploy/cloudfront-s3.yml \
     --stack-name meongtime --region ap-southeast-2 \
     --parameter-overrides DomainName=meongtime.com CertificateArn=arn:aws:acm:us-east-1:...
   ```
4. **DNS 연결**: 도메인을 CloudFront 주소(`DistributionDomain` 출력값)로
   - Route 53: A 레코드(별칭) → CloudFront 배포
   - 다른 곳에서 산 도메인: 루트 도메인은 CNAME이 안 되는 곳이 많아요 → Route 53으로 네임서버를 옮기거나 `www.` 주소를 CNAME으로 연결
5. CodeBuild `meongtime-deploy` 다시 실행 (또는 `BUCKET=... npm run deploy`)

## 4. 광고 · 검색 (도메인 연결 후)
- 애드센스 신청 → 승인되면
  - `public/ads.txt` 의 pub-ID 넣고 `#` 지우기
  - `src/components/RootShell.tsx` 의 주석 자리에 광고 스크립트
  - `src/components/Home.tsx` 의 `<aside className="ad" hidden />` 에 광고 단위 넣고 `hidden` 지우기
  - 애드센스 ‘개인정보 보호 및 메시지’에서 유럽(EEA·영국·스위스) 동의 메시지 켜기
- Google Search Console · 네이버 서치어드바이저에 사이트 등록 후 `/sitemap.xml` 제출

## 비용 참고
- S3 저장 용량은 수 MB라 거의 0원, CloudFront는 트래픽(전송량)·요청 수만큼 과금
- 정확한 요금은 AWS 요금 계산기에서 확인하고, 결제 알림(Budgets)을 꼭 걸어 두세요

## 지우기
```bash
aws cloudformation delete-stack --stack-name meongtime --region ap-southeast-2
```
S3 버킷은 실수로 지워지지 않게 남겨 둬요(`DeletionPolicy: Retain`). 필요 없으면 콘솔에서 비우고 직접 삭제하세요.

# 소원탑 배포

정적 사이트라 **S3(파일 보관) + CloudFront(HTTPS)** 만 쓴다. 구성은 가만히(`projects/meongtime`)와 같다.

```
CodeBuild: 저장소 받기 → npm run build → out/ → S3 (비공개) ← CloudFront ← 방문자
```

## 지금 구성 (2026-12-30)
| 항목 | 값 |
|---|---|
| AWS 계정 | `sowontap` (994893308421), 조직 KwonOtter-Team. 예전 이름 `First Principles` |
| 리전 | 시드니 `ap-southeast-2` (조직 정책상 이 리전만) |
| 주소 | https://d2z7bircsm4sfw.cloudfront.net (도메인 연결 전) |
| 화면 | CloudFormation 스택 `sowontap-site` (`deploy/cloudfront-s3.yml`) — 버킷 `sowontap-site-994893308421`, CloudFront `EUA3ZE99TIXZL` |
| 배포 | CloudFormation 스택 `sowontap-deploy` (`deploy/codebuild.yml`) — CodeBuild `sowontap-deploy`가 공개 저장소를 받아 `scripts/deploy-sowontap.sh` 실행 |
| 예산 알림 | `sowontap-monthly` 한 달 5달러. 실제 50%·100%, 예상 100%일 때 kjwworks92@gmail.com으로 메일 |

- AWS 연결: 접속 포털에서 `sowontap` 계정을 골라 로그인한 뒤 연결한다. 관리 계정에서 역할 전환(`OrganizationAccountAccessRole`)으로는 들어갈 수 없다
- GitHub Actions에는 AWS 권한을 주지 않는다

## 배포하기 (고칠 때마다)
1. 바뀐 내용을 `main`에 머지
2. CodeBuild(시드니) → `sowontap-deploy` → **빌드 시작** (또는 AWS 연결로 StartBuild)
3. 1~3분 뒤 주소에서 확인

## 도메인 `sowontop.com` 연결 (2027-01-01 진행 중)
사용자가 가비아에서 `sowontop.com`을 샀다 (철자 주의: sowont**o**p. 서비스·자원 이름은 sowont**a**p 그대로).

| 단계 | 상태 |
|---|---|
| Route 53 호스팅 영역 `sowontop.com` (`Z08576652WSM479XAODZV`, 월 0.5달러) | 만듦 |
| 인증서 (us-east-1, `sowontop.com` + `www.`) `arn:aws:acm:us-east-1:994893308421:certificate/5768f3b2-d11a-4112-a643-1f1effa0a077` | 신청함, 확인용 레코드 2개 넣음. 네임서버가 바뀌어야 발급됨 |
| 가비아 네임서버를 `ns-2046.awsdns-63.co.uk` · `ns-459.awsdns-57.com` · `ns-613.awsdns-12.net` · `ns-1527.awsdns-62.org`로 | 사용자가 바꾸는 중 |
| 스택 `sowontap-site`에 `DomainName`·`CertificateArn` 넣기 → Route 53에 A·AAAA(별칭) 레코드 (`sowontop.com`, `www`) | 아직 |
| 서버 허용 주소: 스택 `sowontap-api-deploy`의 `SiteOrigins`에 `https://sowontop.com` 추가 후 `sowontap-api-deploy` 실행 | 아직 |
| GA 스트림 주소, `app/layout.tsx`의 대표 주소 | 아직 |

## 아직 없는 것
- 검색 노출: `app/layout.tsx`가 `noindex`라 지금은 검색에 잡히지 않음. 처리방침·소개 페이지를 만든 뒤 풀기

## 지우기
스택 `sowontap-deploy` → `sowontap-site` 순서로 지운다. S3 버킷은 실수로 지워지지 않게 남는다(`DeletionPolicy: Retain`).

## 서버 (2027-01-01) — `services/sowontap-api`
| 스택 | 만든 것 |
|---|---|
| `sowontap-api-deploy` | CodeBuild `sowontap-api-deploy`, 역할 `sowontap-api-codebuild-role`, 버킷 `sowontap-api-artifacts-994893308421`(30일 뒤 자동 삭제) |
| `sowontap-api` | DynamoDB 표 `sowontap-api`, 함수 `sowontap-api-http`(`towers.mjs`)·`sowontap-api-ws`(`relay.mjs`), HTTP API(`https://er4auc68s0.execute-api.ap-southeast-2.amazonaws.com`), WebSocket API(`wss://9c8912amsj.execute-api.ap-southeast-2.amazonaws.com/live`), 기록 묶음 `/sowontap-api/*`(14일) |

- 올리기: CodeBuild `sowontap-api-deploy` 실행 (main 기준). 화면 배포(`sowontap-deploy`)와 따로예요
- 서버는 `SiteOrigins`에 적힌 화면 주소에서만 부를 수 있어요. 지금은 `https://d2z7bircsm4sfw.cloudfront.net` 하나. 도메인을 붙이면 스택 `sowontap-api-deploy`의 이 값을 고치고 다시 올리기
- 처음 만들 때 겪은 것: 접속 기록 형식에 요청 번호가 꼭 있어야 함 / WebSocket 접속 기록은 계정에 API Gateway용 기록 역할이 있어야 해서 끔 / 함수 파일 이름 `http.mjs`는 Node 기본 모듈과 겹침 / `CodeUri`는 Globals가 아니라 함수마다 적어야 `src`만 묶임

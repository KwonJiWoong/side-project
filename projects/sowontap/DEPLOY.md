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
| 주소 | https://sowontop.com (2027-01-01 연결, 아래 '도메인'). 기본 주소 https://d2z7bircsm4sfw.cloudfront.net |
| 화면 | CloudFormation 스택 `sowontap-site` (`deploy/cloudfront-s3.yml`) — 버킷 `sowontap-site-994893308421`, CloudFront `EUA3ZE99TIXZL` |
| 배포 | CloudFormation 스택 `sowontap-deploy` (`deploy/codebuild.yml`) — CodeBuild `sowontap-deploy`가 공개 저장소를 받아 `scripts/deploy-sowontap.sh` 실행 |
| 예산 알림 | `sowontap-monthly` 한 달 5달러. 실제 50%·100%, 예상 100%일 때 kjwworks92@gmail.com으로 메일 |

- AWS 연결: 접속 포털에서 `sowontap` 계정을 골라 로그인한 뒤 연결한다. 관리 계정에서 역할 전환(`OrganizationAccountAccessRole`)으로는 들어갈 수 없다
- GitHub Actions에는 AWS 권한을 주지 않는다

## 배포하기 (고칠 때마다)
1. 바뀐 내용을 `main`에 머지
2. CodeBuild(시드니) → `sowontap-deploy` → **빌드 시작** (또는 AWS 연결로 StartBuild)
3. 1~3분 뒤 주소에서 확인

## 도메인 `sowontop.com` (2027-01-01 연결)
사용자가 가비아에서 `sowontop.com`을 샀다 (철자 주의: 도메인은 sowont**o**p, 서비스·폴더·AWS 자원 이름은 sowont**a**p 그대로).

| 항목 | 값 |
|---|---|
| 주소 | https://sowontop.com (`www.`는 이 주소로 넘어감). 기본 주소 https://d2z7bircsm4sfw.cloudfront.net 도 계속 열림 |
| Route 53 호스팅 영역 | `sowontop.com` (`Z08576652WSM479XAODZV`, 월 0.5달러). A·AAAA 별칭 4개(`sowontop.com`, `www`) → CloudFront, 인증서 확인용 CNAME 2개 |
| 인증서 (us-east-1) | `arn:aws:acm:us-east-1:994893308421:certificate/5768f3b2-d11a-4112-a643-1f1effa0a077` (`sowontop.com` + `www.`, 자동 갱신) |
| 가비아 네임서버 | `ns-2046.awsdns-63.co.uk` · `ns-459.awsdns-57.com` · `ns-613.awsdns-12.net` · `ns-1527.awsdns-62.org` (사용자가 바꿈) |
| 스택 `sowontap-site` | `DomainName=sowontop.com`, `CertificateArn=` 위 값 |
| 구글 서치 콘솔 확인용 | Route 53 TXT `sowontop.com` = `google-site-verification=0s67FVQ3wCWe7G3PdZMJV0znpr-EJo17EvTKO1UjBwc` (지우면 서치 콘솔 소유 확인이 풀림) |
| 스택 `sowontap-api-deploy` | `SiteOrigins=https://sowontop.com,https://www.sowontop.com,https://d2z7bircsm4sfw.cloudfront.net` |

## 아직 없는 것

## 지우기
스택 `sowontap-deploy` → `sowontap-site` 순서로 지운다. S3 버킷은 실수로 지워지지 않게 남는다(`DeletionPolicy: Retain`).

## 서버 (2027-01-01) — `services/sowontap-api`
| 스택 | 만든 것 |
|---|---|
| `sowontap-api-deploy` | CodeBuild `sowontap-api-deploy`, 역할 `sowontap-api-codebuild-role`, 버킷 `sowontap-api-artifacts-994893308421`(30일 뒤 자동 삭제) |
| `sowontap-api` | DynamoDB 표 `sowontap-api`, 함수 `sowontap-api-http`(`towers.mjs`)·`sowontap-api-ws`(`relay.mjs`), HTTP API(`https://er4auc68s0.execute-api.ap-southeast-2.amazonaws.com`), WebSocket API(`wss://9c8912amsj.execute-api.ap-southeast-2.amazonaws.com/live`), 기록 묶음 `/sowontap-api/*`(14일) |

- 올리기: CodeBuild `sowontap-api-deploy` 실행 (main 기준). 화면 배포(`sowontap-deploy`)와 따로예요
- 서버는 `SiteOrigins`에 적힌 화면 주소에서만 부를 수 있어요 (지금 값은 위 '도메인' 표). 주소가 늘면 스택 `sowontap-api-deploy`의 이 값을 고치고 다시 올리기
- 처음 만들 때 겪은 것: 접속 기록 형식에 요청 번호가 꼭 있어야 함 / WebSocket 접속 기록은 계정에 API Gateway용 기록 역할이 있어야 해서 끔 / 함수 파일 이름 `http.mjs`는 Node 기본 모듈과 겹침 / `CodeUri`는 Globals가 아니라 함수마다 적어야 `src`만 묶임

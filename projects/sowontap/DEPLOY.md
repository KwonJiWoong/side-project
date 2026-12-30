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

## 아직 없는 것
- 도메인 (나중에 가비아에서 사서 Route 53으로 연결. 순서는 가만히 `DEPLOY.md` 3번과 같음)
- 실시간 서버 (WebSocket + Lambda + DynamoDB) — `PLAN.md` 7-1
- 검색 노출: `app/layout.tsx`가 `noindex`라 지금은 검색에 잡히지 않음. 처리방침·소개 페이지를 만든 뒤 풀기

## 지우기
스택 `sowontap-deploy` → `sowontap-site` 순서로 지운다. S3 버킷은 실수로 지워지지 않게 남는다(`DeletionPolicy: Retain`).

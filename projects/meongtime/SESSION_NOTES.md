# 멍타임 / Space Out — 작업 이어받기 노트

> 새 세션은 이 파일 → `README.md` → `DEPLOY.md` 순서로 읽고 시작한다. 상태가 바뀌면 이 파일만 고친다.

## 1. 지금 상태 (2026-12-09)
- **사이트**: https://d9nx7pi29d5f3.cloudfront.net (도메인 연결 전, 검색 등록은 도메인 연결 뒤에)
- **코드**: `KwonJiWoong/side-project` 저장소 `main` 브랜치 → `projects/meongtime/` (12/9 `feature/meongtime`에서 머지)
- **기술**: Next.js 16 + React 19 + TypeScript, 정적 내보내기(`out/`). 한국어 `/`, 영어 `/en/`
- **기능**: llms.txt(`app/llms.txt/route.ts`, 주소는 SITE_URL 따라감), 풍경 3종(모닥불·비 오는 창문·눈 내리는 밤, Canvas), 소리(Web Audio, 볼륨 기본 5), 타이머(없음/5/10/20/30분/1시간), 전체 화면·화면 꺼짐 방지·단축키, 오늘/이번 주 기록, 소개·개인정보 처리방침·이용약관(한/영), 404, sitemap·robots
- **기획·디자인 원본**: claude.ai 프로젝트 문서 `realsideproject/side-project/projects/meong/PLAN.md` · `DESIGN.md`

## 2. 파일 지도
| 바꿀 것 | 파일 |
|---|---|
| 문구(한/영) | `src/lib/i18n.ts`, 문서 페이지 본문 `src/content/docs.tsx` |
| 풍경 그림 | `src/lib/scenes.ts` |
| 소리 · 크기 | `src/lib/audio.ts` (`LEVEL`: 볼륨 50 ≈ -24 LUFS), 기본 볼륨 `src/lib/storage.ts` |
| 타이머 선택지 | `src/components/Home.tsx` `TIMERS` |
| 감상 화면 | `src/components/Watch.tsx` |
| 도메인 · 운영자 · 이메일 | `.env.production` `NEXT_PUBLIC_SITE_URL`, `src/lib/site.ts` |
| 스타일 | `styles/` (common.css = 디자인 토큰) |

## 3. AWS
| 항목 | 값 |
|---|---|
| 계정 | `meongtime` **135336844440** (조직 KwonOtter-Team, 루트 메일 kjwworks92+meongtime@gmail.com) |
| 리전 | 시드니 `ap-southeast-2` — 조직 SCP로 서울 불가 (**우회하지 않기**) |
| 스택 `meongtime-site` | 버킷 `meongtime-site-135336844440`(비공개) + CloudFront `E3HCY67FX3OX76`(OAC, 폴더→index.html 함수, 404, 보안 헤더). 템플릿 `deploy/cloudfront-s3.yml` |
| 스택 `meongtime-deploy` | CodeBuild `meongtime-deploy` + 역할 `meongtime-codebuild-role`(이 버킷 쓰기 · 이 배포 캐시 비우기 · 로그만). 템플릿 `deploy/codebuild.yml` |
| MCP 연결 | 관리 계정 콘솔에서 **역할 전환**(계정 135336844440, 역할 `OrganizationAccountAccessRole`) → claude.ai에서 AWS MCP 다시 로그인. 작업 전 `GetCallerIdentity`로 135336844440인지 먼저 확인 |

### AWS 연결이 필요할 때 (Claude가 할 일)
- AWS 작업 전에 `GetCallerIdentity`로 연결과 계정을 확인한다
- 로그인이 끊겼거나 **다른 계정이 필요하면, 말로 설명만 하지 말고 바로 연결 카드를 띄운다**: `SuggestConnectors`에 AWS MCP(directoryUuid `0a14ad3c-54c3-4adf-8a43-90539a225509`). 사용자가 카드로 다시 연결한다
- 카드와 함께 어느 계정으로 연결해야 하는지 한 줄로 알린다 (관리 781415762648 / meongtime 135336844440)
- 연결했다고 하면 다시 `GetCallerIdentity`로 계정부터 확인한다

## 4. 배포
1. 바뀐 내용을 `main`에 push
2. AWS MCP `run_script`로 `codebuild:StartBuild` (projectName `meongtime-deploy`, 리전 ap-southeast-2) → `BatchGetBuilds`로 `SUCCEEDED` 확인 (보통 2~3분)
   - 콘솔에서는 CodeBuild(시드니) → `meongtime-deploy` → 빌드 시작
3. 스크립트 `scripts/deploy-meongtime.sh`가 빌드 → S3 업로드 → 캐시 비우기까지 함
- 작업 환경(클라우드 세션)은 네트워크 허용 목록 때문에 **S3에 직접 올릴 수 없음** → 꼭 CodeBuild로
- GitHub Actions에는 AWS 권한을 주지 않음
- 머지하면 CodeBuild 소스 브랜치를 `main`으로 바꾸기: 스택 `meongtime-deploy`의 `Branch` 파라미터 업데이트

## 5. 남은 일
- [ ] 도메인 정하기 → 구매 → `.env.production` 주소 바꾸기 → ACM 인증서(**us-east-1**) → `meongtime-site` 스택에 `DomainName` · `CertificateArn` → DNS → 재배포 (DEPLOY.md 3단계)
- [ ] 애드센스 신청(도메인 연결 뒤) → `public/ads.txt`, `RootShell.tsx` 스크립트, `Home.tsx` 광고 자리, 유럽 동의 메시지
- [ ] Search Console · 네이버 서치어드바이저 등록 (도메인 연결 뒤)
- [x] `llms.txt` 추가 (12/9)
- [ ] 실기기 확인: 아이폰 Safari(무음 모드 소리, 전체 화면 없음), 안드로이드 Chrome
- [x] Lighthouse 확인 (12/9, 로컬 모바일 기준 /, /en/, /about/, /en/privacy/ 접근성·SEO·권장사항 100, 성능 94~100)
- [ ] 후원 링크는 **아직 넣지 않기**로 함 (넣을 땐 처리방침·약관 문구도 같이)
- [x] `feature/meongtime` → `main` 머지 (12/9)
- [ ] CodeBuild 소스 브랜치를 `main`으로: 스택 `meongtime-deploy`의 `Branch` 파라미터 (AWS MCP 재로그인 필요)

## 6. 관리 계정 쪽 정리할 것 (관리 계정으로 MCP 연결했을 때)
- [x] CloudFormation StackSet `meongtime` 삭제 (12/9). 인스턴스 스택 삭제가 실패해서 스택은 남겨 두고(RetainStacks) StackSet만 지움
- [ ] **meongtime 계정**(시드니)에 남은 스택 `StackSet-meongtime-c9099ae4-…` 정리: 이벤트에서 삭제 실패 원인 확인 → 삭제. 실제 사이트 스택 `meongtime-site`와 헷갈리지 않기
- [ ] 같은 계정의 빈 버킷 `meongtime-web-135336844440`(DeletionPolicy Retain) 확인 후 삭제
- 계정 `First Principles` 루트 메일 변경은 **손대지 않기로 함** (12/9 사용자 결정)
- 참고: 12/9 멤버 계정 메일을 kjwworks92+이름@gmail.com 으로 바꿈 (tinydetour · life-calc · phonedownplz · mulmung-aquarium-v2)

## 7. 결정 기록
- 이름: 한국어 **멍타임**, 영어 **Space Out** (서울 한강 멍때리기 대회 영어 이름에서)
- 물멍 어항과 겹치지 않게 물·물고기 테마는 넣지 않음
- 소리는 음원 파일 없이 코드로 생성, 아주 작게 시작해서 올리는 방식 (갑자기 큰 소리 방지)
- 디자인: 어두운 밤 배경 + 호박색 강조 하나, 고운바탕(제목) + Noto Sans KR
- 운영자 권지웅 · 문의 kjwworks92@naver.com

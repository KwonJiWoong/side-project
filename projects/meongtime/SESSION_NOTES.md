# 멍타임 / Space Out — 작업 이어받기 노트

> 새 세션은 이 파일 → `README.md` → `DEPLOY.md` 순서로 읽고 시작한다. 상태가 바뀌면 이 파일만 고친다.

## 0. 이름 · 도메인 (12/12)
- 한국어 이름을 **멍타임 → 가만히**로 바꿈 (멍타임 앱이 이미 있어서). 영어 이름은 그대로 **Space Out**. 폴더·AWS 계정·스택 이름(`meongtime`)은 내부용이라 그대로 둠
- 도메인 **gamanhi.app** — 가비아에서 구매(첫해 19,800원, 갱신가 확인). Route 53은 신규 계정 제한 때문에 구매처로 쓰지 않음
- Route 53 호스팅 영역 `Z0445425OJKB7F501D7`, 네임서버: ns-766.awsdns-31.net · ns-1714.awsdns-22.co.uk · ns-269.awsdns-33.com · ns-1234.awsdns-26.org → 가비아에서 이 4개로 바꾸기
- ACM 인증서(us-east-1, gamanhi.app + www): `arn:aws:acm:us-east-1:135336844440:certificate/174ca863-1672-46b2-8379-4b1c6724c5bd` (DNS 검증 레코드 영역에 넣어 둠)
- 12/12 연결 완료: 가비아 네임서버 변경 → 인증서 ISSUED → `meongtime-site` 스택 DomainName=gamanhi.app · CertificateArn → A/AAAA 별칭 → 재배포 성공. www.gamanhi.app도 연결(12/12) — CloudFront 함수가 www를 gamanhi.app으로 301 이동. 스택 업데이트할 때 CloudFront 함수 코드·배포 Comment에는 한글 넣지 않기

## 0-1. 운영 방향 (12/12)
- **광고는 되도록 넣지 않고 후원만 받기로 함** → 애드센스 신청 보류. 나중에 후원 링크를 넣을 때 처리방침·llms.txt·FAQ의 광고 문구와 `<aside class="ad">` 자리를 정리
- 풍경 개편(12/12): 시안 3차까지 거쳐 **모닥불**은 사진 느낌 버전을 거쳤다가 '오래 보기 좋다'는 이유로 **원래 그림체(단색 불꽃 3겹 + 막대 장작 2개)로 되돌림**(12/12), **비 = 밤 도시 창문**(흐린 도시 불빛, 유리 물방울에 불빛이 거꾸로 비침, 흘러내림 없음, 새 빗방울이 가끔 톡 맺히고 1~3분에 걸쳐 아주 천천히 마름, 지나가는 차 불빛)으로 `src/lib/scenes.ts` 교체. 사용자 의견: 흐림·노이즈 강하면 싫어함, 물방울 흘러내린 자국·작은 물방울 남는 것 싫어함, 가로등·낮 창가는 탈락. 시안 페이지: https://claude.ai/artifact/6uCW2y22YhztPuWRAdMzpH

## 1. 지금 상태 (2026-12-09)
- **사이트**: https://gamanhi.app (CloudFront d9nx7pi29d5f3.cloudfront.net)
- **코드**: `KwonJiWoong/side-project` 저장소 `main` 브랜치 → `projects/meongtime/` (12/9 `feature/meongtime`에서 머지)
- **기술**: Next.js 16 + React 19 + TypeScript, 정적 내보내기(`out/`). 한국어 `/`, 영어 `/en/`
- **기능**: llms.txt(`app/llms.txt/route.ts`, 주소는 SITE_URL 따라감), 풍경 3종(모닥불·비 오는 창문·눈 내리는 밤, Canvas), 소리(Web Audio, 볼륨 기본 5), 타이머(버튼으로 −5분 · +5분 · +30분 · +1시간 · 없음, 최대 3시간), 전체 화면·화면 꺼짐 방지·단축키, 오늘/이번 주 기록, 소개·개인정보 처리방침·이용약관(한/영), 404, sitemap·robots
- **기획·디자인 원본**: claude.ai 프로젝트 문서 `realsideproject/side-project/projects/meong/PLAN.md` · `DESIGN.md`

## 2. 파일 지도
| 바꿀 것 | 파일 |
|---|---|
| 문구(한/영) | `src/lib/i18n.ts`, 문서 페이지 본문 `src/content/docs.tsx` |
| 풍경 그림 | `src/lib/scenes.ts` |
| 소리 · 크기 | `src/lib/audio.ts` (`LEVEL`: 볼륨 50 ≈ -24 LUFS), 기본 볼륨 `src/lib/storage.ts` |
| 타이머 버튼 · 최대 시간 | `src/components/Home.tsx` `TIMER_STEPS` · `TIMER_MAX` |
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
- CodeBuild 소스 브랜치는 `main` (12/9 변경)

## 5. 남은 일
- [x] 도메인 gamanhi.app 연결 (12/12)
- [ ] 애드센스 신청(도메인 연결 뒤) → `public/ads.txt`, `RootShell.tsx` 스크립트, `Home.tsx` 광고 자리, 유럽 동의 메시지
- [x] Google Search Console 등록 (12/12, 도메인 속성 sc-domain:gamanhi.app, Route 53 TXT로 소유 확인 — TXT 레코드 지우지 않기). sitemap 제출, 첫 화면 색인 요청
- [ ] 네이버 서치어드바이저: 소유 확인 메타 태그를 `src/lib/meta.ts`에 넣음(12/12, 지우지 않기). Claude 브라우저에서는 서치어드바이저가 막혀 있어 등록·사이트맵 제출은 사용자가 직접
- [x] `llms.txt` 추가 (12/9)
- [ ] 실기기 확인: 아이폰 Safari(무음 모드 소리, 전체 화면 없음), 안드로이드 Chrome
- [x] Lighthouse 확인 (12/9, 로컬 모바일 기준 /, /en/, /about/, /en/privacy/ 접근성·SEO·권장사항 100, 성능 94~100)
- [ ] 후원 링크는 **아직 넣지 않기**로 함 (넣을 땐 처리방침·약관 문구도 같이)
- [x] `feature/meongtime` → `main` 머지 (12/9)
- [x] CodeBuild 소스 브랜치 `main`으로 변경 + 재배포 성공 (12/9)

## 6. 관리 계정 쪽 정리할 것 (관리 계정으로 MCP 연결했을 때)
- [x] CloudFormation StackSet `meongtime` 삭제 (12/9). 인스턴스 스택 삭제가 실패해서 스택은 남겨 두고(RetainStacks) StackSet만 지움
- [x] meongtime 계정에 남은 스택 `StackSet-meongtime-c9099ae4-…` 삭제 (12/9). 응답 없던 사용자 지정 리소스 DeployInfo만 남기고(실제 자원 없음) 쓰지 않던 CloudFront E27ZMOL0HLDZYN 등 모두 삭제
- [x] 버킷 `meongtime-web-135336844440`은 이미 없음 (12/9 확인)
- 계정 `First Principles` 루트 메일 변경은 **손대지 않기로 함** (12/9 사용자 결정)
- 참고: 12/9 멤버 계정 메일을 kjwworks92+이름@gmail.com 으로 바꿈 (tinydetour · life-calc · phonedownplz · mulmung-aquarium-v2)

## 7. 결정 기록
- 이름: 한국어 **멍타임**, 영어 **Space Out** (서울 한강 멍때리기 대회 영어 이름에서)
- 물멍 어항과 겹치지 않게 물·물고기 테마는 넣지 않음
- 소리는 음원 파일 없이 코드로 생성, 아주 작게 시작해서 올리는 방식 (갑자기 큰 소리 방지)
- 디자인: 어두운 밤 배경 + 호박색 강조 하나, 고운바탕(제목) + Noto Sans KR
- 운영자 표기 '작은 웹을 만드는 사람'(영문 Small Web Maker) · 문의 kjwworks92@naver.com
  - 2027-01-02 · 실명 대신 이 이름으로 바꿈 · 사용자가 실명을 화면에 쓰지 않기로 함(소원탑부터 적용) · 처리방침·약관·소개의 운영자·개인정보 문의 이름 6곳과 `site.ts`의 `OPERATOR`

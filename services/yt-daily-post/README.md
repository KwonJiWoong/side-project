# yt-daily-post — 유튜브 쇼츠 매일 게시 (준비 중)

## 계정 · 설정 (2026-12-08 완료)
- 채널: 소소 우체국 (Google 계정 kjwworks92@gmail.com)
- Google Cloud 프로젝트 `tinyevent-youtube` (id `tinyevent-youtube-517022`)
  - YouTube Data API v3 사용 설정
  - Google 인증 플랫폼: 외부 · **프로덕션 게시**(테스트 상태면 토큰 7일 만료) · 검수 안 받음(본인만 사용)
  - 범위 `https://www.googleapis.com/auth/youtube.upload`
  - 브랜딩: 홈 https://tinyevent.kr, 처리방침 https://tinyevent.kr/privacy.html, 승인된 도메인 tinyevent.kr
  - OAuth 클라이언트: 데스크톱 앱 `tinyevent-uploader` (JSON은 사용자 PC에만 보관)

## 토큰 받기 (한 번만)
```bash
node get-yt-token.mjs "C:\경로\client_secret_xxx.json"
```
브라우저 로그인 → 허용 → 터미널에 나온 3개 값을 SSM(시드니)에 SecureString으로 직접 저장
- `/tinyevent/yt/client-id`, `/tinyevent/yt/client-secret`, `/tinyevent/yt/refresh-token`

## AWS 자원 (시드니, 2026-12-08)
- S3 `tinyevent-yt-videos`(비공개) · IAM 역할 `tinyevent-yt-daily-post-role`(SSM `/tinyevent/yt/*` 읽기, 버킷 읽기, 로그)
- Lambda `tinyevent-yt-daily-post` (Node 22 · arm64 · 512MB · 180초)
  - CloudFormation 스택 `tinyevent-yt-daily-post`에 **인라인 코드**로 올림 (MCP에서 zip 업로드가 안 됨)
  - 인라인 코드 = `index.mjs`를 CommonJS(`require` / `exports.handler`)로 바꾼 것. index.mjs를 고치면 스택 템플릿도 같이 갱신
- 실행 이벤트: `{ videoUrl | s3Key, title, description, tags, privacy }` (privacy 기본 unlisted)

## 테스트 업로드 (2026-12-08)
- 1편 업로드 성공: https://youtube.com/shorts/-uErQ1UVGLo (일부 공개, 영상은 저장소 `marketing/shorts/test-001.mp4`)
- 확인할 것: 유튜브 스튜디오에서 "비공개로 잠김"(검수 안 받은 API 프로젝트 제한) 표시가 붙는지

## 다음
- 잠김 없으면: 쇼츠 75편 생성 → S3 → EventBridge 매일 실행 (만들기 전 사용자 확인)
- 잠기면: Google API 감사(audit) 신청 또는 스튜디오 수동 업로드

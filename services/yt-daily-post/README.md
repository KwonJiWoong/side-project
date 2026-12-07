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

## 다음
- 쇼츠 영상 생성기(카드 봉투 애니메이션, 시안 2) → 75편
- 테스트 1편 업로드로 **비공개로 잠기는지** 먼저 확인 (검수 안 받은 프로젝트 제한 문서가 서로 다름)
- Lambda + EventBridge (AWS 자원은 만들기 전 사용자 확인)

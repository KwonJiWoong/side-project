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
- CloudFormation 스택 `tinyevent-yt-daily-post` (템플릿 `template.json` ← `node build-template.mjs`, MCP에서 zip이 안 올라가 **인라인 코드**, 4KB 이하)
  - Lambda `tinyevent-yt-daily-post` (Node 22 · arm64 · 180초) — 코드 원본 `index.js`
  - EventBridge 규칙 `cron(30 22 * * ? *)` = 매일 07:30 KST, `{"daily":true}`, 재시도 0 (중복 업로드 방지)
  - 실패 알림: CloudWatch 경보 → SNS `tinyevent-yt-alerts` → kjwworks92@gmail.com (구독 확인 메일 눌러야 받음)
- 스택 밖: IAM 역할 `tinyevent-yt-daily-post-role`, SSM `/tinyevent/yt/*`, S3 `tinyevent-yt-videos`(지금은 안 씀)

## 영상
- 생성: `projects/daily-event`에서 `node scripts/shorts/gen-shorts.mjs` (틀 `scripts/shorts/scene.html`, 인스타와 같은 순서) → `marketing/shorts/out/`
- 보관: GitHub `yt-shorts` 브랜치 (mp4 75편 + manifest.json). Lambda가 raw 주소로 받음
- 순서: START_DATE `2026-12-08`부터 하루 1편(1편은 12/8 08:1x 수동 실행으로 공개: https://youtube.com/shorts/BNolsqVS4C8) → 75번째 2027-02-20. 그 뒤엔 영상이 없으면 그냥 건너뜀
- 공개 범위: 매일 모드는 공개, 직접 실행(`{videoUrl,title,...}`)은 기본 일부 공개

## 3안 (2026-12-13 교체)
- No.06~75를 3안으로 바꿔 `yt-shorts` 브랜치에 덮어씀 (No.01~05는 2안 그대로, 이미 올라감). manifest · 제목은 같음
- 3안: 첫 장면부터 제목 + "오늘, 해 볼래요?", 봉투 1초 안에 열림, 소인 쾅, 카드가 봉투로 돌아가 9초 반복, 직접 합성한 낮은 건반 소리
- 만들기: `python3 scripts/shorts/make-audio.py` → `SCENE=scene-v3.html AUDIO=marketing/shorts/bed-v3.wav OUT_DIR=marketing/shorts/out-v3 node scripts/shorts/gen-shorts.mjs`
- 근거: 쇼츠는 첫 2초 넘김 비율 · 시청 지속이 확산을 정함, 반복 템플릿은 수익화 제한 위험 → 일주일에 1~2편은 다른 형식 섞기(직접 해 본 영상 · 주간 모음 · 질문형) 검토

## 테스트 (2026-12-08)
- 1편 일부 공개 업로드 → 스튜디오에서 잠김 없음 확인: https://youtube.com/shorts/-uErQ1UVGLo

## 멈추는 경우
- 구글 비밀번호 변경 · 앱 연결 해제 · 클라이언트 보안 비밀 교체 → 토큰 다시 받아 SSM 갱신
- 75편 끝 → 영상 더 만들어 `yt-shorts`에 추가하고 manifest 늘리기

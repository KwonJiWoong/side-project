# 소소 우체국 — 인스타그램 매일 게시

> 목표: 매일 오전 7시 30분 '오늘의 초대장' 이미지 1장을 인스타(@kjwworks92, 크리에이터 계정)에 올린다.
> 마지막 갱신: 2026-12-09

## 1. 결정

| 항목 | 결정 |
|---|---|
| 방식 | **AWS Lambda + Instagram API**(Instagram 로그인 방식, 페이스북 페이지 불필요) |
| 이미지 | **A안 · 초대장 카드** 1080×1350 JPEG. 날짜 대신 `No.01` → 75일 뒤 처음부터 다시 |
| 순서 | 같은 갈래가 이틀 연속 나오지 않게 섞음 (`scripts/gen-ig-images.mjs`가 매번 같은 순서로 만듦) |
| 시간 | 매일 07:30 (Asia/Seoul, 유튜브 쇼츠와 같은 시각) |
| 시안 | 캔버스 https://claude.ai/artifact/U6BiAz7ND1jQHK7zgKrfjY (A 초대장 카드 · B 봉투 · C 엽서) |

## 2. 지금 상태 (2026-12-09)

- 수동 예약으로 **No.04까지 게시함 (No.04 = 12/9)** → 첫 게시일을 12/6으로 본다. Lambda `START_DATE`도 `2026-12-06`(템플릿 반영) → 자동이 켜지는 날 번호가 그대로 이어짐
- Meta 개발자 가입 완료(12/9, 페이스북 kjwworks92@gmail.com). 앱 사용 사례 'Instagram API' → **API setup with Unified login**(옛 'Instagram 로그인')은 비즈니스 포트폴리오가 필요 → 포트폴리오 `Tinyevent` 만듦(자산 0개)
- **막힌 곳: 계정 추가 시 "Instagram 계정의 기존 소유권을 제거하지 못했습니다"** — 계정 센터 연결은 정상(페이스북 권지웅 + 인스타 kjwworks92 · littlewebdeve), 다른 포트폴리오 없음. 포트폴리오 설정 → Instagram 계정 직접 추가도 같은 오류
  - 다음 시도: ① 하루 뒤 재시도(새 포트폴리오 제한 추정) ② 안 되면 B안 'Facebook 로그인이 포함된 API' — 페이스북 페이지 '소소 우체국'을 만들어 인스타와 연결 (Lambda 코드는 graph.facebook.com 쪽으로 조금 수정 필요) ③ 개발자 지원 문의
- 그동안 **인스타 앱 '게시물 예약'으로 수동 운영** (PC 웹에는 예약 기능 없음 → 휴대폰 앱)
  - 예약표 아티팩트: https://claude.ai/artifact/FoY6RfG8PUurpgd7bRfLBR (75장 이미지 + 캡션 복사 + 예약함 체크, 12/9에 첫 게시일 12/6 · 07:30 · No.01~04 체크로 고침)
  - 게시할 때 'Facebook에 자동으로 공유'는 끄기, 대체 텍스트에 초대장 제목 넣기
- 준비 완료: `public/ig/` 75장 + manifest 커밋(12/9, **배포는 아직** — AWS MCP가 다른 계정에 연결돼 있었음), Lambda `services/ig-daily-post/index.js` + `template.json`(07:30 KST, 재시도 0, 실패 메일은 유튜브와 같은 SNS)

## 3. 파일

| 파일 | 하는 일 |
|---|---|
| `scripts/gen-ig-images.mjs` | events.json → `public/ig/001.jpg …` + `public/ig/manifest.json`(게시 순서 · 캡션). 아직 실행 안 함 |
| `../../services/ig-daily-post/` | Lambda 코드 · IAM 정책 · README(만들 AWS 자원 표). **AWS에는 아직 안 만듦** |

이미지 만들기:
```bash
npm i -D playwright @fontsource/gowun-batang pretendard
npx playwright install chromium
node scripts/gen-ig-images.mjs   # projects/daily-event 에서
```

## 4. API가 열리면 할 일

1. (사용자) Meta 앱 만들기 → Instagram → API setup with Instagram login → 계정 추가 → Generate token
2. (사용자) 토큰 · 사용자 ID를 SSM(시드니)에 직접 저장 — 채팅에 붙여 넣지 않기
   - `/tinyevent/ig/access-token` (SecureString), `/tinyevent/ig/user-id` (String)
3. 이미지 생성 → `public/ig/` 커밋 → 배포 → `https://tinyevent.kr/ig/001.jpg` 확인
4. 스택 `tinyevent-ig-daily-post` 생성(`services/ig-daily-post/template.json`, CAPABILITY_NAMED_IAM) → `{"dryRun": true}`로 그날 번호 확인 → 수동 예약이 남아 있는 날과 겹치지 않게 켜기. `START_DATE`는 12/6 그대로(번호는 날짜로 계산)

## 5. API 조건 (2026-12 확인)

- 프로페셔널 계정(크리에이터/비즈니스)만, 이미지는 JPEG · 공개 URL, 24시간에 100개까지
- 토큰 60일 만료 → Lambda가 7일마다 갱신

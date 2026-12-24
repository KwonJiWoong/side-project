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

## 2. 지금 상태 (2026-12-09 05:30)

- **자동 게시 켜짐** — 스택 `tinyevent-ig-daily-post`(시드니): Lambda(인라인 코드) · EventBridge 매일 22:30 UTC = **07:30 KST** · 재시도 0 · 실패 시 SNS `tinyevent-yt-alerts` 메일
- `START_DATE` 2026-12-05 (No.01~04 수동 게시, **No.05는 12/9 05:3x Lambda로 첫 API 게시 성공**) → **12/10 07:30 No.06부터 자동**
- 토큰: Meta 앱(사용 사례 Instagram API → **API setup with Unified login**) · 비즈니스 포트폴리오 `Tinyevent` · 구성 `tinyevent-publish`(시스템 사용자 토큰 **SUAT, 만료 없음** → 갱신 안 함) · 호출 주소 `graph.facebook.com/v25.0`. 확인: `{check:true}` → kjwworks92 (IG ID 17841475755424522)
  - 겪은 일: 계정 추가 시 "기존 소유권 제거 실패", Instagram 테스터 추가 "Invalid id" → 1단계 '구성'을 만든 뒤 2단계에서 토큰이 나옴
- 이미지: `public/ig/` 75장 + manifest, 12/9 배포됨
- **12/11 · 12/12 게시 실패** (Instagram `400 OAuthException API access blocked`, 새 앱 일시 제한으로 추정) → No.07 · No.08 건너뜀, 12/13부터 정상(No.09~)
- 실패 알림 메일: 첫 구독 확인을 3일 안에 안 눌러 구독이 지워졌었음 → 12/14 다시 구독 · 확인 · 시험 알림 보냄
- 예약표 아티팩트(https://claude.ai/artifact/FoY6RfG8PUurpgd7bRfLBR)는 이제 안 써도 됨 (수동 예약이 남아 있으면 지워서 두 번 올라가지 않게)
- 확인 · 조작: Lambda 테스트 이벤트 `{"dryRun":true}`(오늘 번호), `{"check":true}`(토큰), `{"force":true}`(같은 날 다시)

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

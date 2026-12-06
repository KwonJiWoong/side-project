# 소소 우체국 — 인스타그램 매일 게시

> 목표: 매일 오전 8시 '오늘의 초대장' 이미지 1장을 인스타(@kjwworks92, 크리에이터 계정)에 올린다.
> 마지막 갱신: 2026-12-06

## 1. 결정

| 항목 | 결정 |
|---|---|
| 방식 | **AWS Lambda + Instagram API**(Instagram 로그인 방식, 페이스북 페이지 불필요) |
| 이미지 | **A안 · 초대장 카드** 1080×1350 JPEG. 날짜 대신 `No.01` → 75일 뒤 처음부터 다시 |
| 순서 | 같은 갈래가 이틀 연속 나오지 않게 섞음 (`scripts/gen-ig-images.mjs`가 매번 같은 순서로 만듦) |
| 시간 | 매일 08:00 (Asia/Seoul) |
| 시안 | 캔버스 https://claude.ai/artifact/U6BiAz7ND1jQHK7zgKrfjY (A 초대장 카드 · B 봉투 · C 엽서) |

## 2. 지금 상태

- **Meta 개발자 가입이 막힘** — 처음 쓰는 기기 보안 조치 + 한국(+82) 번호로 인증 문자가 오지 않음 (Meta 커뮤니티에 같은 사례 많음)
  - 풀 방법 후보: 하루 이상 쉬었다 재시도 → 카드 등록으로 인증(청구 없음) → 개발자 지원 문의
- **그동안 임시 운영: 인스타 앱 '게시물 예약'으로 수동 예약** (PC 웹에는 예약 기능 없음 → 휴대폰 앱)
  - 예약표 아티팩트: https://claude.ai/artifact/FoY6RfG8PUurpgd7bRfLBR (75장 이미지 + 캡션 복사 + 예약함 체크)
  - 게시할 때 'Facebook에 자동으로 공유'는 끄기, 대체 텍스트에 초대장 제목 넣기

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
4. (확인받고) Lambda · Scheduler 생성 → `{"dryRun": true}` → 수동 1회 → 일정 켜기. `START_DATE`는 수동 예약이 끝나는 다음 날로 맞추기

## 5. API 조건 (2026-12 확인)

- 프로페셔널 계정(크리에이터/비즈니스)만, 이미지는 JPEG · 공개 URL, 24시간에 100개까지
- 토큰 60일 만료 → Lambda가 7일마다 갱신

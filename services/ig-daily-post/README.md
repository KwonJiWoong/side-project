# ig-daily-post — 인스타 매일 자동 게시 Lambda

매일 07:30(KST) `tinyevent.kr/ig/manifest.json`에서 오늘 차례 이미지를 골라 인스타에 올린다.
**12/9 만듦** — 스택 `tinyevent-ig-daily-post` (`template.json` ← `node build-template.mjs`, CAPABILITY_NAMED_IAM). 지금 상태는 `projects/daily-event/INSTAGRAM.md`

## 만들 AWS 자원 (시드니 `ap-southeast-2`, 예상 비용 ≈ 0원)

| 자원 | 이름 | 설정 |
|---|---|---|
| IAM 역할 | `tinyevent-ig-daily-post-role` | 신뢰: `lambda.amazonaws.com` · 정책: `iam-policy.json` |
| Lambda | `tinyevent-ig-daily-post` | Node.js 22.x · `index.handler` · 메모리 256MB · 제한 시간 90초 |
| Scheduler 역할 | `tinyevent-ig-scheduler-role` | 신뢰: `scheduler.amazonaws.com` · `lambda:InvokeFunction` (위 함수만) |
| EventBridge Scheduler | `tinyevent-ig-daily-0800` | `cron(0 8 * * ? *)` · 시간대 `Asia/Seoul` · 재시도 2회 |

### Lambda 환경 변수
| 이름 | 값 | 설명 |
|---|---|---|
| `START_DATE` | `2026-12-06` | No.01을 올리는 날(KST). 75일 뒤 No.01부터 다시 |
| `SITE_URL` | `https://tinyevent.kr` | 기본값과 같으면 생략 |
| `GRAPH_VERSION` | `v25.0` | API 버전 바뀌면 여기만 수정 |

### SSM 파라미터 (`/tinyevent/ig/…`)
| 이름 | 누가 만드나 |
|---|---|
| `access-token` (SecureString) | **사용자** — 대시보드에서 받은 토큰 |
| `user-id` (String) | **사용자** — 인스타 사용자 ID 숫자 |
| `last-posted` | Lambda — 같은 날 두 번 올리는 것 방지 |
| `token-refreshed-at` | Lambda — 7일마다 토큰 갱신 |

## 동작
1. 오늘 번호 = (오늘 − START_DATE) % 75 → manifest의 이미지 · 캡션
2. `last-posted`가 오늘이면 건너뜀 (재시도로 중복 게시 방지)
3. `POST /{user-id}/media` → `status_code`가 FINISHED 될 때까지 5초 간격 대기 → `POST /{user-id}/media_publish`
4. 토큰이 7일 넘었으면 `refresh_access_token`으로 갱신해 다시 저장 (60일 만료 방지)
5. 로그에는 토큰을 남기지 않음

## 확인 방법
- 콘솔 테스트 이벤트 `{"dryRun": true}` → 게시 없이 오늘 이미지 주소 · 캡션만 반환
- 처음 실제 게시는 `{}`로 1번 수동 실행 → 인스타에서 확인 → 그다음 스케줄 켜기
- 같은 날 다시 올려야 하면 `{"force": true}`

## 순서
1. (사용자) 토큰 · 사용자 ID를 SSM에 저장
2. 레포에 `scripts/gen-ig-images.mjs` 추가 → 실행 → `public/ig/` 커밋 → 배포 → `https://tinyevent.kr/ig/001.jpg` 열리는지 확인
3. (확인 받고) 위 자원 생성 → dryRun → 수동 1회 게시 → 스케줄 켜기

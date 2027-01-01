# 소원탑 서버 (sowontap-api)

남긴 탑을 계곡에 올리고, 남의 탑과 쌓는 모습을 보여 주는 서버예요. 사이트(`projects/sowontap`)와 따로 AWS에 올려요.
소원탑 계정 `sowontap`(994893308421), 시드니(`ap-southeast-2`).

| 주소 | 하는 일 |
|---|---|
| `POST /towers` | 탑 올리기 `{ anon, day, kinds, stones, replay? }` → `{ id }`. 기기마다 하루 하나(다시 올리면 바뀜) |
| `GET /towers` | 최근에 남긴 탑 24개까지 (30초 캐시). 익명 번호는 내보내지 않아요 |
| `GET /replay?day=&id=` | 그 탑을 쌓은 과정 |
| `GET /stats?day=` | 지금 접속한 사람 수, 그날 남겨진 탑 수, 그날 가장 높은 탑(cm). 높이는 올라온 숫자가 아니라 돌 모양으로 서버가 계산 (30초 캐시) |
| `DELETE /towers` | `{ anon }` → 그 기기가 올린 탑을 모두 지움 |
| WebSocket `/live` | 같은 계곡(최대 6명)에 있는 사람에게 돌 위치를 그대로 넘겨줌. 저장하지 않음 |

| 파일 | 하는 일 |
|---|---|
| `src/towers.mjs` | 위 HTTP 주소 4개 (파일 이름을 `http.mjs`로 하면 Node의 기본 모듈과 겹쳐서 안 돼요) |
| `src/relay.mjs` | 실시간 전달. 접속마다 1초에 4건까지, 한 건 12KB까지 |
| `src/lib.mjs` | 입력 검사, 보관 기간(`KEEP_DAYS` 30일), 저장 모양 |
| `src/db.mjs` | DynamoDB 읽기·쓰기 |
| `template.yaml` | 자원 전체 (스택 `sowontap-api`) |
| `buildspec.yml` · `deploy-codebuild.yml` | 올리는 순서와 그걸 돌리는 CodeBuild (스택 `sowontap-api-deploy`) |

## 저장하는 것 (처리방침 `projects/sowontap/app/privacy/page.tsx`와 같아야 해요)
- 표 `sowontap-api`: 남긴 탑(익명 번호, 날짜, 소원 종류, 돌 모양·자리)과 쌓은 과정 → 30일 뒤 자동 삭제. 실시간 접속 목록(접속 번호·방 번호) → 2시간 뒤 자동 삭제
- 기록: HTTP 접속 기록(IP·시각·주소·브라우저)과 함수 기록 → 14일. WebSocket 접속 기록은 켜지 않음
- 직접 적은 소원 글은 화면에서 보내지 않아요

## 올리기
AWS 콘솔이나 CLI에서 CodeBuild 프로젝트 `sowontap-api-deploy`를 실행하면 main의 이 폴더를 테스트하고 올려요.
화면 주소가 바뀌면(도메인 연결 등) 스택 `sowontap-api-deploy`의 `SiteOrigins` 값을 고쳐요. 여기에 없는 주소에서는 브라우저가 서버를 부르지 못해요.

## 비용을 막는 장치
- HTTP: 모두 합쳐 1초에 10건(순간 20건)
- WebSocket: 모두 합쳐 1초에 20건(순간 40건), 화면은 1초에 2번까지만 보냄, 화면이 가려지면 연결을 끊음
- 예산 알림 `sowontap-monthly` 5달러 (알려 주기만 하고 멈추지는 않아요)

## 확인
```bash
npm test
```

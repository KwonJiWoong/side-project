# 도파민 메뉴판 인스타그램 자동 게시

매일 밤 9시 30분(KST)에 그날 날짜의 게시물을 인스타그램 @phonedownplz에 올린다.

## 구성 (AWS 계정 507974150416, 시드니 ap-southeast-2)
| 무엇 | 이름 |
| --- | --- |
| Lambda (Python 3.12) | `phonedownplz-instagram-post` — 코드는 이 폴더 `handler.py` |
| 예약 실행 | EventBridge Scheduler `phonedownplz-instagram-daily` — `cron(30 21 * * ? *)` Asia/Seoul, 실패 시 2번 재시도 |
| 토큰 | Secrets Manager `phonedownplz/instagram` (값 = Meta 시스템 사용자 토큰, 만료 없음) |
| 실행 역할 | IAM `phonedownplz-autopost-role` (비밀 읽기, 버킷 `sns/*` 읽기·쓰기, 로그) / `phonedownplz-autopost-scheduler` (Lambda 호출) |
| 게시물 파일 | 사이트 버킷 `phonedownplz-site-507974150416`의 `sns/` → `https://phonedownplz.com/sns/...` 로 공개 (인스타가 이미지 주소를 직접 가져감) |

Meta 쪽: 앱 `phonedownplz autopost`(ID 1450284023759315, Tinyevent 비즈니스 포트폴리오), 시스템 사용자 `phonedownplz-poster`(Employee, 앱 개발 + @phonedownplz 콘텐츠·인사이트 권한), 인스타 사용자 ID `17841410269924533`.

## 게시물 넣는 법
- `sns/queue.json` — `[{"date": "2026-12-14", "images": ["sns/2026-12-14/1.jpg", ...], "caption": "본문"}]`
- 이미지는 **JPEG**만 (인스타 API 제한), 1080×1350 권장, 한 게시물 최대 10장
- 올린 기록은 `sns/posted/<날짜>.json`. 이 파일이 있으면 같은 날 다시 올리지 않는다

## 손으로 실행하기 (Lambda 테스트 이벤트)
- `{"mode": "check"}` — 토큰·계정 연결 확인 (게시 없음)
- `{"mode": "dry", "date": "2026-12-14"}` — 이미지·본문을 인스타 서버에 준비만 해 보고 게시하지 않음
- `{"mode": "post", "date": "2026-12-14"}` — 그날 게시물을 바로 올림

## 코드 고친 뒤 올리기
작업 컴퓨터에서 S3로 직접 못 올리면 CodeBuild `phonedownplz-deploy`를 buildspec 덮어쓰기로 실행해 `handler.py`를 zip → `s3://phonedownplz-site-507974150416/_build/autopost.zip`에 올린 뒤 `UpdateFunctionCode`(S3 지정)하고 zip을 지운다.

## 토큰이 막혔을 때
비즈니스 설정 → 시스템 사용자 → `phonedownplz-poster` → 토큰 생성(앱 phonedownplz autopost, 만료 안 함, `instagram_basic` · `instagram_content_publish` · `instagram_manage_insights`) → Secrets Manager 값 교체 → `{"mode": "check"}`로 확인.

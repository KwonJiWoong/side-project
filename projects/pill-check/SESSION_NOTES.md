# 아 맞다 약! 이어받기 노트

## 지금 상태
- 운영 중단. AWS에는 남은 것이 없고, 코드는 저장소와 GitHub Pages(포트폴리오 카드)에만 있음
- 도메인 amatdayak.com은 산 적 없음. 푸시 서버(`services/pill-push`)도 올린 적 없음(`js/main.js`의 `PUSH` 비어 있음)

## 결정 기록
- 2026-12-24 · CloudFront에 붙은 WAF 삭제 · 거의 쓰지 않는 사이트에 월 $6 정도가 나감 · 버린 안: 그대로 두기
- 2026-12-25 · CloudFront · 빈 S3 버킷 · Route 53 영역(www.amatdayak.com) 삭제 · 파일이 0개였고 방문 기록도 없음 · 버린 안: 빈 채로 두기(Route 53 월 $0.5)
- 백업: `amatdayak-backup-20261225.zip` (사이트 · 푸시 서버 코드 · AWS 설정). 운영자가 보관

## 다시 열 때
- S3 버킷과 CloudFront를 새로 만들고 `scripts/LAUNCH-pill-check.md` 순서대로 진행

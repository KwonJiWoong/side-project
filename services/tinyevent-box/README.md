# 소소 우체국 사서함 API

기록을 브라우저에서 잠근 덩어리(blob)만 보관한다. 설계: `projects/daily-event/SYNC.md`

- `src/index.js` — Lambda (Node.js 22, arm64). 4KB 미만이어야 템플릿에 그대로 들어감
- `make-template.py` — `template.json`(CloudFormation) 생성
- 스택 `tinyevent-box` (시드니 `ap-southeast-2`): DynamoDB `tinyevent-box`(프로비저닝 5/5, TTL `ttl`) · Lambda `tinyevent-box` + 함수 URL(AWS_IAM) · CloudFront 호출 권한 · 로그 14일 · 월 1달러 예산 알림
- CloudFront `EDYZ0WUAEAW9V`에 `/api/*` 동작은 스택 밖에서 직접 추가 (OAC 종류 lambda)

코드를 고친 뒤: `python3 make-template.py` → 스택 업데이트

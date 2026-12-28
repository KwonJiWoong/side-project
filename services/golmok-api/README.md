# 골목페이지 휴무 · 가격 입력 서버

사장님이 휴대폰 관리 화면(`projects/golmok-page/admin/`)에서 **임시 휴무 · 일찍 닫는 날**을 넣으면,
가게 페이지 맨 위 알림 띠와 영업 상태가 바로 바뀌게 해 주는 서버예요. 사이트와 따로 AWS에 올려요.

## 구성

```
사장님 휴대폰 ─(PIN 로그인 · 휴무 등록)─▶ API Gateway ─▶ ApiFunction ─▶ DynamoDB
손님 휴대폰(가게 페이지) ─(휴무 목록 읽기)──▶      〃           〃            〃
```

| 주소 | 누가 | 하는 일 |
|---|---|---|
| `GET /shops/{가게}/closures` | 누구나 | 아직 안 끝난 휴무 목록 (30초 캐시) |
| `POST /shops/{가게}/login` | 사장님 | `{ pin }` → 30일 동안 쓰는 토큰 |
| `POST /shops/{가게}/closures` | 사장님(토큰) | 휴무 등록 `{ from, to?, type: closed/early, until?, message? }` |
| `DELETE /shops/{가게}/closures/{id}` | 사장님(토큰) | 휴무 지우기 |
| `GET /shops/{가게}/prices` | 누구나 | 사장님이 바꾼 가격 `{ prices: { 메뉴: { price, base } }, last }` (30초 캐시) |
| `POST /shops/{가게}/prices` | 사장님(토큰) | 가격 바꾸기 `{ changes: [{ key, price, base }] }` 또는 방금 바꾼 것 되돌리기 `{ undo: true }` |

| 파일 | 하는 일 |
|---|---|
| `src/api.mjs` | 위 6개 주소 처리 |
| `src/rules.mjs` | 입력 검사 (한국 시간 기준 날짜, 6개월 안, 한 번에 31일까지, 문구 60자) |
| `src/auth.mjs` | PIN 해시(scrypt), 로그인 토큰 서명·확인 |
| `src/db.mjs` | DynamoDB 읽기 · 쓰기 |
| `src/add-shop.mjs` | 가게 등록 · 비밀번호 바꾸기 (내 PC에서 실행) |
| `template.yaml` | AWS에 한 번에 만드는 설정 (SAM) |

### 지키는 것
- PIN은 그대로 저장하지 않고 해시만 저장해요.
- 5번 틀리면 15분 잠겨요.
- 비밀번호를 바꾸면 예전에 로그인한 휴대폰은 모두 다시 들어와야 해요.
- 끝난 휴무는 마지막 날 이틀 뒤 자동으로 지워져요.
- 바꾼 가격은 `base`(그때 shop.json에 적힌 가격)와 같이 저장해요. shop.json의 가격을 새로 고쳐 배포하면 `base`와 달라져서 예전에 바꾼 가격은 저절로 쓰이지 않아요.
- 두 휴대폰이 동시에 가격을 바꾸면 늦은 쪽은 저장하지 않고 "화면을 새로 열어 주세요"라고 알려요.
- 저장하는 것: 가게 코드·이름, PIN 해시, 휴무 날짜·종류·한 줄 안내, 바꾼 메뉴 가격. 사장님 개인정보는 저장하지 않아요.

## 올리는 순서

### 1. 준비 (한 번만)
- AWS CLI, SAM CLI, Node.js 22 설치
- KwonOtter-Team 멤버 계정 `golmok-page` (ID `486559661935`, `kjwworks92+golmokpage@gmail.com`, 2026-12-21 생성). 리전 `ap-northeast-2`

### 2. 토큰 비밀 문자열 만들기 (한 번만)
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```
나온 글자를 적어 두세요. 저장소 · 카톡 등에 올리지 마세요. 바꾸면 모든 사장님이 다시 로그인해야 해요.

### 3. 올리기
```bash
cd services/golmok-api
sam build
sam deploy --guided
```
| 항목 | 넣을 값 |
|---|---|
| Stack Name | `golmok-api` |
| AWS Region | `ap-northeast-2` |
| SiteOrigins | 관리 화면·가게 페이지 주소, 쉼표로 (예: `https://golmokpage.kr,https://kwonjiwoong.github.io`) |
| TokenSecret | 2번 글자 |
| 나머지 | 엔터, `ApiFunction has no authentication` 질문은 `y` (토큰 확인은 함수 안에서 해요) |

끝나면 Outputs에 `ApiBase`, `TableName`이 나와요.

### 4. 가게 등록 (가게마다)
```bash
cd services/golmok-api/src
npm install
node add-shop.mjs --table <TableName> --shop demo-cafe --name "모래시계 커피" --pin 123456
```
- 가게 코드: 영문 소문자·숫자·`-` 3~40자. 가게 페이지와 관리 화면 주소에 들어가요.
- PIN: 숫자 6자리. 사장님께 직접 알려 드리고, 카톡에는 남기지 않기.
- 같은 명령을 다시 실행하면 PIN이 바뀌어요.

### 5. 사이트에 연결
- `projects/golmok-page/admin/js/main.js` 의 `API_BASE`
- `projects/golmok-page/scripts/shop-config.mjs` 의 `API_BASE` (모든 가게 페이지가 함께 씀)

에 3번 `ApiBase` 주소를 넣고 `node scripts/build-shops.mjs`를 실행해요. 가게 코드는 각 `shop.json`의 `id`예요. 예시 가게(`demo: true`)는 서버를 쓰지 않아요.

## 고칠 때
```bash
cd services/golmok-api/src && npm test   # 입력 검사 · 로그인 · 등록 흐름 테스트
cd .. && sam build && sam deploy         # 다시 올리기
```

## 비용 (참고)
가게 수십 곳까지는 거의 무료예요.
- Lambda · DynamoDB: 상시 무료 한도 안
- API Gateway(HTTP API): 첫 12개월 무료, 이후 100만 건당 약 $1 (가게 페이지 방문 때마다 1번 읽음, 30초 캐시)

## 현재 배포 (2026-12-21)
- 계정 `golmok-page` (486559661935), **리전 `ap-southeast-2` (시드니)** — 조직 SCP가 서울을 막고 시드니만 허용
- 스택 `golmok-api`
  - ApiBase: `https://u3tny8gba7.execute-api.ap-southeast-2.amazonaws.com`
  - 테이블: `golmok-api-ShopsTable-15DQS1S6RYW4L`
  - SiteOrigins: `https://golmokpage.com`, `https://d2qop232leapld.cloudfront.net`, `https://kwonjiwoong.github.io`
- TokenSecret은 배포 때 무작위로 만들어 스택 파라미터(NoEcho)에만 있음. 어디에도 적지 않음
- 코드는 esbuild로 한 파일(CommonJS)로 묶어 `InlineCode`로 올림
  - 묶기: `npx esbuild src/api.mjs --bundle --platform=node --format=cjs --external:@aws-sdk/* --minify --charset=ascii --outfile=index.js`
  - 핸들러 `index.handler`. 다시 올릴 때는 템플릿의 InlineCode 줄만 바꿔 변경 세트로 업데이트 (파라미터는 UsePreviousValue)
- **2026-12-28 업데이트**: 가격 주소 2개(`GET`·`POST /shops/{가게}/prices`) 추가. 변경 세트 `owner-prices-20261228`, 테이블은 그대로. 사이트도 같은 날 배포함
- 코드를 옮길 때 글자가 틀리지 않게 md5를 비교하고, 변경 세트에서 `ShopsTable`이 바뀌지 않는지 본 뒤 실행하기
- 배포 후 확인: 로그인(틀림 401 / 맞음 200) → 등록 → 목록 → 토큰 없이 등록 401 → 삭제 (테스트 가게는 지움)

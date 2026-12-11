# 소소 우체국 — Google Analytics 노트

> 분석 관련 작업(이벤트 추가 · 이름 변경 · GA 설정)을 할 때 이 파일을 먼저 읽고, 끝나면 표를 고친다.
> 새 이벤트를 넣으면 **3장 표 · GA 맞춤 측정기준 · 개인정보 처리방침(수집 항목이 바뀔 때)** 세 곳을 같이 본다.

## 1. 기본 정보

| 항목 | 값 |
|---|---|
| GA 계정 · 속성 | kjwworks92 → `tinyevent` |
| 측정 ID | `G-1VG5MVW0S7` (`src/config.js`의 `GA.id`) |
| 켜지는 조건 | 주소가 `tinyevent.kr`일 때만 (`GA.domain`). 로컬 · 미리보기 · 다른 주소는 꺼짐 |
| 불러오는 방식 | `src/lib/analytics.js`가 gtag 스크립트를 외부 파일로 붙임 (CSP가 인라인 스크립트를 막아서). 태그 관리자에 태그를 따로 추가하지 않는다 → 중복 집계됨 |
| 적용 페이지 | 메인(React, `src/main.jsx`) + 글 페이지 · 404 (`src/static-page.js`) |
| 시작일 | 2026-12-01 (처리방침 시행일과 같음) |
| CSP 허용 | `googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com` (BACKEND.md 보안 헤더) |

## 2. 보내지 않는 것 (지킬 것)

- 한 줄 기록(메모) 내용, 기록 옮기기 링크 내용은 절대 보내지 않는다
- 기록 옮기기 데이터는 주소의 `#import=` (해시)에만 둔다. GA의 페이지 주소에는 해시가 들어가지 않으므로 안전. **쿼리(`?`)로 옮기지 말 것**
- 이름 · 이메일 같은 개인 정보를 이벤트 값에 넣지 않는다

## 3. 보내는 이벤트

자동: `page_view`(페이지 열 때), GA 향상된 측정(스크롤 · 바깥 링크 클릭 등)

주소의 `?tab=` · `?intro` · `?source=`는 `lib/entry.js`가 분석이 켜지기 전에 지운다 → 페이지뷰가 두 번 잡히지 않고, 페이지 목록에 `/?source=pwa` 같은 줄이 따로 생기지 않음

| 이벤트 | 언제 | 값(매개변수) | 코드 위치 |
|---|---|---|---|
| `choose_type` | 유형 고르기 | `user_type` | App.jsx `chooseType` |
| `open_invite` | 봉투 열기 | `user_type`, `category`, `event_id`, `special` (`yes` 반짝 우표 초대장 · `no`) | App.jsx `openInvite` |
| `swap_invite` | 다른 초대장 받기 | `user_type`, `category`, `event_id`(새 초대장) | App.jsx `swapInvite` |
| `accept_invite` | 도전할게요 | `user_type`, `event_id` | App.jsx `acceptInvite` |
| `stamp_done` | 완료 소인 찍기 ★ | `user_type`, `event_id` | App.jsx `toggleStamp` |
| `stamp_cancel` | 소인 취소 | `user_type`, `event_id` | App.jsx `toggleStamp` |
| `share_card` | 결과 카드 저장 · 공유 | `method` (`save` · `share`) | ShareCard.jsx |
| `weekly_letter_close` | 주간 우체국 편지를 [편지 잘 받았어요]로 닫음 | `stamp_count` (지난주 소인 1~7) | App.jsx |
| `box_open_other` | 다른 사서함으로 바꿈 (확인 뒤, 이 기기 기록은 덮어씀) | `method` (`qr` · `words` · `undo` 30일 되돌리기), `replaced_days` (지워진 이 기기 기록 수) | lib/useBox.js |
| `box_key_view` | [내 열쇠 보기] | 없음 | BoxCard.jsx |
| `box_key_save` | QR 이미지 저장 · 열쇠 문구 복사 | `method` (`qr` · `copy`) | BoxCard.jsx |
| `box_clear` | [기록 모두 지우기] 확인 | 없음 | lib/useBox.js |
| `sticker_earn` | 스티커를 받음 (처음 공개 때 기존 사용자는 한꺼번에) | `sticker_id`, `batch` (`yes` · `no`) | App.jsx |
| `sticker_view` | 수첩에서 스티커 크게 보기 | `id` | StickerBook.jsx |
| `sticker_save` | 스티커 그림 저장 | `id` | StickerDialog.jsx |
| `sticker_share` | 자랑 카드 공유 · 저장 | `kind` (`one` 한 장 · `book` 수첩 · `sticker` 그림), `method` (`share` · `save`) | lib/stickerCard.js |
| `letter_read` | 30일 전 '미래의 나에게 편지'를 [잘 읽었어요]로 닫음 | 없음 | App.jsx |
| `site_share` | '소소 우체국 알려 주기' 누름 (공유 완료 또는 주소 복사) | `place` (`stamp` 소인 뒤 쪽지 · `footer` 푸터 위 띠), `method` (`share` · `copy`) | lib/siteShare.js |
| `transfer_export` | 기록 옮기기 링크 만들기 | `method` (`copy` · `kakao`), `days` | TransferBox.jsx |
| `transfer_import` | 기록 옮기기 받기 | `mode` (`merge` · `overwrite`), `days` | App.jsx `finishImport` |
| `pwa_install_prompt` | 설치 창에서 고름 | `outcome` (`accepted` · `dismissed`) | lib/pwa.js |
| `pwa_installed` | 앱 설치 완료 ★ | — | lib/pwa.js |
| `install_guide_open` | 메뉴의 '앱으로 설치하기'에서 설치 방법을 펼침 (설치 창이 없을 때) | `os` (`ios` · `android`) | lib/menu.js |
| `view_calendar` | 오늘 → 이벤트 달력 탭으로 바꿈 | — | App.jsx `changeTab` |
| `intro_finish` | 소개 편지 마지막 장에서 시작 | `replay` (`yes` = 메뉴에서 다시 보기) | App.jsx `startFromIntro` |
| `story_cta` | 읽을거리 글 끝 '오늘의 초대장 받기' 누름 | 없음 (어느 글인지는 페이지 경로로) | static-page.js `data-track` |
| `faq_open` | 자주 묻는 질문을 펼침 (메인 · faq.html) | `faq_question` (질문 앞 60자), `page` | lib/analytics.js |

모든 이벤트에 붙는 값: `display_mode` (`app` = 홈 화면 앱으로 열림, `browser` = 브라우저)

★ = GA에서 주요 이벤트로 표시할 것

## 4. GA 관리 화면 설정

| 설정 | 값 | 상태 |
|---|---|---|
| 데이터 보관 | 이벤트 · 사용자 데이터 14개월 (처리방침과 같게) | 완료 (2026-12-04, 2개월 → 14개월) |
| Google 신호 | 끄기 (처리방침과 같게) | 꺼져 있음 확인 (2026-12-04) |
| 내부 트래픽 정의 | 내 IP → `traffic_type = internal` | 완료 (2026-12-04) |
| GA 속성 | `tinyevent` (속성 ID 566484037). 같은 계정의 도파민 메뉴판(566395681)과 헷갈리지 않기 | — |
| 데이터 필터 | Internal Traffic · 제외 · 사용중 | 완료 (2026-12-04) |
| Search Console 링크 | tinyevent.kr(도메인) ↔ 소소 우체국 스트림 | 완료 (2026-12-04) |
| 주요 이벤트 | `stamp_done`, `pwa_installed` 별표 | 완료 (2026-12-04) |
| 맞춤 측정기준 (범위: 이벤트) | 유형=`user_type`, 갈래=`category`, 이벤트 번호=`event_id`, 방법=`method`, 질문=`faq_question`, 실행 방식=`display_mode` | 완료 (2026-12-04, 이날부터 들어온 데이터에만 적용) |
| 저장된 비교 | **'한국 사용자 (봇 제외용)'** = 국가 정확히 일치 South Korea. 보고서 위 '비교 추가' → 저장된 비교에서 고름. 데이터는 지우지 않음(영어판 열면 영어권 비교 따로) | 완료 (2026-12-12) |
| 데이터 스트림 | 소소 우체국 · `G-1VG5MVW0S7` · 향상된 측정 켜짐 · 데이터 수정(이메일 · 쿼리) 켜짐 | 확인 (스트림 URL이 `www.tinyevent.kr`로 적혀 있음 — 집계엔 영향 없음) |

- GA4 데이터 필터는 '내부 · 개발자 트래픽'만 걸 수 있어 **국가로 데이터를 빼는 필터는 못 만든다**(만들 수 있어도 영구 삭제라 영어판 때 문제) → 저장된 비교로 본다
- 내부 트래픽은 IP 기준이라 휴대폰 데이터(LTE · 5G)로 접속하면 걸러지지 않는다
- '이벤트 만들기'(파생 이벤트)는 쓰지 않는다 → 같은 행동이 두 번 잡힐 수 있음
- 태그 설정 화면이 '태그 관리자 컨테이너' 모양으로 바뀌었음 (구글 변경). 속성마다 컨테이너가 따로라 이름 확인 (도파민 메뉴판과 헷갈리지 않기)

## 5. 볼 보고서

| 보고서 | 보는 것 |
|---|---|
| 홈 · 실시간 | 방문자 수, 블로그 글 올린 직후 반응 |
| 보고서 → 획득 → 트래픽 획득 | 어디서 왔는지 (Direct · 검색 · SNS). 블로그 · 카톡 링크는 Direct로 잡힐 때가 많음 |
| 보고서 → 참여도 → 이벤트 | 이벤트별 횟수 |
| 탐색 → 유입경로 탐색 (만들어 둘 것) | `open_invite` → `accept_invite` → `stamp_done`, 세부 항목 '유형' |
| 탐색 → 자유 형식 | '이벤트 번호'별 `swap_invite` 많은 초대장 = 바꿀 후보 |

## 6. 읽을 때 주의

- 해외(미국 등) 방문 일부는 검색 · AI 수집 프로그램일 수 있다
- `form_start`는 향상된 측정이 한 줄 기록 입력을 '양식 시작'으로 잡은 것 (의미 없음)
- `stamp_done`은 찍었다 취소하고 다시 찍으면 두 번 잡힌다 → 정확한 수는 `stamp_done` − `stamp_cancel`로 어림
- 오늘 ↔ 달력 탭 이동은 페이지가 바뀌지 않아 `page_view`가 없다 → `view_calendar`로 본다
- 홈 화면 앱 사용자는 '실행 방식 = app'으로 나눠 본다 (아이폰은 설치 완료 신호가 없어서 설치 수 대신 이것으로 어림)

## 7. 바뀐 기록

- 2026-12-01 GA4 적용, 처리방침 4장에 GA 안내 추가
- 2026-12-04 내부 트래픽 필터 사용 시작, 이 문서 작성
- 2026-12-04 이벤트 4개(`install_guide_open` · `view_calendar` · `intro_finish` · `faq_open`)와 `display_mode` 추가, 주소 정리를 분석 전으로 옮김
- 2026-12-04 데이터 보관 14개월, 맞춤 측정기준 4개 등록, 주요 이벤트 2개 확인
- 2026-12-12 메인 · 초대장 화면 글 줄이기 배포 → **12/12 전후 1~2주 비교**: 초대장 열기 비율(`open_invite`/방문), 첫날 소인 비율(`stamp_done`), `site_share` 수. 줄어들면 처음 온 사람 3단계 · 공유 띠 조건부터 다시 봄


## 유입 경로 표시 (utm)

- 결과 카드 공유 글의 링크: `https://tinyevent.kr/?utm_source=share_card&utm_medium=share` (`ShareCard.jsx`의 `SHARE_URL`) → GA 획득 보고서에서 세션 소스 `share_card`로 확인
- 스티커 자랑 카드 링크: `utm_source=sticker_card&utm_medium=share`
- 사이트 알려 주기 링크: `https://tinyevent.kr/?utm_source=site_share&utm_medium=share&utm_content=stamp|footer` (`lib/siteShare.js`) → 세션 소스 `site_share`, 어디서 눌렀는지는 `utm_content`
- 다른 채널 링크도 `?utm_source=채널이름` 형식으로 쓴다 (예: `insta`, `threads`, `disquiet`). `?source=`는 GA로 보내지 않으니 쓰지 않는다
- 인스타 이미지 속 주소는 눌리지 않아 '직접 방문'으로 잡힌다 → 인스타 효과는 `#소소우체국` 게시물 수로 본다
- 결과 카드 아래쪽을 공유 유도 문구로 바꾸는 C안(소인 개수 · 캡션 복사)은 보류: 공유가 주 20회쯤 되면 다시 검토

## 8. 숫자 기록 (주 1번, 최근이 위)

> 크롬에서 GA를 직접 보고 적는다. 기준: 보고서 → 이벤트 / 트래픽 획득 / 페이지 및 화면, 기간 "지난 7일". 내부 트래픽(운영자 접속)은 필터로 빠져 있음.

### 2026-12-05 ~ 12-11

| 국가 | 사용자 | 참여 세션 | 참여율 | 평균 참여 시간 | 주요 이벤트 |
|---|---|---|---|---|---|
| **한국** | **18** (새 13) | 56 | 66.7% | 3분 17초 | 31 (전부) |
| 미국 10 · 캐나다 2 · 중국 2 · 폴란드 2 · 스웨덴 1 | 17 | 1 | 0~10% | 0~1초 | 0 |

- 전체 35명 중 **실제 사람 = 한국 18명**. 해외 17명은 지난주와 같은 자동 방문 패턴 → '한국 사용자 (봇 제외용)' 비교로 본다
- 한국 18명 중 5명은 재방문(새 13) · 1인당 참여 세션 3.1 → 매일 오는 사람이 생기기 시작
- 유입(전체 기준): 직접 58세션(참여율 55%, 22초) · 자연 검색 33(67%, 1분 1초) · SNS 5(20%) — 검색 유입이 지난주 18 → 33으로 늘어남

### 2026-11-30 ~ 12-06 (공개 첫 주)

> ⚠ **42명 중 실제 사람으로 볼 수 있는 건 한국 15명.** 국가 보고서(사용자 → 인구통계 세부정보)에서 한국 외 27명(미국 12 · 폴란드 4 · 캐나다 · 프랑스 · 네덜란드 · 대만 각 2 · 독일 · 이란 등)은 참여 세션 0~1개, 머문 시간 0~2초, 주요 이벤트 0 → 링크 미리보기 · 보안 검사 · 검색 로봇처럼 페이지만 열고 나가는 자동 방문으로 판단. GA가 알려진 로봇은 빼 주지만 전부는 못 거른다.
> 한국 15명: 참여 세션 40 · 참여율 73% · 평균 2분 29초 · 주요 이벤트 13번 전부. **앞으로 숫자는 '국가 = South Korea' 필터(보고서 위 '필터 추가')로 본다.**

| 한국만 다시 본 흐름 | 숫자 |
|---|---|
| 방문 → 초대장 열기 → 소인 | 15명 → 10명(67%) → 7명(47%) — 열기 · 소인 이벤트는 사람이 눌러야 생기므로 한국 사용자로 추정 |

아래 표는 처음에 자동 방문까지 섞어서 본 숫자(참고용).


| 항목 | 숫자 |
|---|---|
| 사용자 | 42명 (전부 새 사용자) · 세션 81 · 페이지 조회 216 |
| 흐름 | 방문 42명 → 초대장 열기(`open_invite`) 10명(24%) → 도전(`accept_invite`) 8명 → 소인(`stamp_done`) 7명(17%) |
| 주요 이벤트 | 13번 (트래픽 획득 보고서 기준. 이벤트 보고서의 소인 21번 · 앱 설치 4번과 세는 방식이 달라 숫자가 다름) · 앱 설치 3명 |
| 유입 | 직접 56세션(참여율 43%, 평균 15초) · 자연 검색 18세션(참여율 78%, 56초) · SNS 4 · 기타 3 |
| 많이 본 페이지 | 메인 155 · FAQ 13 · 읽을거리 목록 10 · 이용 방법 9 · 만든 이유 6 · 이벤트 모음 6 |
| 기타 | 공유 12번(2명) · 기록 옮기기 내보내기 5 / 가져오기 4 · 다른 초대장 6 · 달력 보기 10 |

**읽은 것**
- ~~가장 큰 이탈은 초대장을 열기 전(42명 중 32명)~~ → 자동 방문을 빼면 15명 중 10명이 열어 이탈은 크지 않음. 열고 나서 소인까지 10명 중 7명
- 자연 검색 방문이 직접 방문보다 훨씬 오래 머묾(56초 vs 15초) → 글 페이지 · 검색 등록이 효과 있음
- 직접 방문 참여율 43%: 자동 방문이 대부분 '직접'으로 잡혀서 낮아 보임
- 글 페이지(읽을거리 · 노트) 조회는 아직 적음 → 애드센스 전 검색 유입이 더 쌓여야 함

**확인할 것**
- `choose_type`이 3명으로 `open_invite`(10명)보다 적음. 유형을 골라야 초대장을 열 수 있으므로 숫자가 맞지 않음 → 분석 켜지는 시점보다 먼저 보내지거나, 다른 경로(소개 편지 · 기록 옮기기)로 유형이 정해지는지 코드 확인 필요
- `intro_finish`는 12/4에 추가해 이번 주 숫자가 작음 → 다음 주부터 비교

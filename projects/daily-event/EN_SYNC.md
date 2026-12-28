# 영어판(Tiny Post Office)에 반영할 목록

> 영어판은 `feature/daily-event-en` 브랜치에 완성돼 있고, **영어판 공개 때(애드센스 신청 뒤) 한꺼번에** 이 브랜치(`feature/daily-event`)를 합쳐서 반영한다. (2026-12-08 결정)
> 영어 브랜치의 마지막 반영: **2026-12-07 GDPR 문단(8023758)**. 그 뒤 한국어 쪽 변경이 아래 표에 쌓인다.

## 규칙 (모든 세션)
- **사용자에게 보이는 변경**(화면 문구 · 새 화면 · 초대장 · 우체국 소식 · 처리방침 · FAQ · 글 페이지)을 이 브랜치에 넣으면, **같은 작업 안에서 아래 '반영할 것' 표에 한 줄 추가**한다. 무엇을 · 어느 파일 · 영어판에서 할 일까지
- 영어 브랜치는 공개 전까지 따로 고치지 않는다 (두 곳을 같이 고치면 합칠 때 충돌)
- 반영을 끝낸 줄은 지우지 말고 '반영함'으로 옮긴다

## 공개 때 순서
1. `feature/daily-event-en`에서 `git merge feature/daily-event` → 충돌 정리 (문구는 영어 브랜치의 `t()` 구조를 살림)
2. 아래 표를 위에서부터 반영 → `node scripts/check-i18n.mjs`가 "빠진 문구 없음"이 될 때까지 `src/i18n/en.js` 채우기
3. 영어 브랜치 SESSION_NOTES.md의 '공개 순서'(업데이트 날짜 · `gen-en.py` DATE · 사이트맵 재제출 · 실기기 확인)대로 진행
4. 375px · 1440px에서 영어 페이지 전부 확인 (남은 한국어 · 넘침 · 콘솔 에러)

## 반영할 것

| 날짜 | 변경 | 한국어 쪽 파일 | 영어판에서 할 일 |
|---|---|---|---|
| 12/7 | 사이트 공유 버튼 (소인 뒤 'P.S.' 쪽지 · 모든 페이지 푸터 위 띠) | `SiteShare.jsx`, `lib/siteShare.js`, `vite.config.js`(footer), `Footer.jsx` | 제목 · 설명 · 버튼 · 상태 문구 `t()`, 공유 문장(받는 사람에게 가는 글) 영어로 다시 쓰기, 공유 주소 `/en/?utm_source=site_share…`, 글 페이지 띠는 `shareBandHtml(lang)`로 언어별 |
| 12/7 | 반짝 우표 초대장 + 미래의 나에게 편지 | `events.json` `special`, `pick.js`, `TodayPanel.jsx`, `InviteCard.jsx`, `Envelope.jsx`, `CalendarPanel.jsx`, `LastMemo.jsx`, `LetterArrived.jsx`, `meta.js`(`특별` · `any`) | `events.en.json`에 `special` 4개 영어로 다시 쓰기(id x01~x04 같게), 배너 · 배지 · 라벨('반짝 우편' · '반짝 우표 초대장' · '반짝 소인' · 편지 카드) `t()`, `meta.js` 분류 '특별' · 시간 '언제든' 번역, 편지 메모 placeholder |
| 12/7 | 주간 우체국 편지 | `lib/weekly.js`, `WeeklyLetter.jsx` | 문구 3종 · 요일 이름 · 날짜 범위 형식 `t()`, **주 시작 요일 결정**(영어권은 일요일 시작이 흔함 — 그대로 월요일로 둘지) |
| 12/7 | 우체국 소식 12/7 (공유 버튼 · 특별한 이벤트 · 주간 편지) | `src/data/updates.js` | `updates.en.js`에 같은 항목 영어로 (특별한 이벤트는 내용 숨긴 표현 그대로: "Something special has been added. When it arrives is a secret.") |
| 12/8 | 처리방침 변경 예정 공지(12/15 사서함) | `privacy.html` 맨 위 상자 | 영어 처리방침(`scripts/gen-en.py`)에 같은 공지 — **영어판 공개가 12/15 뒤면 공지 대신 시행된 본문(사서함 장)으로 바로** + GDPR 6장의 처리 근거 · 보관 항목과 맞추기 |
| 12/8 | 우체국 소식 12/8 (스티커 수첩 · 사서함 예고) | `src/data/updates.js` | `updates.en.js` |
| 12/8 | 사서함 (기록 백업 · 동기화) 전체 | `lib/box.js`, `lib/useBox.js`, `BoxCard.jsx`, `BoxSwitch.jsx`, `App.jsx`(첫 안내 · 지움 안내 · QR 확인), `TodayPanel.jsx`(열쇠 저장 권유), `WeeklyLetter.jsx`(열쇠 한 줄), `src/data/boxWords.js` | 모든 문구 `t()`(상태 · 열쇠 보기 · 열기 · 확인 카드 · 되돌리기 · 지우기 · 오류), QR 링크는 `/en/#box=`, **열쇠 단어 결정**: 영어 화면에서는 BIP-39 영어 단어 목록을 쓰고 같은 11바이트 열쇠를 영어 단어 8개로 보여 주기(한국어 ↔ 영어 화면 어느 쪽에서도 같은 열쇠로 열리게 — 입력은 두 목록 다 받기), FAQ에 사서함 항목 |
| 12/8 | 스티커 수첩 · 자랑 카드 · 공유 링크(공유 링크는 12/15 이후) | `src/data/stickers.js`, `lib/stickers.js`, `lib/stickerCard.js`, `StickerBook.jsx` · `StickerDialog.jsx` · `StickerGot.jsx`, `public/stickers/`, 처리방침 공지 한 줄 | 스티커 그림에 한글 → 영어판은 글자 없는 버전이나 영어 버전 그림 필요, 수첩 문구 · 힌트 `t()`, 공유 페이지 `/en/s/`, 영어 처리방침에 공유 링크 항목 |
| 12/8 | 처리방침 · FAQ · 소개의 '기기에만 저장' 문구 (12/15 시행 때 한국어 쪽이 바뀜) | `privacy.html`, `src/data/faq.js`, `about.html` | 영어 쪽 같은 문장 모두 (`gen-en.py`의 privacy · about, `faq.en.js`) |
| 12/12 | 메인 · 초대장 글 줄이기 (방문 상태별 소개, 3단계, 질문 2개, 타일 4칸, 초대장 · 소인 화면 정리, P.S. 새 제목) | `lib/visit.js`, `vite.config.js`(site-info), `faq.js`(main 2개), `lib/footer.js`, `Footer.jsx`, `InviteCard.jsx`, `TodayPanel.jsx`, `ShareCard.jsx`, `SiteShare.jsx`, `lib/siteShare.js`(`SHARE_GIFT_TITLE`) | 영어 메인 site-info도 같은 구조(3단계 문구 · 'Learn more' · 스티커 그림은 글자 없는/영어판), `faq.en.js` main 2개, 푸터 4칸 + Privacy 글자 링크, 버튼 'Get another · 1 left', 카드 'Keep today as a card', P.S. 제목 영어로 다시 쓰기, `sr-only` 갈래 `t()` |
| 12/13 | 공식 SNS 링크(푸터 · 만든 이유 · `Organization` `sameAs`) | `config.js` `SITE.sns`, `lib/footer.js`, `lib/menu.js`(아이콘), `about.html`, `vite.config.js` | 라벨 'Instagram' · 'YouTube' · 목록 이름 `t()`, 영어 about에 같은 한 줄, 영어 계정을 따로 만들면 `sns`를 언어별로 |
| 12/15 | 사서함 공개 · 처리방침 시행 (사서함 3장 · 2장 표 3줄 · 6장 지우기, 공지 상자 삭제), 저장 안내 문구(FAQ storage · transfer · ios-lost · pc, 인트로, PC 안내, 소개 · 읽을거리 3편 · 개발자 노트 덧붙임), 소식 12/15 | `config.js` `BOX`, `privacy.html`, `faq.js`, `Intro.jsx`, `HandoffCard.jsx`, `about.html`, `story-record/small/stamp.html`, `note-local-save.html`, `vite.config.js`, `updates.js` | 영어 처리방침은 GDPR 문단(6장)과 장 번호 맞추기 + 사서함 장, 영어 단어 목록 열쇠 |
| 12/15 | [기록 모두 지우기]가 고른 하루 · 스티커까지 지움 → 고르기 화면 '다시 시작해요' + 지웠다는 안내(이 기기 / 다른 기기) | `useBox.js`(`resetLocal`, 'self' 표시), `App.jsx`, `TypePicker.jsx`(`restart`), `BoxCard.jsx` 확인 문구, `privacy.html` 6장 | 안내 · 'Start again' 문구 `t()` |
| 12/28 | 읽을거리 합치기(11편 → 8편, `story-day.html` 새로 · `story-stamp.html`에 오래 쓰는 법) + 날짜 · 글쓴이 줄 + 옛 주소 넘김 쪽지 | `story-day.html`, `story-stamp.html`, `stories.html`, `public/story-{student,worker,free,small}.html`, `vite.config.js`, `sitemap.xml`, `llms.txt` | 영어 읽을거리도 같은 구성으로, 날짜 줄 'Written · Updated · by' |

## 반영함
(아직 없음)

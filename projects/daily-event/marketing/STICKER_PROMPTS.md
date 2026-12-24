# 소소 우체국 스티커 — 이미지 생성 프롬프트 (ChatGPT 이미지용)

> 2026-12-08 작성. 소소 우체국 스티커 그림을 ChatGPT(이미지 생성)에 맡길 때 쓰는 프롬프트 모음.
> 쓰는 순서: **① 공통 스타일을 먼저 한 번 보내기 → ② 스티커를 하나씩 요청 → ③ 마음에 드는 걸 모아 시트로 만들기**

---

## 0. 먼저 알아 둘 것

- **한 대화에서 이어서 만들기**: 첫 메시지에 공통 스타일(1장)을 보내고, 같은 대화에서 스티커를 하나씩 요청해야 그림체가 맞아요.
- **영어 프롬프트 + 한글 문구**: 그림 설명은 영어가 더 정확하게 나와요. 스티커에 들어갈 글자만 한글로 따옴표 안에 넣었어요.
- **한글 글자는 꼭 확인**: 이미지 AI는 한글을 틀리게 쓰는 경우가 있어요. 받침이 빠지거나 글자가 뭉개지면 아래 둘 중 하나로 해요.
  1. "글자 없이 다시 그려 줘"(`Same image, but with no text at all`)라고 한 뒤, 캔바 · 피그마에서 글자를 직접 얹기
     (사이트 글꼴: 제목 **Gowun Batang**, 본문 **Pretendard**, 손글씨 **Nanum Pen Script**)
  2. 글자를 더 짧게 줄여서 다시 요청
- **다른 캐릭터 · 브랜드 금지**: "○○ 같은 캐릭터" 식으로 요청하지 않기. 실제 우체국(우정사업본부) 로고 · 제비 마크 · 빨간 우체통 디자인을 그대로 따라 하지 않기.
- **크기**: 정사각형(1024×1024)으로 요청하고, 인쇄할 땐 업스케일(2~4배)해서 쓰기.

---

## 1. 공통 스타일 (대화 맨 처음에 한 번 보내기)

```
I'm making a sticker set for a small Korean web service called "소소 우체국" (Tiny Post Office).
Every day it delivers one tiny "invitation" — a small happy thing to try, like taking a different
route home. Users stamp a postmark when they finish it. The mood is warm, gentle, and letter-like:
small everyday happiness, no pressure, no streaks.

Please use this exact style for every sticker I ask for in this conversation:

- Format: a single die-cut sticker, centered, with a thick clean white border (about 3% of the
  image width) following the outline, on a TRANSPARENT background. Square 1024x1024.
- Drawing style: flat, cozy hand-drawn illustration with soft rounded shapes, slightly uneven
  ink lines (dark plum-brown outline, #3a2a2e), and a subtle paper/risograph grain texture.
  Not 3D, not glossy, no gradients, no photorealism.
- Palette (pastel post office): peach #f6e7e1, warm paper white #fffbf5, rose #7f3443,
  sage #285450, dusty navy #3d4f7d, plum #6b3f72, postmark red #98211a,
  soft gold #b8860b (only for "special" items), envelope pink line #d9b3b6.
  Mostly light pastel tones with one or two accent colors per sticker.
- Motifs: envelopes, wax seals, postage stamps with perforated edges, round postmarks,
  postcards, a small mailbox, tiny sparkles.
- Text: only the exact Korean text I give in quotes, spelled exactly, in a friendly rounded
  Korean font. If no text is given, draw no text at all. No English words, no logos, no
  watermarks.
- Mood: cute but calm and grown-up (for women in their 20s–30s), not childish.

Reply "준비됐어요" and wait for my first sticker request.
```

---

## 2. 스티커별 프롬프트 (하나씩 보내기)

### 2-1. 대표 스티커 — 봉투 로고
```
Sticker 1: A plump cream envelope with a small round rose wax seal,
a tiny postage stamp in the top-right corner, and three small sparkles around it.
Below the envelope, the Korean text "소소 우체국" in rose (#7f3443).
```

### 2-2. 완료 소인 — "오늘도 쾅"
```
Sticker 2: A round vintage postmark stamp in postmark red (#98211a), slightly tilted, with a
double circle border and wavy cancellation lines on the right side, like it was just stamped
on paper (slightly uneven ink). Inside the circle, the Korean text "오늘도 쾅".
```

### 2-3. 오늘의 초대장
```
Sticker 3: A small folded invitation card half sliding out of an open peach envelope.
The card has a scalloped (perforated) edge like a postage stamp. On the card, the Korean
text "오늘의 초대장". A tiny sparkle near the card's corner.
```

### 2-4. 반짝 우표 (특별 · 금색)
```
Sticker 4: A special postage stamp with perforated edges, warm gold paper (#fff6dc) and a gold
border (#b8860b). In the middle, a simple four-pointed star. Small sparkles and two or three
tiny stamps flying around it as if celebrating. Korean text "반짝" at the bottom of the stamp.
```

### 2-5. 하루 한 통 — 작은 우체통
```
Sticker 5: A small, round-topped pastel rose mailbox (#7f3443 with lighter rose highlights),
original design (not a real national post box), with one letter poking out of the slot.
A tiny paper tag hanging from it with the Korean text "하루 한 통".
```

### 2-6. 유형 우표 3종 (각각 따로 요청)
```
Sticker 6a: A postage stamp with perforated edges in sage green (#285450) tones.
Inside: a pencil and an open notebook, simple and cute. Korean text "학생" at the bottom.
```
```
Sticker 6b: A postage stamp with perforated edges in dusty navy (#3d4f7d) tones.
Inside: a takeaway coffee cup with a little steam swirl and an ID badge lanyard.
Korean text "직장인" at the bottom.
```
```
Sticker 6c: A postage stamp with perforated edges in plum (#6b3f72) tones.
Inside: a small cloud and a winding walking path with a tiny flower.
Korean text "자유인" at the bottom.
```

### 2-7. 미래의 나에게 편지
```
Sticker 7: A letter paper with soft horizontal lines, folded once, with a small sage wax seal.
Handwritten-style Korean text on the paper: "To. 30일 뒤의 나". A tiny hourglass doodle in the corner.
```

### 2-8. 일주일 우표 전지
```
Sticker 8: A small sheet of seven tiny postage stamps in one row (perforated edges between them),
each stamp with a small round red postmark on it, the last one slightly golden.
Korean text above the sheet: "일주일 가득".
```

### 2-9. 소소한 행복 배달 중 (엽서)
```
Sticker 9: A postcard flying diagonally with two small motion lines behind it and a tiny
four-leaf clover in the corner. On the postcard, the Korean text "소소한 행복 배달 중".
```

### 2-10. 사서함 열쇠
```
Sticker 10: A small vintage brass-colored key (soft gold, not shiny) with a round head shaped
like a mini envelope, tied with a rose ribbon. Korean text on a tiny tag: "열쇠는 소중히".
```

### 2-11. 문구만 — 말풍선형
```
Sticker 11: A rounded speech-bubble-shaped sticker in warm paper white with a rose outline,
with a small postage stamp in one corner. Korean text inside, in two lines:
"오늘은 어제와" / "딱 하나만 다르게".
```

---

## 3. 시트로 모으기 (마음에 드는 것만 골라서)

```
Now combine stickers [번호들, 예: 1, 2, 4, 5, 6a, 6b, 6c, 9] into one sticker sheet.
Keep each sticker exactly as it was (same drawing, same Korean text), each with its own white
die-cut border, arranged neatly with even spacing on a single peach (#f6e7e1) background.
Portrait 1024x1536. No extra text, no logos.
```

- 굿즈(인쇄 스티커)로 만들 땐 시트보다 **스티커 하나씩 투명 배경 파일**로 받아 두는 게 좋아요 (칼선 작업이 쉬움).
- 인스타 · 블로그 홍보용은 시트 이미지를 그대로 써도 돼요.

---

## 4. 자주 생기는 문제 → 고치는 말

| 문제 | 다시 보낼 말 |
|---|---|
| 배경이 투명하지 않음 | `Same sticker, but on a fully transparent background, keep the white die-cut border.` |
| 한글이 틀림 · 뭉개짐 | `Same image, but with no text at all.` → 글자는 캔바 · 피그마에서 얹기 |
| 너무 유치함 | `Make it calmer and more grown-up: thinner lines, fewer details, less saturated colors.` |
| 그림체가 앞과 다름 | `Match the exact style of Sticker 1 in this conversation (line weight, grain, palette).` |
| 색이 너무 진함 | `Use softer pastel versions of the palette; keep postmark red only for the postmark.` |
| 3D · 반짝이 광택 | `Flat 2D illustration only, no shading, no gloss, no 3D.` |

---

## 5. 쓰기 전 확인

- [ ] 한글 문구가 정확한지 (받침 · 띄어쓰기)
- [ ] 다른 브랜드 · 캐릭터 · 실제 우체국 마크와 닮지 않았는지
- [ ] 투명 배경 + 흰 테두리
- [ ] 금색은 '반짝' 관련 스티커에만
- [ ] 홍보 글에 쓸 땐 MARKETING.md 원칙대로 "제가 만든 서비스"임을 밝히기

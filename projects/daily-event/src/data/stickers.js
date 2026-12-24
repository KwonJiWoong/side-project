/* 스티커 수첩: 스티커 목록과 문구 (그림은 public/stickers/<id>.webp · <id>-sm.webp)
   - name: 대체 텍스트 · 카드 제목 (그림 안 글자와 같게)
   - hint: 못 받은 칸에 보이는 힌트 (14px, 짧게)
   - message: 받는 순간 카드의 한마디
   - day: 한 장 자랑 카드 · 상세의 날짜 뒤 문구 ("2026. 12. 8 · 첫 소인을 찍은 날")
   - secret: 받기 전엔 힌트 대신 '어느 날, 문득' (공유 카드에서도 숨김) */
export const STICKERS = [
  { id: 'welcome', name: '소소 우체국', hint: '첫 인사를 나누면', message: '어서 와요. 첫 장은 우체국이 드리는 인사.', day: '소소 우체국에 처음 온 날' },
  { id: 'first-open', name: '오늘의 초대장', hint: '첫 봉투를 여는 날', message: '첫 봉투를 열었네요. 설레는 시작의 기록.', day: '첫 봉투를 연 날' },
  { id: 'first-stamp', name: '오늘도 쾅', hint: '첫 소인을 찍는 날', message: '오늘의 첫 소인, 쾅. 작은 하루가 완성됐어요.', day: '첫 소인을 찍은 날' },
  { id: 'type-student', name: '학생', hint: '학생의 하루에 소인을 남기면', message: '학생의 하루에 남긴 첫 자국.', day: '학생의 하루에 소인을 남긴 날', type: 'student' },
  { id: 'type-worker', name: '직장인', hint: '직장인의 하루에 소인을 남기면', message: '직장인의 하루에 남긴 첫 자국.', day: '직장인의 하루에 소인을 남긴 날', type: 'worker' },
  { id: 'type-free', name: '자유인', hint: '자유인의 하루에 소인을 남기면', message: '자유인의 하루에 남긴 첫 자국.', day: '자유인의 하루에 소인을 남긴 날', type: 'free' },
  { id: 'five', name: '하루 한 통', hint: '소인 다섯 개가 모이는 날', message: '띄엄띄엄 모은 다섯 날, 하나하나 반가운 날들.', day: '소인 다섯 개가 모인 날' },
  { id: 'memo10', name: '오늘은 어제와 딱 하나만 다르게', hint: '한 줄 기록이 열 번 쌓이면', message: '어제와 다른 오늘이 열 번. 열 줄이 쌓였어요.', day: '한 줄 기록이 열 번 쌓인 날' },
  { id: 'week', name: '일주일 가득', hint: '일곱 칸이 다 차는 주', message: '일곱 칸이 가득. 이번 주는 소소한 행복으로 꽉 찼네요.', day: '일곱 칸을 다 채운 날' },
  { id: 'sparkle', name: '반짝', hint: '어느 날, 문득', message: '반짝, 특별한 날에만 오는 한 장.', day: '반짝 우표를 받은 날', secret: true },
  { id: 'letter', name: 'To. 30일 뒤의 나', hint: '어느 날, 문득', message: '미래의 나에게 부친 편지. 30일 뒤에 만나요.', day: '미래의 나에게 편지를 부친 날', secret: true },
  { id: 'share', name: '소소한 행복 배달 중', hint: '행복을 누군가에게 건네면', message: '누군가에게 행복을 건넨 마음도 한 장으로.', day: '소소한 행복을 건넨 날' },
  { id: 'key', name: '열쇠는 소중히', hint: '사서함 열쇠를 잘 챙겨 두면', soonHint: '곧 열리는 칸', message: '열쇠를 잘 챙겨 뒀네요. 기록이 한결 든든해졌어요.', day: '사서함 열쇠를 챙긴 날', box: true }
];

export const stickerById = (id) => STICKERS.find((s) => s.id === id);
export const stickerSrc = (id, small) => `/stickers/${id}${small ? '-sm' : ''}.webp`;

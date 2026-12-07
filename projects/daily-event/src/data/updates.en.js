/* 우체국 소식 (영어) — 새 소식이 위로. 한국어 updates.js와 같은 기준(큰 변화만)
   ⚠ 영어판 공개하는 날 맨 위 날짜를 그날로 고친다 */
export const UPDATES = [
  {
    date: '2026-12-07',
    items: [
      { text: 'Tiny Post Office is now in English. All 75 invitations were rewritten for everyday life outside Korea, not just translated.', href: './', link: 'Open today’s invitation' }
    ]
  },
  {
    date: '2026-12-06',
    items: [
      { text: 'Three new stories: how to use postmarks and the calendar, invitations for winter, and how to keep small changes going.', href: './stories.html', link: 'Stories' }
    ]
  },
  {
    date: '2026-12-04',
    items: [
      { text: 'You can look back at past postmarks on the calendar. Postmarked days turn into tiny stamps, and you can flip between them.', href: './?tab=calendar', link: 'See the calendar' },
      { text: 'Post office news is here: what changed, plus notes from the maker.' }
    ]
  },
  {
    date: '2026-12-03',
    items: [
      { text: 'Every page now has a full menu: tabs at the top on computers, a [Menu] button on phones.' },
      { text: 'You can install it as an app right from the menu. On iPhone, it shows the steps to follow in Safari.' }
    ]
  },
  {
    date: '2026-12-01',
    items: [
      { text: 'Save or share your postmarked invitation as a single image.' },
      { text: 'Move your records to another browser, choosing to merge or replace.', href: './note-local-save.html', link: 'Maker’s note' },
      { text: 'We started using visitor statistics (Google Analytics) to improve the service. Your notes are never sent.', href: './privacy.html', link: 'Privacy policy' }
    ]
  }
];

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* 2026-12-04 → Dec 4 */
export function updateDateEn(key) {
  const [, m, d] = key.split('-').map(Number);
  return `${MONTH[m - 1]} ${d}`;
}

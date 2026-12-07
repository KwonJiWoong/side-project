/* 자주 묻는 질문 (영어) — 한국어 faq.js와 같은 id · group · main을 맞춘다 */
export const FAQ_GROUPS = [
  { id: 'start', label: 'Getting started' },
  { id: 'invite', label: 'Invitations and postmarks' },
  { id: 'record', label: 'Records and saving' },
  { id: 'install', label: 'Installing and cost' }
];

export const FAQ = [
  /* Getting started */
  {
    id: 'what',
    group: 'start',
    q: 'What is Tiny Post Office?',
    a: 'A web app that sends you one small thing to do a little differently each day, in the form of an invitation. Choose whether your days look like a student’s, an office worker’s, or a free spirit’s, and one fitting invitation arrives each day.',
    more: [
      'Same commute, same lunch, same screens, and the days start to blur together. Tiny Post Office slips one small difference into that day. Not a big challenge, just a little twist on the way you already go.',
      'On days you do it, press a postmark and leave a line. A month later, when you open the calendar, small memories like “that bakery” are waiting for you.'
    ]
  },
  {
    id: 'events',
    group: 'start',
    q: 'What kind of invitations are there?',
    a: 'There are 75 in five kinds: New route, New taste, Notice, Say hello, and Jot it down. They cost next to nothing and add only five to ten minutes to your usual day.',
    more: [
      'New route means taking a different exit or one extra street. New taste is picking one thing you’ve never ordered. Notice is taking a second look at signs, the sky, or flowers you walk past. Say hello is a greeting first or a short thank-you. Jot it down is keeping what you saw today as a photo or a sentence.',
      'You can preview every invitation on the All invitations page.'
    ]
  },
  {
    id: 'types',
    group: 'start',
    q: 'What’s the difference between student, office worker, and free spirit?',
    a: 'The time of day the invitations fit into. Students get the walk to school and break time, office workers get the commute and lunch, and free spirits get neighborhood walks and evenings.',
    more: [
      'Even a “New route” invitation shows up differently: for a student it might be “Use a different school entrance,” for an office worker “Leave the station by a different exit,” whatever slips naturally into that day.'
    ]
  },
  {
    id: 'free',
    group: 'start',
    q: 'Who is a “free spirit”?',
    a: 'Someone not in school or at a job right now, taking a breather. You’ll get invitations for morning walks, daytime, and evenings.',
    more: [
      'Between jobs, on vacation, or just taking time off, the days still go by. Without a fixed commute, the invitations fit around neighborhood walks and free afternoons.'
    ]
  },
  {
    id: 'change-type',
    group: 'start',
    q: 'Can I change my choice later?',
    a: 'Yes. Tap the button at the top of the screen to choose again anytime.',
    more: [
      'Days you’ve already postmarked stay as they are. If you haven’t done today’s invitation yet, a new one arrives to match your new choice.'
    ]
  },

  /* Invitations and postmarks */
  {
    id: 'swap',
    group: 'invite',
    main: true,
    q: 'Can I swap an invitation I don’t like?',
    a: 'Yes, once a day with [Get a different one]. Invitations you received in the last 7 days won’t come up again.',
    more: [
      'Sometimes it’s raining, or you don’t have it in you to talk to anyone, or there’s nowhere nearby that sells that thing. No need to feel bad. Just swap it once.'
    ]
  },
  {
    id: 'new-day',
    group: 'invite',
    q: 'When does a new invitation arrive?',
    a: 'A new one arrives after midnight. If you open it again the same day, you’ll see the same invitation.',
    more: [
      'Read it in the morning, and you can enjoy it on your way to work or school without staring at your phone.'
    ]
  },
  {
    id: 'missed',
    group: 'invite',
    q: 'What happens on days I don’t postmark?',
    a: 'That’s okay. The invitation stays on your calendar, and a new one arrives the next day. You can’t go back and postmark past days.',
    more: [
      'Doing it now and then, when it comes to mind, lasts longer than trying to do it every day. A month with only a few postmarks is a record of its own.'
    ]
  },
  {
    id: 'safety',
    group: 'invite',
    q: 'Is there anything to be careful about?',
    a: 'We’ve gathered it under “Safely, and without pushing yourself” at the bottom of the How it works page. The main point: only do it when you and your surroundings feel comfortable.',
    more: [
      'An invitation isn’t homework to show anyone. If the situation isn’t right, swap it once or simply skip it.'
    ]
  },

  /* Records and saving */
  {
    id: 'storage',
    group: 'record',
    main: true,
    q: 'Where are my records saved?',
    a: 'Only in this device’s browser. Nothing is sent to us, so your phone and computer keep separate records. Clearing browser data also clears your records.',
    more: [
      'There’s no sign-up. Instead, your postmarks and notes live only in the browser you’re using. No one else can see them, including us. It works best on the one phone you use every day.'
    ]
  },
  {
    id: 'memo',
    group: 'record',
    q: 'How long can a one-line note be?',
    a: 'Up to 60 characters in English, saved as you type. There’s no save button to press.',
    more: [
      'Something that pops into your head is plenty, like “There was a bakery by exit 3.” Tap a date on the calendar to see the note again with that day’s invitation.'
    ]
  },
  {
    id: 'transfer',
    group: 'record',
    q: 'Can I move my records to another browser?',
    a: 'Yes. Under the Postmark calendar, use “Move my records” to copy a link, open it in the other browser, and choose Merge or Replace.',
    more: [
      'If you opened the site inside another app’s browser, use [Move records to Safari or Chrome]. The link contains your notes, so don’t send it to anyone else. Nothing in the link is sent to us.'
    ]
  },
  {
    id: 'ios-lost',
    group: 'record',
    main: true,
    q: 'My records disappeared on my iPhone.',
    a: 'Safari on iPhone and iPad may clear a site’s saved data if you don’t open it for 7 days. If you add it to your Home Screen, this rule doesn’t apply and your postmarks stay safe.',
    more: [
      'Tap the Share button at the bottom and choose “Add to Home Screen” to get an app-like icon. Records that are already cleared can’t be recovered, so we recommend adding it when you first start.'
    ]
  },

  /* Installing and cost */
  {
    id: 'signup',
    group: 'install',
    main: true,
    q: 'Do I need to install an app or sign up?',
    a: 'No. It works right in your phone’s browser, with no sign-up or login.',
    more: [
      'If you like, you can add it to your home screen and use it like an app. There’s still nothing to download from an app store.'
    ]
  },
  {
    id: 'home',
    group: 'install',
    q: 'How do I add it to my home screen?',
    a: 'Tap [Menu] at the top right and choose “Install as an app.” On Android an install prompt appears; on iPhone you’ll see the steps to follow in Safari.',
    more: [
      'Once installed, it opens like an app without the address bar, and on iPhone it also keeps your records from being cleared when you haven’t opened it for a while.'
    ]
  },
  {
    id: 'pc',
    group: 'install',
    q: 'Can I use it on a computer?',
    a: 'Yes, with a layout made for big screens. But since most invitations happen outside, we recommend getting them on the phone you carry every day.',
    more: [
      'Postmarks saved on your computer can be moved to your phone with the “Move my records” link.'
    ]
  },
  {
    id: 'price',
    group: 'install',
    q: 'Does it cost anything?',
    a: 'It’s free. An ad may appear in one spot at the bottom of the screen.',
    more: [
      'The invitations themselves are chosen to cost next to nothing. Even New taste invitations are about switching what you order, not spending more.'
    ]
  }
];

/* 메인에 보이는 질문 */
export const FAQ_MAIN = FAQ.filter((item) => item.main);

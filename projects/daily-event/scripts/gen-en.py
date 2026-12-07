# 영어 글 페이지 생성: en/ 아래 guide · about · privacy · events · faq · news · stories + 읽을거리 11편 + 개발자 노트 2편
# 실행: python3 scripts/gen-en.py  (html을 직접 고치지 말고 여기를 고친 뒤 다시 실행)
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from en_stories import STORIES, p, ul, ol, quote

tpl = open(f'{ROOT}/about.html').read()
HEAD = tpl[:tpl.index('  <main id="main"')]
FOOT = tpl[tpl.index('  <!-- 푸터 -->'):]
DATE = '2026-12-07'
MAIL = 'kjwworks92@naver.com'

def head(slug, title, desc, nav_id, ld=None, og='article', pen=False):
    assert len(desc) <= 160, (slug, len(desc))
    h = HEAD
    rep = [
        ('<html lang="ko" data-theme="pastel">', '<html lang="en" data-theme="pastel">'),
        ('똑같은 하루에 작은 틈을 내고 싶었어요. 돈이 거의 들지 않고, 재촉하지 않는 작은 편지 이야기.', desc),
        ('똑같은 하루에 작은 틈을 내는 이야기 - 만든 이유 | 소소 우체국', title),
        ('__SITE_URL__about.html', f'__SITE_URL__en/{slug}'),
        ('<meta property="og:type" content="article">', f'<meta property="og:type" content="{og}">'),
        ('<meta property="og:site_name" content="소소 우체국">', '<meta property="og:site_name" content="Tiny Post Office">'),
        ('<meta property="og:locale" content="ko_KR">', '<meta property="og:locale" content="en_US">'),
        ('<a class="skip-link" href="#main">본문 바로가기</a>', '<a class="skip-link" href="#main">Skip to content</a>'),
        ('        소소 우체국\n      </a>', '        Tiny Post Office\n      </a>'),
        ('<!-- SITE_NAV:about -->', f'<!-- SITE_NAV:{nav_id} -->'),
    ]
    for a, b in rep:
        assert a in h, a
        h = h.replace(a, b)
    if pen:
        h = h.replace('family=Gowun+Batang:wght@700&display=swap', 'family=Gowun+Batang:wght@700&family=Nanum+Pen+Script&display=swap')
    if ld:
        h = h.replace('  <script type="module" src="/src/static-page.js"></script>', '  <script type="module" src="/src/static-page.js"></script>\n  <script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False, indent=2) + '\n  </script>')
    return h

def foot(fid):
    return FOOT.replace('<!-- SITE_FOOTER:about -->', f'<!-- SITE_FOOTER:{fid} -->')

def sec(i, h, *body):
    return f'      <section class="doc__section" aria-labelledby="{i}">\n        <h2 class="doc__heading" id="{i}">{h}</h2>\n' + '\n'.join(body) + '\n      </section>'

BACK = '      <a class="btn btn--primary btn--block doc__back" href="./">Get today’s invitation</a>'

def article(h1, lead, inner, cls='doc'):
    return f'''  <main id="main" class="main" tabindex="-1">
    <article class="container {cls}" aria-labelledby="docTitle">
      <h1 class="doc__title" id="docTitle">{h1}</h1>
      <p class="doc__lead">{lead}</p>
{inner}
{BACK}
    </article>
  </main>

'''

def article_ld(slug, h1, desc, date=DATE):
    return {'@context': 'https://schema.org', '@type': 'Article', 'headline': h1, 'description': desc, 'inLanguage': 'en',
            'datePublished': date, 'dateModified': date, 'mainEntityOfPage': '__SITE_URL__en/' + slug, 'image': '__SITE_URL__images/og-image.png',
            'author': {'@type': 'Organization', 'name': 'Tiny Post Office'}, 'publisher': {'@type': 'Organization', 'name': 'Tiny Post Office', 'url': '__SITE_URL__en/'}}

def write(slug, html):
    os.makedirs(f'{ROOT}/en', exist_ok=True)
    open(f'{ROOT}/en/{slug}', 'w').write(html)

# ---------- 이용 방법 ----------
def step(t, d): return f'          <li class="doc__step">\n            <h3 class="doc__step-title">{t}</h3>\n            <p class="doc__text">{d}</p>\n          </li>'
guide = '\n'.join([
    '      <section class="doc__section" aria-labelledby="g1">\n        <h2 class="doc__heading" id="g1">Until your invitation arrives</h2>\n        <ol class="doc__steps">',
    step('Tell us about your day', 'Choose the day that looks most like yours right now: student, office worker, or free spirit. Students get invitations for the walk to school, break time, and the way home; office workers for the commute in, lunch break, and the commute home; free spirits for morning walks, daytime, and evenings. If your days change shape, choose again anytime.'),
    step('Gently open the envelope', 'Tap the envelope and today’s invitation slides out. Just one a day, and a new letter arrives after midnight.'),
    step('Up for it? Or swap once', 'If it speaks to you, tap [I’ll do it]. If today feels like a stretch, you can swap once a day with [Get a different one]. Invitations from the last 7 days won’t come back, so every day feels new.'),
    step('Done it? Press a postmark', 'When you’ve done it, tap [Press the postmark] to stamp your invitation. Leave a one-line note about how it felt, and it’ll be even nicer to reread later.'),
    step('Look back on the calendar', 'The [Postmark calendar] tab collects a month of invitations and postmarks. Tap a date to bring back that day’s invitation and note.'),
    '        </ol>\n      </section>',
    sec('g2', 'Keep it on your home screen, close like a mailbox',
        ul(['<strong>iPhone Safari</strong>: Share button at the bottom → “Add to Home Screen”',
            '<strong>Android Chrome</strong>: [Menu] at the top right → “Install as an app”, or Chrome’s three-dot menu → “Install app”']),
        p('Once installed, you can open today’s invitation even if your connection drops for a moment.'),
        p('If you opened it on a computer, tap [Copy link] and bring it over to your phone. Records are saved separately on each device, so it works best on the phone that’s always with you.')),
    sec('g3', 'Safely, and without pushing yourself',
        ul(['Choose only bright streets where people are around for new routes. Avoid empty streets late at night and construction areas.',
            'Put your phone away while walking. It’s best to read the invitation before you set out.',
            'Only do Say hello invitations when the other person seems at ease. If it doesn’t land, that’s okay. Being brave enough to try is plenty for today.',
            'Before trying a new food, check for anything you’re allergic to.',
            'On days you’re worn out or the weather is bad, take a break. Days without a postmark stay on the calendar just the same.'])),
])
write('guide.html', head('guide.html', 'How it works - Tiny Post Office', 'No sign-up, no download. Choose your day, open one small invitation each morning, and press a postmark when you’ve done it.', 'guide', og='website')
      + article('How it works', 'No sign-up, no download. Just tell us a little about your day, and every morning a small letter will be waiting for you.', guide) + foot('guide'))

# ---------- 만든 이유 ----------
about = '\n\n'.join([
    sec('a0', 'Days that blur together',
        p('The older I got, the more my days looked alike. Get up, take the same route out, do similar work, take the same route back. I felt busy, but if I tried to remember what I did last Tuesday, nothing came to mind.'),
        p('As a kid, I used to get excited over little things: a street I’d never walked down, a note from a friend, a new snack at the corner store. One day I realized those small joys had disappeared one by one as I grew up. Maybe they didn’t disappear. Maybe I just stopped noticing them in the repetition.'),
        p('So instead of a big resolution, I wanted to make days that stick in memory, even a little. I thought it would be enough if, looking back a year later, a few days a month came to mind: “Oh, that was the day I took a different exit and found a bakery.”')),
    sec('a1', 'Not-so-grand events',
        p('Traveling or starting a new hobby takes a lot of resolve. But getting off one stop early, or looking up once at a sign you always walk past, is something you can do today. Tiny Post Office hands you one of these small differences a day, the kind that take five to ten minutes.')),
    sec('a2', 'Why invitations',
        p('One more line on a to-do list feels like a burden. So these come as invitations, not tasks. You can accept, or put it off today. For the brief moment of opening the envelope, I hope it feels like a gift someone prepared for you.'),
        p('That’s also why I chose letters and a post office. These days we rarely get handwritten letters, but we all remember the little thrill of finding an envelope with our name on it in the mailbox. I hope Tiny Post Office’s invitation can be that small thrill, once a day. That’s why even the first screen is a letter, not a manual.')),
    sec('a1b', 'Student, office worker, free spirit',
        p('Every day has a different shape. For students, it’s built around the walk to school and breaks; for office workers, the commute and lunch. So you choose your day first, and only invitations that slip naturally into that schedule arrive.'),
        p('Some people are in a season without school or work: taking a breather, getting ready for what’s next, or simply living at their own pace. I wanted to call that kind of day by a kinder name: <strong>free spirit</strong>. With no fixed commute, the invitations fit morning walks, the neighborhood by day, and quiet evenings.')),
    sec('a2b', 'One a day, one line',
        p('Only one invitation comes a day. With several, choosing would become another chore. Instead, for days that are truly hard, you can swap once.'),
        p('On days you do it, press a post office postmark and leave a one-line note. A long diary is easy to give up after a few days, but one line is something you can keep up. As postmarks and lines gather on the calendar, you start to see small dots sprinkled through a month you thought had blurred together. Each of those dots is the “day worth remembering” I wanted this service to leave behind.'),
        p('What kinds of invitations there are, and why each one is suggested, is written up in <a class="doc__link" href="./stories.html">Stories</a>.')),
    sec('a3', 'Promises we keep',
        ul(['<strong>It costs next to nothing.</strong> Most of the 75 invitations are about walking, looking, and writing.',
            '<strong>It fits your day.</strong> Students, office workers, and free spirits have differently shaped days, so the invitations were chosen separately for each.',
            '<strong>Your records stay on your device.</strong> No sign-up, and your invitations and notes are never sent to us.',
            '<strong>No pressure.</strong> No notifications, no warnings about breaking a streak. Open it on days you want to.'])),
    sec('a4', 'If you have something to say',
        p('Tell me about an invitation you loved, an idea for a new one, or anything that felt off. I’ll put it in the next invitation.'),
        p(f'Email: <a class="doc__link" href="mailto:{MAIL}">{MAIL}</a>')),
])
write('about.html', head('about.html', 'Making a small gap in same-old days - Why we made it | Tiny Post Office', 'I wanted to make a small gap in days that feel the same. The story behind a tiny, unhurried letter that costs next to nothing.', 'about')
      + article('Why we made it', 'Some days, yesterday and today flow by exactly the same. Same street, same lunch, same screens. I made this service because I wanted to open a tiny gap in days like that.', about) + foot('about'))

# ---------- 개인정보 처리방침 ----------
def psec(i, h, *body): return f'      <section class="policy__section" aria-labelledby="{i}">\n        <h2 class="policy__heading" id="{i}">{h}</h2>\n' + '\n'.join(body) + '\n      </section>'
def pp(t): return f'        <p class="policy__text">{t}</p>'
def pul(items): return '        <ul class="policy__list">\n' + '\n'.join(f'          <li class="policy__item">{i}</li>' for i in items) + '\n        </ul>'
NEW = '<span class="sr-only"> (opens in a new window)</span>'
privacy_inner = '\n\n'.join([
    psec('p1', '1. Personal information we collect', pp('We don’t collect your personal information. The day you choose, your invitations, postmarks, and one-line notes are never sent to us.')),
    psec('p2', '2. Information stored on your device',
         pp('The following is stored only in your browser’s storage (localStorage) so the service can work.'),
         '''        <div class="policy__table-wrap">
          <table class="policy__table">
            <caption class="sr-only">Information stored on your device and how long it’s kept</caption>
            <thead>
              <tr><th class="policy__th" scope="col">What’s stored</th><th class="policy__th" scope="col">How long</th></tr>
            </thead>
            <tbody>
              <tr><td class="policy__td">The day you chose (student, office worker, free spirit)</td><td class="policy__td">Until you change or delete it</td></tr>
              <tr><td class="policy__td">Invitations by date, whether you swapped, postmarks</td><td class="policy__td">Until you delete it (shown on the calendar)</td></tr>
              <tr><td class="policy__td">One-line notes (only if you write them)</td><td class="policy__td">Until you delete it</td></tr>
              <tr><td class="policy__td">Whether you closed the phone tip on computers or the home screen tip on iPhone</td><td class="policy__td">Until you delete it</td></tr>
            </tbody>
          </table>
        </div>''',
         pp('Records are saved separately on each device. Your phone and computer don’t share records.')),
    psec('p3', '3. Information processed automatically when you visit',
         pp('When delivering pages to you, information such as your IP address, browser type, and time of access may be processed by the companies that deliver the site (Amazon Web Services), fonts (jsDelivr, Google Fonts), and visitor statistics (Cloudflare, Google). This information is used only to deliver pages and for security, and we don’t use it to identify who you are.')),
    psec('p4', '4. Analytics, ads, and cookies',
         pp('The service may show a Google AdSense ad in one spot at the bottom of the screen.'),
         pul(['Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this site or other sites.',
              f'You can read how Google uses advertising cookies in <a class="policy__link" href="https://policies.google.com/technologies/ads?hl=en" target="_blank" rel="noopener noreferrer">Google’s advertising policies{NEW}</a>.',
              f'You can opt out of personalized ads in <a class="policy__link" href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings{NEW}</a>, or block cookies in your browser settings.',
              'Your invitations and notes are not used for ads and are not sent to Google.',
              'We use Cloudflare Web Analytics to understand visitor numbers and popular pages. It uses no cookies and only collects roughly which pages were visited, browser type, and country, without identifying individuals. Invitations and notes are not sent.']),
         '        <h3 class="policy__subheading">Google Analytics</h3>',
         pp('We also use Google Analytics to improve the service.'),
         pul(['<strong>What’s collected</strong>: which screens you viewed, which buttons you tapped (open invitation, I’ll do it, postmark, share card, etc.), device and browser type, approximate region, and where you came from',
              '<strong>Cookies</strong>: contain only a random value to tell visitors apart. No personal information such as your name or contact, and no invitation or note content, is sent.',
              '<strong>International transfer</strong>: Recipient: Google LLC (USA) · When: over the internet while you view the site · Purpose: usage statistics · Retention: automatically deleted after 14 months',
              f'<strong>How to opt out</strong>: block cookies in your browser settings or use the <a class="policy__link" href="https://tools.google.com/dlpage/gaoptout?hl=en" target="_blank" rel="noopener noreferrer">Google Analytics Opt-out Browser Add-on{NEW}</a>. You can use the service the same way either way.'])),
    psec('p5', '5. How to delete your information', pp('Delete this site’s data (cookies and site data) in your browser settings, and the day you chose, invitations, postmarks, and notes are all removed. We can’t recover deleted information either.')),
    psec('p5b', '6. If you’re in the EEA, the UK, or Switzerland',
         pp('If you visit from the European Economic Area, the United Kingdom, or Switzerland, the GDPR (and the UK GDPR or Swiss data protection law) gives you the rights below. The service operator is the data controller.'),
         '        <h3 class="policy__subheading">Why we process information (legal basis)</h3>',
         pul(['<strong>Delivering pages and keeping the site secure</strong> (section 3): our legitimate interest in running the service safely',
              '<strong>Ad and Google Analytics cookies</strong> (section 4): your consent. Where the law requires it, we ask before these cookies are used, and you can change your choice at any time.',
              '<strong>Information stored on your device</strong> (section 2): needed to provide the service you asked for. It stays in your browser and isn’t sent to us.']),
         '        <h3 class="policy__subheading">Your rights</h3>',
         pul(['See the information we hold about you, and get a copy of it',
              'Have it corrected or deleted',
              'Limit or object to how it’s used',
              'Withdraw your consent at any time. This doesn’t affect anything done before you withdrew it.',
              'Complain to the data protection authority where you live (in the UK, the Information Commissioner’s Office)']),
         pp(f'Since we don’t collect your name or contact details, we usually can’t link the information in sections 3 and 4 to you. Your records in section 2 can be deleted by you right away (section 5). For anything else, email <a class="policy__link" href="mailto:{MAIL}">{MAIL}</a> and we’ll reply within 30 days.'),
         pp('Information processed by Google, Cloudflare, and Amazon Web Services may be transferred outside your country, including to the United States and Australia. These companies protect it under safeguards such as the European Commission’s standard contractual clauses.')),
    psec('p6', '7. Privacy contact',
         pul(['Person responsible for privacy: the service operator', f'Email: <a class="policy__link" href="mailto:{MAIL}">{MAIL}</a>']),
         pp('This service is run from the Republic of Korea. Privacy complaints can also be made to the Korean agencies below.'),
         pul(['Personal Information Infringement Report Center (KISA): privacy.kisa.or.kr, 118 (from within Korea)', 'Personal Information Dispute Mediation Committee: www.kopico.go.kr, 1833-6972 (from within Korea)'])),
    psec('p7', '8. Changes to this policy',
         pp('If this policy changes, we’ll post a notice on this page starting 7 days before the change.'),
         '        <h3 class="policy__subheading" id="history">History</h3>',
         pul(['December 7, 2026: English version published, added rights for the EEA, UK, and Switzerland (section 6)', 'December 1, 2026: Added Google Analytics for visitor statistics (section 4)', 'November 28, 2026: First effective'])),
])
privacy = f'''  <main id="main" class="main" tabindex="-1">
    <article class="container policy" aria-labelledby="policyTitle">
      <h1 class="policy__title" id="policyTitle">Privacy policy</h1>
      <p class="policy__lead">Tiny Post Office (“the service”) works without sign-up or login. We don’t collect personal information such as your name, contact details, or email, and the day you choose and your invitation records are stored only on your device (browser).</p>

{privacy_inner}

      <p class="policy__date">Effective: December 1, 2026</p>
      <a class="btn btn--block policy__back" href="./">Back to today’s invitation</a>
    </article>
  </main>

'''
write('privacy.html', head('privacy.html', 'Privacy policy - Tiny Post Office', 'Tiny Post Office works without sign-up. Your choices and notes stay only in your browser and are never sent to us.', 'privacy', og='website') + privacy + foot('privacy'))

# ---------- 이벤트 모음 (목록은 빌드 때 events.en.json으로) ----------
events = '''  <main id="main" class="main" tabindex="-1">
    <article class="container doc" aria-labelledby="docTitle">
      <h1 class="doc__title" id="docTitle">All invitations</h1>
      <p class="doc__lead">Every small event you can add to the same commute, the usual lunch, or a familiar walk, all in one place. Five kinds, <!-- EVENTS_COUNT --> in all. Browse them on a slow day when you need a little fun. Which one arrives each day is a surprise until you open it.</p>
<!-- EVENTS_LIST -->
''' + BACK + '''
    </article>
  </main>

'''
write('events.html', head('events.html', 'All 75 invitations - Small things to try every day | Tiny Post Office', 'New route, new taste, notice, say hello, jot it down. All 75 small invitations for students, office workers, and free spirits.', 'events', og='website') + events + foot('events'))

# ---------- 자주 묻는 질문 (질문은 빌드 때 faq.en.js로) ----------
faq = f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc doc--faq" aria-labelledby="docTitle">
      <h1 class="doc__title" id="docTitle">FAQ</h1>
      <p class="doc__lead">Here are <!-- FAQ_COUNT --> things people wonder about while using Tiny Post Office. Tap a question to see the answer.</p>

      <!-- FAQ_NAV -->

<!-- FAQ_PAGE -->

      <section class="doc__section" aria-labelledby="faqAsk">
        <h2 class="doc__heading" id="faqAsk">Didn’t find your answer?</h2>
        <p class="doc__text">Send questions or suggestions to <a class="doc__link" href="mailto:{MAIL}">{MAIL}</a>. How to use it is in <a class="doc__link" href="./guide.html">How it works</a>, and which invitations arrive is in <a class="doc__link" href="./events.html">All invitations</a>.</p>
      </section>

{BACK}
    </article>
  </main>

'''
fh = head('faq.html', 'FAQ - Tiny Post Office', 'Where records are saved, swapping invitations, installing as an app, and cost. Common questions about Tiny Post Office.', 'faq', og='website')
fh = fh.replace('  <script type="module" src="/src/static-page.js"></script>', '  <script type="module" src="/src/static-page.js"></script>\n  <!-- FAQ_LD -->')
write('faq.html', fh + faq + foot('faq'))

# ---------- 읽을거리 11편 ----------
for i, s in enumerate(STORIES):
    prev_s = STORIES[i - 1] if i > 0 else None
    next_s = STORIES[i + 1] if i < len(STORIES) - 1 else None
    secs = '\n'.join(sec(f's{j}', h, *body) for j, (h, body) in enumerate(s['sections'], 1))
    if s.get('cat_idx') is not None:
        more = sec('sMore', f'See all {s["cat"]} invitations', p(f'Find student, office worker, and free spirit invitations together in <a class="doc__link" href="./events.html#cat{s["cat_idx"]}">{s["cat"]} on All invitations</a>. New here? Start with <a class="doc__link" href="./guide.html">How it works</a>.'))
        cta = f'‘{s["cat"]}’ invitation, want one today?'
    else:
        more = sec('sMore', 'Read the stories by kind', p('Invitations come in five kinds: New route, New taste, Notice, Say hello, and Jot it down. Why each is suggested is in <a class="doc__link" href="./stories.html">Stories</a>, and every invitation is in <a class="doc__link" href="./events.html">All invitations</a>.'))
        cta = 'An invitation made for your day, want one today?' if s.get('group') == 'type' else 'Today’s invitation, want to open one?'
    cta_html = f'''      <aside class="story-cta" aria-labelledby="sCta">
        <p class="story-cta__eyebrow">Tiny Post Office</p>
        <h2 class="story-cta__title" id="sCta">{cta}</h2>
        <p class="story-cta__text">No sign-up, opens right away. Five minutes a day is plenty.</p>
        <a class="btn btn--primary btn--block story-cta__btn" href="./" data-track="story_cta">Get today’s invitation</a>
      </aside>'''
    pager = []
    if prev_s: pager.append(f'          <li><a class="story-pager__link" href="./{prev_s["slug"]}"><span class="story-pager__dir">Previous</span>{prev_s["short"]}</a></li>')
    if next_s: pager.append(f'          <li><a class="story-pager__link story-pager__link--next" href="./{next_s["slug"]}"><span class="story-pager__dir">Next</span>{next_s["short"]}</a></li>')
    body = f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc story" aria-labelledby="docTitle">
      <nav class="story__crumb" aria-label="You are here"><a class="doc__link" href="./stories.html">Stories</a> › {s['cat']}</nav>
      <h1 class="doc__title" id="docTitle">{s['h1']}</h1>
      <p class="doc__lead">{s['lead']}</p>
{secs}

{cta_html}

{more}

      <nav class="story-pager" aria-label="More stories">
        <ul class="story-pager__list">
{chr(10).join(pager)}
        </ul>
      </nav>
    </article>
  </main>

'''
    write(s['slug'], head(s['slug'], s['title'], s['desc'], 'stories', article_ld(s['slug'], s['h1'], s['desc'], s.get('date', DATE)), pen=True) + body + foot('stories'))

def card(s, label):
    return f'''        <li class="story-card">
          <a class="story-card__link" href="./{s['slug']}">
            <span class="story-card__cat">{label}</span>
            <span class="story-card__title">{s['h1']}</span>
            <span class="story-card__desc">{s['desc']}</span>
          </a>
        </li>'''

groups = [('stCat', 'Five kinds of invitations', None, [s for s in STORIES if not s.get('group')]),
          ('stType', 'Stories for your day', 'Student, office worker, free spirit: the times and places of your invitations depend on the day you choose.', [s for s in STORIES if s.get('group') == 'type']),
          ('stTips', 'Keeping it going, gently', 'How to use postmarks and the calendar, enjoying it by season, and keeping it up without pressure.', [s for s in STORIES if s.get('group') == 'tips'])]
glist = '\n'.join(f'''      <section class="doc__section" aria-labelledby="{gid}">
        <h2 class="doc__heading" id="{gid}">{gh}</h2>
{p(gd) + chr(10) if gd else ''}        <ul class="story-cards">
{chr(10).join(card(s, s['cat']) for s in items)}
        </ul>
      </section>''' for gid, gh, gd, items in groups)
ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Stories | Tiny Post Office', 'inLanguage': 'en', 'url': '__SITE_URL__en/stories.html',
      'hasPart': [{'@type': 'Article', 'headline': s['h1'], 'url': '__SITE_URL__en/' + s['slug']} for s in STORIES]}
stories = f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc" aria-labelledby="docTitle">
      <h1 class="doc__title" id="docTitle">Stories</h1>
      <p class="doc__lead">Tiny Post Office invitations come in five kinds and arrive matched to the day you choose: student, office worker, or free spirit. Here’s why each kind is suggested and which invitations come at which times of day. If today’s invitation feels unfamiliar, start with its story.</p>
{glist}
{sec('stMore', 'Want to know more?', p('New here? Read <a class="doc__link" href="./guide.html">How it works</a>. Curious about records or installing? See the <a class="doc__link" href="./faq.html">FAQ</a>. Wondering why this post office exists? Read <a class="doc__link" href="./about.html">Why we made it</a>.'))}
{BACK}
    </article>
  </main>

'''
write('stories.html', head('stories.html', 'Stories - Five kinds of small changes for everyday life | Tiny Post Office', 'The stories behind five kinds of invitations, guides for students, office workers, and free spirits, and tips for keeping it going.', 'stories', ld, og='website') + stories + foot('stories'))

# ---------- 개발자 노트 2편 + 우체국 소식 ----------
NOTES = [
 dict(slug='note-invitation.html', short='Invitations, not missions',
  title='Why we call them invitations, not missions - Maker’s note | Tiny Post Office',
  h1='Why we call them “invitations,” not missions',
  desc='Why a service that suggests one small thing a day removed the words “mission” and “fail,” and how one word changed the whole screen.',
  lead='Tiny Post Office started out with a different name. The name changed, but one rule held from day one: never use the words “mission” or “fail” anywhere on the screen. This note is about choosing that one word.',
  sections=[
   ('It started as a mission', [
    p('The idea was simple: suggest one slightly different thing to do each day. Get off one stop early, order something you’ve never tried. The first word that came to mind was “today’s mission.” It’s common in games and fitness apps, so it needed no explanation.'),
    p('But once the mockups were done, it felt uncomfortable. Missions come with success and failure. Succeed and you get a check; don’t, and you get a blank. After a few blank days, the calendar seemed to scold you. A service meant to make a little space in your day was turning into one more to-do list, and that wasn’t what I wanted.')]),
   ('Things you must do, and places you may go', [
    p('So I decided to change the word. Not something you have to do, but something you can go to or skip. The word I landed on was “invitation.” Getting one feels nice, but no one blames you for not going. There’s always next time.'),
    p('Once that word was settled, the rest followed. An envelope arrives every morning, and inside is an invitation. On days you go, you press a post office postmark. The service itself became a post office. The features stayed almost the same, but changing a few words changed the temperature of the whole screen.')]),
   ('What we left out', [
    p('To keep the “no blame” rule, there are things we deliberately didn’t build.'),
    ul(['<strong>Streak counters</strong>: a number like “7 days in a row!” makes you want to quit the moment it breaks. The calendar just quietly shows how many days you did.',
        '<strong>Red blanks</strong>: days without a postmark are simply empty. No warning colors, no “too bad.”',
        '<strong>Nudging notifications</strong>: no “You haven’t done it yet.” Open the invitation when you want to.',
        '<strong>Catch-up stamping</strong>: on the other hand, you can’t postmark past days. A postmark should stand for a day you really went, so it means something when you look back.'])]),
   ('For days you’re not feeling it', [
    p('Sometimes an invitation just doesn’t fit today. It’s raining, you feel heavy, or you’re not in the mood. So you can [Get a different one] once a day. Just once, because flipping endlessly makes choosing tiring in itself. Invitations from the last 7 days don’t come back, so it doesn’t feel repetitive.'),
    p('Every one of these choices came down to one idea: it’s okay if you can’t today, and another letter comes tomorrow.')]),
   ('Still working on it', [
    p('Choosing words isn’t finished. Every time I write an invitation, I wonder whether to end with “Do this” or “Why not try…?”, and how specific to be. Too vague and you don’t know what to do; too detailed and it feels like homework again.'),
    p('If a sentence starts to sound like a chore, I rewrite it. I’ll keep polishing one word at a time so Tiny Post Office’s letters keep reading as easygoing invitations.')])
  ]),
 dict(slug='note-local-save.html', short='Keeping records without sign-up',
  title='Keeping your records without sign-up - Maker’s note | Tiny Post Office',
  h1='Keeping your records without sign-up',
  desc='Why records stay only on your device, the 7-day rule on iPhone, and what went into building the records link.',
  lead='Tiny Post Office has no sign-up and no login. Postmarks and notes are saved only in the browser on the device you’re using. It’s convenient, but it brings worries too, so I spent a long time on how to protect your records. Here’s how it went.',
  sections=[
   ('Why no sign-up?', [
    p('If the first thing a new visitor sees is a sign-up form, many people turn around right there. Creating an email and password just to get a five-minute invitation is too high a step.'),
    p('Another reason is the notes. “A street I’d never seen,” “said thanks to a coworker”: small, but fairly personal. If those aren’t collected on a server, there’s simply less personal information to protect. So records stay on the device and aren’t sent to me either. Even after adding visitor statistics, the content of your notes is never sent.')]),
   ('The worries that came with it', [
    p('Saving only on the device means that if the device changes or browser data is cleared, the records go too. Your phone and computer keep separate records. Without accounts, I can’t say “Log in somewhere else and they’ll be back.”'),
    p('There was one more surprise. Safari on iPhone and iPad may clear a site’s saved data if you don’t open it for 7 days. Losing a month of postmarks because you were busy for a week would be heartbreaking.')]),
   ('Three layers of protection', [
    p('So I layered three ways to protect your records.'),
    ul(['<strong>A home screen tip</strong>: on iPhone, adding the site to the Home Screen and using it like an app means the 7-day rule doesn’t apply. After your first postmark, on iPhone only, a quiet tip shows how to add it. You can always see the steps again under “Install as an app” in the menu.',
        '<strong>A records link</strong>: under the calendar, you can copy all your records into one link. Open that link in another browser and they move over. The records travel inside the link, not through a server.',
        '<strong>Merge or replace</strong>: if the other browser already has records, you choose whether to merge them or replace them. Before you choose, it shows what will change, so you don’t lose one side by accident.'])]),
   ('What it means to put records in a link', [
    p('The link approach is simple, but there’s a catch. Your notes are inside the link, so anyone you send it to can read them. That’s why there’s a note right under the copy button: keep it to yourself and don’t send it to others.'),
    p('Pasting it into a notes app only you use, or sending it to yourself, is the safest way.')]),
   ('Going forward', [
    p('I don’t think this is perfect. If you don’t make a link before switching devices, you can still lose your records, and that bothers me. I’ll keep looking for easier ways to protect records without sign-up.'),
    p('Until then, remember two things: on iPhone, add it to your Home Screen, and before changing devices, make a records link. More answers are under Records and saving in the <a class="doc__link" href="./faq.html">FAQ</a>.')])
  ]),
]
for i, n in enumerate(NOTES):
    secs = '\n'.join(sec(f's{j}', h, *b) for j, (h, b) in enumerate(n['sections'], 1))
    other = NOTES[1 - i]
    cls = 'story-pager__link story-pager__link--next' if i == 0 else 'story-pager__link'
    d = 'Next note' if i == 0 else 'Previous note'
    body = f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc story" aria-labelledby="docTitle">
      <nav class="story__crumb" aria-label="You are here"><a class="doc__link" href="./news.html">Post office news</a> › Maker’s note</nav>
      <h1 class="doc__title" id="docTitle">{n['h1']}</h1>
      <p class="doc__meta"><time datetime="{DATE}">December 7, 2026</time> · The maker</p>
      <p class="doc__lead">{n['lead']}</p>
{secs}

      <nav class="story-pager" aria-label="Other notes">
        <ul class="story-pager__list">
          <li><a class="{cls}" href="./{other['slug']}"><span class="story-pager__dir">{d}</span>{other['short']}</a></li>
        </ul>
      </nav>

{BACK}
    </article>
  </main>

'''
    write(n['slug'], head(n['slug'], n['title'], n['desc'], 'news', article_ld(n['slug'], n['h1'], n['desc'])) + body + foot('news'))

ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Post office news | Tiny Post Office', 'inLanguage': 'en', 'url': '__SITE_URL__en/news.html',
      'hasPart': [{'@type': 'Article', 'headline': n['h1'], 'url': '__SITE_URL__en/' + n['slug']} for n in NOTES]}
news = f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc" aria-labelledby="docTitle">
      <h1 class="doc__title" id="docTitle">Post office news</h1>
      <p class="doc__lead">Where we note how Tiny Post Office is changing. Big changes go in the update history, and why things were made the way they are goes in the maker’s notes.</p>
      <section class="doc__section" aria-labelledby="nNote">
        <h2 class="doc__heading" id="nNote">Maker’s notes</h2>
        <ul class="story-cards">
{chr(10).join(card(n, 'Maker’s note') for n in NOTES)}
        </ul>
      </section>
      <section class="doc__section" aria-labelledby="nLog">
        <h2 class="doc__heading" id="nLog">Update history</h2>
        <p class="doc__text">Newest first. Small fixes aren’t listed.</p>
      <!-- UPDATES_LIST -->
      </section>
      <section class="doc__section" aria-labelledby="nMail">
        <h2 class="doc__heading" id="nMail">Have a wish?</h2>
        <p class="doc__text">Send anything that felt off or features you’d like to <a class="doc__link" href="mailto:{MAIL}">{MAIL}</a>. We’ll put it in the next news.</p>
      </section>
{BACK}
    </article>
  </main>

'''
write('news.html', head('news.html', 'Post office news - Updates and maker’s notes | Tiny Post Office', 'Tiny Post Office update history and maker’s notes: what changed, and why it was made that way.', 'news', ld, og='website') + news + foot('news'))
print('ok', len(STORIES) + len(NOTES) + 7)

# 영어 읽을거리 11편 내용 (gen-en.py가 불러 씀). 한국어 gen-stories.py와 같은 순서 · 같은 slug
def p(t): return f'        <p class="doc__text">{t}</p>'
def ul(items): return '        <ul class="doc__list">\n'+'\n'.join(f'          <li class="doc__item">{i}</li>' for i in items)+'\n        </ul>'
def ol(items): return '        <ol class="doc__list doc__list--num">\n'+'\n'.join(f'          <li class="doc__item">{i}</li>' for i in items)+'\n        </ol>'
def quote(lines): return '        <ul class="story-memo">\n'+'\n'.join(f'          <li class="story-memo__item">{l}</li>' for l in lines)+'\n        </ul>'

STORIES=[]
def story(**k): STORIES.append(k)

story(slug='story-road.html', cat='New route', cat_idx=0, short='New route',
 title='Get off one stop early - The story behind New route invitations | Tiny Post Office',
 h1='Twist your usual route, just once',
 desc='Get off one stop early, take a different exit. The story behind New route invitations, small changes to the way you go every day.',
 lead='The commute, the walk to school, the evening walk. The thing we repeat most in a day might be the route itself. New route invitations ask you to twist it, just once. Same destination, a slightly different way there.',
 sections=[
  ('Why routes?', [
   p('Walk the same way every day and your body starts to remember it for you. Which stairs to turn right at, which light to wait for. Your feet go on autopilot. It’s comfortable, but the scenery stops registering too.'),
   p('Change one turn and the autopilot switches off for a moment. A street you’ve never seen, a bakery you didn’t know about, your own neighborhood from across the road. The same place suddenly looks a little unfamiliar. New route is a way to meet that feeling in five minutes on an ordinary morning, without planning a trip.'),
   p('What you need isn’t courage so much as a little slack. On a morning when you’re rushing, even a new street doesn’t sink in. That’s why these invitations so often say “leave five minutes early.” A New route day is really a day you give yourself five spare minutes.')]),
  ('How to do it', [
   p('If it’s your first time, aim to change just one thing instead of planning a whole new course: the stop you get off at, the exit you take, or the corner you turn.'),
   ol(['<strong>Leave five minutes early.</strong> If you’re worried about being late, you won’t see a thing. Five spare minutes is all you need to bring.',
       '<strong>Keep the destination.</strong> Get off one stop early, change the exit, or go around one block. Only as far as you can’t get lost.',
       '<strong>Phone in your pocket.</strong> Instead of following a map, look up. If you notice one new sign, tree, or window, that counts.',
       '<strong>Press your postmark when you arrive.</strong> Then jot down one thing you saw for the first time.'])]),
  ('What you might get', [
   p('There are 18 New route invitations. The time and place depend on the day you chose.'),
   ul(['<strong>Student</strong>: take a side street to school, use a different school entrance, take the other stairs to lunch',
       '<strong>Office worker</strong>: get off one stop early and walk, leave the station by a different exit, walk one block the other way after lunch',
       '<strong>Free spirit</strong>: walk your usual route in reverse, visit a nearby park you’ve never been to, shop at a different market',
       '<strong>Everyone</strong>: take the stairs instead of the elevator, try a convenience store a little farther away'])]),
  ('Safely, and without pushing yourself', [
   ul(['Choose only <strong>bright, busy streets</strong> for new routes. In the evening, stick to well-lit ones.',
       'When getting off at a new stop, pick one in a lively area.',
       'Don’t look at your phone while walking. Stop to take photos.',
       'If it’s raining or you’re feeling heavy, it’s fine to swap with [Get a different one].'])]),
  ('Good days for this one', [
   ul(['<strong>Monday mornings</strong>: when the week feels heavy, one new turn can shift your mood.','<strong>Days with a full head</strong>: on an unfamiliar street, you’re busy looking around, and your thoughts quiet down for a bit.','<strong>Nice-weather days</strong>: when the sun is out or the breeze is cool, one more block is a treat in itself.','<strong>When you’ve just moved</strong>: it’s the easiest way to get to know a neighborhood.'])]),
  ('Questions people ask', [
   p('<strong>What if I’m short on time?</strong> Start with a one- or two-minute change, like a different exit or the stairs instead of the elevator. If today is really packed, swap for a different invitation.'),
   p('<strong>Do I have to change my route every day?</strong> No. Invitations come from a different kind each day. On a New route day, once is plenty.')]),
  ('The kind of notes people keep', [
   p('Notes from New route days are usually about a discovery. Something this short is enough.'),
   quote(['“There’s a bakery by exit 3”','“So that’s what our building looks like from across the street”','“Walked one stop and the coffee tasted better”']),
   p('Open the calendar a month later, and the street you walked comes back with that one line.'),
   p('Even a few times a month, your mental map of the neighborhood grows. Sometimes the one you liked becomes your new regular route. And once it gets familiar, another invitation will come along to twist it a little.')])
 ])

story(slug='story-taste.html', cat='New taste', cat_idx=1, short='New taste',
 title='One thing you’ve never tried - The story behind New taste invitations | Tiny Post Office',
 h1='Skip the usual, just one thing different today',
 desc='A different drink, a new lunch spot, the third item on the menu. The story behind New taste invitations, the easiest adventure of the day.',
 lead='Ever order the usual because picking lunch felt like a chore? New taste invitations ask you to tweak that one familiar choice. Not spending more, just trying something new within what you’d normally pay.',
 sections=[
  ('Why one menu item?', [
   p('Eating is the choice we make most often in a day, so we stop thinking about it. Same café, same drink, same sandwich. Never a miss, but never memorable either.'),
   p('Something you eat for the first time sticks, whether you liked it or not. “That soup was so rich.” “That tea was more floral than I expected.” Sensations like these last longer than photos. New taste is the easiest adventure of the day.'),
   p('Flavors get remembered together with places: the window seat at a restaurant you tried for the first time, the shape of a cup at an unfamiliar café, something the market vendor said. So these invitations suggest changing the place too, not just the dish. A shop you always walked past becomes a spot only you know about.')]),
  ('How to do it', [
   p('With New taste, the moment of choosing matters more than how it turns out. Pause in front of your usual, then pick the one next to it. That small pause is the whole point.'),
   ol(['<strong>Same budget as always.</strong> Change the place or the item, not the amount you spend.',
       '<strong>Don’t overthink it.</strong> If you can’t decide, order the third thing on the menu. Leaving it to luck is half the fun.',
       '<strong>Take the first bite slowly.</strong> Notice the taste, the smell, the temperature.',
       '<strong>Not great? Still counts.</strong> “Won’t order that again” is a good discovery too. Press your postmark and leave an honest line.'])]),
  ('What you might get', [
   p('There are 13 New taste invitations.'),
   ul(['<strong>Student</strong>: pick a drink you’ve never tried, one bite of what you always leave, a snack place near school you’ve never been to',
       '<strong>Office worker</strong>: coffee somewhere new, a tea instead of coffee, the restaurant you’ve always wondered about',
       '<strong>Free spirit</strong>: an unfamiliar bread from a local bakery, food from a country you haven’t tried, a dish you’ve never cooked',
       '<strong>Everyone</strong>: a different morning drink, the third item on the menu, a switch-up for dinner'])]),
  ('Things to watch for', [
   ul(['<strong>If you have allergies, check the ingredients first.</strong> Especially with food you’ve never had, always ask.',
       'If you don’t feel like it, don’t force it. You can swap an invitation once a day.',
       'When taking photos in a shop, keep other customers out of the frame.'])]),
  ('Good days for this one', [
   ul(['<strong>When you can’t decide on lunch</strong>: let the invitation decide.','<strong>When your regular spot is closed</strong>: if you’re going somewhere else anyway, make it somewhere new.','<strong>Grocery days</strong>: put one unfamiliar ingredient or snack in the cart next to your usual.','<strong>Eating with someone</strong>: each order something new and share. Instant conversation.'])]),
  ('Questions people ask', [
   p('<strong>I’m a picky eater.</strong> It doesn’t have to be exotic. A different flavor of your usual, or the same dish from a different place, is plenty.'),
   p('<strong>What about days I eat at home?</strong> Some invitations work at home, like a different morning drink or a simple recipe you’ve never made.')]),
  ('The kind of notes people keep', [
   quote(['“New place. The stew was really rich”','“Third on the menu was cold noodles. In winter. Weirdly good”','“Chamomile isn’t for me. Still glad I know”']),
   p('As your taste notes add up, they turn into your own little food map of the neighborhood.'),
   p('Bit by bit, your list of things you like gets wider. Next time someone asks “What do you want to eat?”, you have one more answer. And the ones you didn’t like are fine too. You learned something about your own taste.')])
 ])

story(slug='story-look.html', cat='Notice', cat_idx=2, short='Notice',
 title='Take a second look - The story behind Notice invitations | Tiny Post Office',
 h1='Take a second look at what you always pass by',
 desc='Name a cloud, spot three new signs, watch the sky change color. Notice invitations take a minute, right where you are.',
 lead='Notice invitations don’t ask you to go anywhere or buy anything. Look up, listen, pause for a moment where you are, and you’re done. That makes them the best kind to get on a busy day.',
 sections=[
  ('Why looking?', [
   p('We spend most of the day looking at screens. Even walking down the street, our eyes are on our phones and our ears are in earbuds. We find out the season changed or a new shop opened long after it happened.'),
   p('Notice turns your eyes outward for a moment: the color of the sky today, a flower by the road, the pattern on the wall by the bus stop. The moment you notice one small thing, the day becomes a little less like the others.'),
   p('There’s no need to be good at it. There’s no right answer and nothing to compare. What caught your eye today is today’s answer. Two people on the same street will notice different things, and that’s the fun. If something you passed yesterday catches your eye today, today is already different from yesterday.')]),
  ('How to do it', [
   p('You don’t need to go anywhere. Start right where you’re standing or sitting. Here are a few tips for the first time.'),
   ol(['<strong>Pause for one minute.</strong> Waiting at a crosswalk or for the elevator is perfect.',
       '<strong>Pick a number.</strong> “3 new signs” or “3 sounds” makes it easier to look.',
       '<strong>Give it a name.</strong> A cloud shape, today’s color, a cat’s expression. Naming something helps you remember it.',
       '<strong>One line for what you found.</strong> Press your postmark and write down one thing.'])]),
  ('What you might get', [
   p('There are 16 Notice invitations.'),
   ul(['<strong>Student</strong>: spot 3 signs you’ve never noticed, find 3 things moving outside the window, spot an animal on the way home',
       '<strong>Office worker</strong>: walk 5 minutes without earbuds, find one new shop on your commute, look out the window for 1 minute',
       '<strong>Free spirit</strong>: find a flower or tree in bloom, open a book from an unfamiliar shelf, look for the moon or a star',
       '<strong>Everyone</strong>: give a cloud a name, find a fun pattern on a wall or floor, the prettiest color you saw today, watch the evening sky change color'])]),
  ('Things to watch for', [
   ul(['When looking up at the sky, <strong>stop walking</strong> first.',
       'Taking out your earbuds isn’t just good for listening. It’s safer, too.',
       'Don’t stare at people or into someone’s home. Stick to scenery and things.'])]),
  ('Good days for this one', [
   ul(['<strong>Days with almost no time</strong>: many take just a minute, so they’re the lightest to do.','<strong>Days your mind is busy</strong>: focusing on one thing in front of you gives your thoughts a break.','<strong>When the season changes</strong>: new flowers and a different sky are easiest to spot.','<strong>After a long day of screens</strong>: just looking at something far away rests your eyes.'])]),
  ('Questions people ask', [
   p('<strong>What if I don’t find anything?</strong> Stopping to look around already counts. “Didn’t find anything today” is an honest line too.'),
   p('<strong>Can I take a photo?</strong> Of course. Just keep faces and other people’s homes out of it, and focus on scenery and things.')]),
  ('The kind of notes people keep', [
   quote(['“Today’s cloud: a stretched-out cat”','“Three sounds on the commute: sparrows, a shop shutter going up, someone laughing”','“Today’s color: an orange umbrella by the bus stop”']),
   p('The shorter the note, the better. Read it later and the scene comes right back.'),
   p('After a few Notice days, you’ll find yourself looking up at the sky even without an invitation. You’ll be the first to see a sign has changed, and you’ll catch the smell of a new season. Eyes that open a little wider: that’s the biggest gift this kind leaves behind.')])
 ])

story(slug='story-talk.html', cat='Say hello', cat_idx=3, short='Say hello',
 title='A short word, said first - The story behind Say hello invitations | Tiny Post Office',
 h1='One short word, said first',
 desc='Say hi first, send a coworker a quick thank-you, check in with an old friend. Say hello invitations only ask for a sentence.',
 lead='Say hello is the kind that takes the most “a little brave.” So we chose ones where a single sentence is enough, not a whole conversation. Even “Thank you, have a great day” is a wonderful Say hello.',
 sections=[
  ('Why just one sentence?', [
   p('Even surrounded by people all day, many days end with only the necessary words exchanged. Orders, work, announcements. We rarely say things like “How was your day?”'),
   p('A short word said first leaves a little warmth in their day, and in yours. Even if the reply is short or the conversation doesn’t continue, that’s okay. Saying it is worth a postmark.'),
   p('When making these invitations, we thought most about pressure. Starting a long conversation with a stranger is hard for anyone. So most are for people you already know, or moments that end with a quick greeting: the owner of a shop, a coworker, a friend you haven’t talked to in a while, family you see every day. The more familiar the person, the more welcome a first word often is.')]),
  ('How to do it', [
   p('Preparation is half of it. Decide what you’ll say ahead of time, and the moment gets much easier. Try it once in this order, and the next time is easier.'),
   ol(['<strong>Have your sentence ready.</strong> The line on the invitation works as is. Words you’ve prepared are less nerve-racking.',
       '<strong>When they seem at ease.</strong> If they look busy or tired, save it for another time.',
       '<strong>Don’t expect a reply.</strong> Saying it is today’s whole invitation.',
       '<strong>A message counts too.</strong> If face to face is hard, a short text is still a hello.'])]),
  ('What you might get', [
   p('There are 13 Say hello invitations.'),
   ul(['<strong>Student</strong>: greet a teacher first, ask one light question to someone new, ask the librarian for a book tip',
       '<strong>Office worker</strong>: let a coworker pick your lunch, send a quick thank-you, “Thanks, that was great as always” at your regular spot',
       '<strong>Free spirit</strong>: check in with an old friend, ask a vendor what’s in season, tell family about your day first',
       '<strong>Everyone</strong>: add a few kind words at checkout, ask about someone else’s day first'])]),
  ('Promises that take the pressure off', [
   ul(['On days when talking feels especially hard, swap with [Get a different one]. You can swap once a day.',
       'Don’t ask strangers personal questions. Greetings, thanks, and asking for a recommendation are plenty.',
       'If the other person doesn’t seem to want to chat, smile and wrap it up.'])]),
  ('Good days for this one', [
   ul(['<strong>After a lot of time alone</strong>: one short greeting changes the air of the day.','<strong>When you meant to thank someone</strong>: a good excuse to send that overdue thank-you.','<strong>New school year, new job, new neighborhood</strong>: a perfect first word for getting closer to new people.','<strong>When you talk less with family</strong>: start with “How was your day?”'])]),
  ('Questions people ask', [
   p('<strong>I’m pretty shy.</strong> Start with ones that don’t need a reply, like a kind word at checkout. If even that’s hard today, swapping is fine.'),
   p('<strong>What if they don’t respond?</strong> That’s okay. Today’s invitation ends at saying it. How they respond is up to them.')]),
  ('The kind of notes people keep', [
   quote(['“The cashier said ‘have a great day’ right back”','“The lunch my coworker picked. Never would’ve ordered it. Delicious”','“Messaged a friend after three years. Meeting up next week”']),
   p('Say hello notes always carry someone’s face with them.'),
   p('As these small words add up, relationships shift a little. The shop owner you only nodded to might say “Try this today,” or plans might come up with a friend you’d lost touch with. Not every word leads somewhere, but the person who said it always ends the day a little warmer.')])
 ])

story(slug='story-record.html', cat='Jot it down', cat_idx=4, short='Jot it down',
 title='Keep today in one photo, one line - The story behind Jot it down invitations | Tiny Post Office',
 h1='Keep today in one photo, one line',
 desc='One photo of the sky, today in three words, someone you’re thankful for. Jot it down invitations hold on to an ordinary day.',
 lead='Jot it down invitations hold on to today. No need to open a diary: one photo, three words, or one line is enough. This kind is also the closest to why Tiny Post Office exists.',
 sections=[
  ('Why short records?', [
   p('Looking back, far more days just slip by than stay with us. Something surely happened, but if we don’t write it down, it fades fast. Still, writing a long diary every day is a lot.'),
   p('So these invitations ask you to keep it very short. One line takes less than a minute, but reading it later brings back the feel of the day. That’s also why the one-line note in Tiny Post Office is kept short.'),
   p('A record is like a letter to your future self. It may seem like nothing today, but months later you’ll know what you saw and what made you smile. Just as Tiny Post Office sends invitations as letters, Jot it down invitations are short replies you write to yourself.')]),
  ('How to do it', [
   p('When you write matters more than what you write. Tie it to the same moment every day, and your hand moves before you think about it.'),
   ol(['<strong>Pick a moment.</strong> Stepping out of the office, or right before bed. A set moment keeps you from forgetting.',
       '<strong>Just one photo.</strong> Take many and you’ll tire yourself out choosing. One is enough.',
       '<strong>Don’t polish it.</strong> Forget spelling and pretty sentences. Write whatever comes to mind.',
       '<strong>Under the postmark too.</strong> Even if you wrote it in another app, leave the key line in Tiny Post Office so you’ll meet it again on the calendar.'])]),
  ('What you might get', [
   p('There are 15 Jot it down invitations.'),
   ul(['<strong>Student</strong>: one photo of the sky on the way to school, one line from class, a page of notes in a new color',
       '<strong>Office worker</strong>: one thing you did well, a photo of sunset or city lights, today in three words',
       '<strong>Free spirit</strong>: photograph a color you like, 3 things you’re curious about, a meal plated with care',
       '<strong>Everyone</strong>: your morning mood as weather, a good song you heard, someone you’re thankful for, one small change for tomorrow'])]),
  ('Keeping your records for a long time', [
   ul(['One-line notes are saved <strong>only in this device’s browser</strong>. Nothing is sent to us.',
       'On iPhone, use “Add to Home Screen.” Then your records stay even if you don’t open it for more than 7 days.',
       'When you change phones, use the “Move my records” link under the calendar.',
       'For days you love, use [Keep it as today’s card] to save an image.'])]),
  ('Good days for this one', [
   ul(['<strong>Days when nothing happened</strong>: the more ordinary the day, the more one line holds on to it.','<strong>Good days</strong>: a line written in a good mood is nice to reread on a hard day.','<strong>Right before bed</strong>: it becomes a short habit for wrapping up the day.','<strong>Near the end of the month</strong>: open the calendar and read this month’s lines in a row.'])]),
  ('Questions people ask', [
   p('<strong>What if I have nothing to write?</strong> The weather, something you ate, a song you heard. “Sunny, sandwich, a rainy song” is a great line.'),
   p('<strong>Who can see my records?</strong> Only you. Notes stay on this device and aren’t sent to anyone, including us.')]),
  ('The kind of notes people keep', [
   quote(['“Today in three words: overslept, sunset, tacos”','“Thankful for: the person next to me who shared their umbrella”','“Tomorrow, try a different exit”']),
   p('Jot it down goes well with the other four kinds. Lines from New route days, New taste days, and Say hello days come together into a little month-long album.'),
   p('After a month, three months, these lines become a small chronicle only you know. They show that the days you thought blurred together were each different. That’s what Tiny Post Office hoped for from the start.')])
 ])

story(slug='story-student.html', cat='A student’s day', cat_idx=None, short='A student’s day', group='type',
 title='Five minutes at the school gate - Invitations for students | Tiny Post Office',
 h1='Five minutes at the gate, one minute at break, that’s enough',
 desc='Invitations that fit into the walk to school, break time, and the way home. How Tiny Post Office works for a student’s day.',
 lead='A student’s day is packed: school, classes, breaks, lunch, the way home, after-school activities. There’s barely any time to spare. So student invitations are chosen to slip into the walk you already take and the breaks you already have.',
 sections=[
  ('What makes them different', [
   p('Students spend most of the day in the same building, the same classroom, with the same friends. Familiar isn’t bad, but sometimes a whole week feels like one long day. Student invitations help you find one thing that’s different today.'),
   p('They cost next to nothing and don’t need permission from teachers or parents. Nothing breaks school rules or gets in the way of class. It’s about using time that usually slips by, like one minute of break or five minutes on the way home, a little differently.')]),
  ('Matched to your day', [
   p('Invitations are grouped by when in the day you can do them.'),
   ul(['<strong>Way to school</strong>: take a side street, use a different entrance, spot 3 signs you’ve never noticed, one photo of the sky before the gate',
       '<strong>Break time and lunch</strong>: find 3 things moving outside, walk a hallway you never use, ask someone new one light question, ask the librarian for a book tip, one bite of what you always leave',
       '<strong>Way home and evening</strong>: walk home on the other sidewalk, spot an animal, try a new snack place, write down a first for today'])]),
  ('How to do it', [
   ol(['<strong>Open the envelope in the morning.</strong> Open it before school and you can plan when to do it.',
       '<strong>Do it with a friend.</strong> Invitations like “Want to go that way today?” are more fun together.',
       '<strong>Keep it light during exams.</strong> On busy days an “Easy” invitation is plenty, or swap it once.',
       '<strong>Postmark before bed.</strong> On days you did it, press your postmark and write one line about something you remember.'])]),
  ('Safety and promises', [
   ul(['New routes only on <strong>bright, busy streets</strong>, and after dark, stick to your usual way.',
       'Only as much as won’t make you late for activities or getting home.',
       'No phones during class. Invitations are for breaks and the walk to and from school.',
       'You can visit a new shop with a friend or family member.'])]),
  ('Good days for this one', [
   ul(['<strong>The first week of a new school year</strong>: in a new class, Say hello invitations are a good excuse.','<strong>The day exams end</strong>: on a relaxed walk home, treat yourself at a new snack place.','<strong>Monday mornings</strong>: when the week feels heavy, a different entrance can change your mood.','<strong>The day after an argument with a friend</strong>: a “Say hi first” invitation can be the first step to making up.'])]),
  ('Questions people ask', [
   p('<strong>What about school breaks?</strong> When you’re not going to school, switch to “Free spirit.” You’ll get invitations for morning walks, daytime, and evenings. Change it anytime with the button at the top.'),
   p('<strong>I can’t bring my phone to school.</strong> That’s fine. Read the invitation in the morning and postmark it when you get home.')]),
  ('The kind of notes people keep', [
   quote(['“Used the back gate. There’s a cherry tree by the gym”','“The book the librarian recommended is actually good”','“Two cats on the way home. One was orange”']),
   p('School days are often the ones we miss most later. The lines you leave now might become precious records in a few years.')])
 ])

story(slug='story-worker.html', cat='An office worker’s day', cat_idx=None, short='An office worker’s day', group='type',
 title='Between the commute in and the commute home - Invitations for office workers | Tiny Post Office',
 h1='Between the commute in and the commute home, just one thing different',
 desc='Invitations that fit the commute, lunch break, and the way home, without touching work hours. Tiny Post Office for an office worker’s day.',
 lead='An office worker’s day is packed between clocking in and clocking out. Meetings, email, deadlines. At the end of the day, often all you remember is being tired. Office worker invitations make a little space at the edges of the day: the commute, lunch, and the way home.',
 sections=[
  ('What makes them different', [
   p('Work hours are hard to change on your own. So these invitations don’t touch them. Instead they focus on moments you get to choose, like your commute and lunch break.'),
   p('Most take five to ten minutes and hardly anyone at work will notice. A different exit, tea instead of coffee, one minute looking out the window instead of at the screen. To others it looks like an ordinary day, but you get a small marker: “Today I did this.”')]),
  ('Matched to your day', [
   p('Invitations are grouped by when in the day you can do them.'),
   ul(['<strong>Commute in</strong>: get off one stop early and walk, leave the station by a different exit, coffee somewhere new, walk 5 minutes without earbuds, find one new shop',
       '<strong>Lunch and the workday</strong>: let a coworker pick your lunch, eat at a place you’ve never tried, lunch with someone you rarely talk to, walk a block the other way after lunch, send a quick thank-you, write down one thing you did well',
       '<strong>Commute home</strong>: take one extra block, grab a new snack, say a word to your regular spot, one photo of sunset or city lights, today in three words'])]),
  ('How to do it', [
   ol(['<strong>Open the envelope on the train or bus.</strong> If it’s a commute invitation, do it right away. Otherwise, save it for lunch or the way home.',
       '<strong>Expecting a late night? Keep it light.</strong> On busy days an “Easy” invitation is plenty. If it’s really hard, swap it once.',
       '<strong>Share it with a coworker.</strong> “Want to pick my lunch today?” Invitations you do together lighten the mood too.',
       '<strong>Postmark on the way home.</strong> Press it the moment you leave the building and write one line. It becomes a small ritual for ending the workday.'])]),
  ('Keeping it easy', [
   ul(['Change your commute only on days <strong>you left five minutes early</strong>. If you might be late, save it for another day.',
       'For new restaurants, stay within your usual lunch budget.',
       'Keep thank-yous over work chat short and light. One line is plenty.',
       'Missed a day because of overtime or a business trip? That’s fine. We don’t count streaks.'])]),
  ('Good days for this one', [
   ul(['<strong>Monday commute</strong>: a different exit or café starts the week a little differently.','<strong>Meeting-heavy days</strong>: one minute out the window becomes a short pause.','<strong>Friday evening</strong>: walk an extra block and let the week settle.','<strong>A new job or team</strong>: an invitation like lunch with someone new helps you settle in.'])]),
  ('Questions people ask', [
   p('<strong>What about remote days?</strong> Without a commute, some invitations may not fit. Swap with [Get a different one], or take a short walk around your block in place of the commute.'),
   p('<strong>I work shifts, so my times are different.</strong> The times are just a guide. Think of “Commute in” as your way to work and “Commute home” as your way back, whenever they are.')]),
  ('The kind of notes people keep', [
   quote(['“Exit 2 is three minutes shorter to the office. How did I not know”','“My manager picked lunch: pho. Unexpected taste”','“Pink sky on the way home. Today in three words: meetings, pho, pink”']),
   p('After a busy week, open the calendar and you’ll see little postmarks between the meetings and deadlines. Small proof that you didn’t only work.')])
 ])

story(slug='story-free.html', cat='A free spirit’s day', cat_idx=None, short='A free spirit’s day', group='type',
 title='A small promise for a day without a set route - Invitations for free spirits | Tiny Post Office',
 h1='A small promise for a day without a set route',
 desc='Morning walks, a new market, checking in with an old friend. Invitations for days without school or a job, at your own pace.',
 lead='Free spirits are people not in school or at a job right now, living at their own pace. You might be taking a breather or getting ready for what’s next. A day without a fixed commute is free, but it also makes it easy for days to blur together.',
 sections=[
  ('What makes them different', [
   p('When days without a commute go on, there are fewer reasons to leave the house, and the line between yesterday and today blurs. Free spirit invitations offer a reason to step outside and one small promise for the day.'),
   p('So many of them involve walking around the neighborhood, shopping for groceries, or checking in on people. Since your time is more flexible, there are a few more “a little brave” ones too: a park you’ve never visited, food from a country you haven’t tried, a dish you’ve never cooked.')]),
  ('Matched to your day', [
   p('Invitations are grouped by when in the day you can do them.'),
   ul(['<strong>Morning walk</strong>: walk your route in reverse, head out 30 minutes early for morning air, visit a nearby park, find a flower or tree in bloom, an unfamiliar bread from a local bakery, photograph a color you like',
       '<strong>Daytime</strong>: get off at a stop you’ve never used, shop at a different market, open a book from an unfamiliar shelf, people-watch from a café window, check in with an old friend, ask a vendor what’s in season, plate one meal with care',
       '<strong>Evening</strong>: add one new street to your evening walk, cook something new, look for the moon or a star, tell family about your day first, write one line about today’s best moment'])]),
  ('How to do it', [
   ol(['<strong>Start with the envelope.</strong> Open it when you get up, and you have a small reason to go out today.',
       '<strong>Set a time.</strong> “On my 3 p.m. walk.” Having a time keeps you from putting it off.',
       '<strong>Take it slow.</strong> Not having to rush is a free spirit’s advantage. Sit in the park longer, take one more lap of the market.',
       '<strong>One line in the evening.</strong> Before bed, press your postmark and write the best moment of the day.'])]),
  ('Making it fit you', [
   ul(['On days your body or mind feels heavy, it’s okay to swap for one you can do at home, like a different morning drink, writing down what you’re curious about, or a one-line note.',
       'Pick new places during the day, where people are around.',
       'An invitation isn’t homework. Even if you miss a day, the calendar waits for you.',
       'When you start school or work, change your type anytime with the button at the top.'])]),
  ('Good days for this one', [
   ul(['<strong>After a few days at home</strong>: invitations like a nearby park or a different market give you a reason to go out.','<strong>When you can’t focus</strong>: ten minutes by a café window or an unfamiliar library shelf shifts your mood.','<strong>When the season changes</strong>: look for one new flower on your morning walk.','<strong>When someone you’ve drifted from comes to mind</strong>: a perfect moment for a quick hello.'])]),
  ('Questions people ask', [
   p('<strong>Why “free spirit”?</strong> Time off is still time, and a day is still a day. We wanted a kinder name for it, someone living at their own pace instead of on a set route.'),
   p('<strong>Can freelancers or stay-at-home parents choose it?</strong> If your days don’t have a set commute, anyone can choose free spirit. If office worker invitations fit better, go with those.')]),
  ('The kind of notes people keep', [
   quote(['“Walked it backwards. There’s a tiny garden at the end of the path”','“The vendor’s tip: clementines are best right now”','“The moon is a fingernail today. Bigger tomorrow?”']),
   p('Days without a fixed schedule start to take on their own faces when you keep a line for each. Looking back, you may find that time was surprisingly solid.')])
 ])

story(slug='story-stamp.html', cat='Postmarks and the calendar', cat_idx=None, short='Postmarks and the calendar', group='tips', date='2026-12-06',
 title='One postmark a day, a month of small memories - How postmarks work | Tiny Post Office',
 h1='One postmark for each day you did it, small memories for each month',
 desc='What a postmark is, how to press one, and how to look back on the calendar. Why Tiny Post Office uses postmarks instead of checkmarks.',
 lead='On days you do your invitation, Tiny Post Office has you press a postmark instead of a checkmark. Those postmarks gather one by one on your calendar. Here’s what a postmark is, and how to press it and look back on it.',
 sections=[
  ('What’s a postmark?', [
   p('A postmark is the date stamp a post office puts on mail. It records when and where a letter was sent. Pull out an old postcard and you’ll see a round stamp over the stamp. That’s a postmark.'),
   p('Tiny Post Office sends a small invitation every morning, so the mark for a day you did it is a postmark, too. A checkmark only says done or not done, but a postmark carries the date. When you open the calendar later, you can remember “I did this that day,” along with when.'),
   p('There’s a small motion when you press the button, the stamp landing with a thump, so it feels like putting a little period at the end of the day.')]),
  ('How to press a postmark', [
   ol(['<strong>Open the invitation.</strong> Open the envelope that arrived in the morning to see today’s invitation.',
       '<strong>I’ll do it.</strong> If you like it, tap [I’ll do it]. An empty “Postmark here” spot appears.',
       '<strong>Done it? Press the postmark.</strong> After you’ve done today’s small thing, tap [Press the postmark] to stamp today’s date.',
       '<strong>Pressed it by mistake?</strong> Undo anytime with [Undo postmark].']),
   p('You can only postmark on the day itself. If you did it yesterday and forgot, you can’t stamp yesterday today. It might feel a bit strict, but that’s what makes each postmark on the calendar a real memory of that day.')]),
  ('Writing your one-line note', [
   p('Under the postmark there’s a space for a one-line note. It saves as you type, with no save button, and it’s fine to leave it empty.'),
   ul(['<strong>One thing you saw for the first time</strong>: a shop on a new street, the taste of something new',
       '<strong>The color or sound of the day</strong>: the sky’s color, a sound on your commute',
       '<strong>One word for how you felt</strong>: proud, a bit shy, surprisingly good']),
   p('One line is shorter than you think, so there’s no need to make it perfect. Toss it off like a quick note, and later that line brings the whole day back.')]),
  ('Reading the calendar', [
   p('Tap [Postmark calendar] at the top to see this month. Days you postmarked turn into tiny stamps, and today has a different outline.'),
   ul(['<strong>Summary at the top</strong>: “Days done” this month and what kind you did most.',
       '<strong>Tap a date</strong>: see that day’s invitation, your note, and the postmark up close.',
       '<strong>Previous and next postmark</strong>: flip through postmarked days with the arrows below, like going through a bundle of letters.',
       '<strong>Last month</strong>: use the arrows above the calendar.'])]),
  ('Blanks aren’t failures', [
   p('Tap a day without a postmark and it simply says “Nothing recorded this day.” No red marks, no “too bad.” We left out streak counters on purpose. Miss one day and a streak drops to zero, and that pressure makes people quit altogether.'),
   p('A blank is just an ordinary day. However many postmarks you have this month, what matters is that each one is a small memory you made on purpose.')]),
  ('Questions people ask', [
   p('<strong>Where are my records saved?</strong> In the browser on the device you’re using, with no sign-up. Clearing browser data clears them too, so to move them, use the “Move my records” link under the calendar.'),
   p('<strong>Can I keep a postmarked day as an image?</strong> Yes. Once you postmark, “today’s card” is made. Save it with [Save card image] or share it to your Instagram story.')]),
  ('The kind of notes people keep', [
   quote(['“Changed exits. There was a waffle stand”','“Magpies, a shutter going up, bus brakes”','“Today’s sky: somewhere between pink and purple”']),
   p('Open the calendar after a month, and each postmark has a line like these. Nothing grand, just a record of little days you made yourself.')])
 ])

story(slug='story-winter.html', cat='Winter invitations', cat_idx=None, short='Winter invitations', group='tips', date='2026-12-06',
 title='It’s okay on cold days too - Invitations for winter | Tiny Post Office',
 h1='It’s okay on cold days too: invitations for winter',
 desc='Invitations you can do indoors, warm drinks to try, and winter skies to watch. Small ways to make cold, short days a little kinder.',
 lead='In winter the days get shorter and we go out less. Going back and forth between home and school or work, days can feel even more alike. Here are invitations you can do without much trouble on cold days, and tips for a slightly kinder winter.',
 sections=[
  ('Why winter days feel more alike', [
   p('Winter mornings are dark, and so is the way home. We huddle up, walk less, and stay inside longer. With less of the outside to see, the days run together.'),
   p('The 75 invitations don’t change with the seasons. But many can be done indoors, or in a moment outside. If today’s invitation doesn’t suit the weather, you can swap it once a day with [Get a different one].')]),
  ('Invitations you can do indoors', [
   p('These don’t require going out. A desk or a couch is enough.'),
   ul(['<strong>Describe your morning mood as weather</strong>: one word, like “sunny” or “a few clouds.”',
       '<strong>Note down a good song you heard</strong>: one from a café or shop counts.',
       '<strong>Write down 3 things you’re curious about</strong>: nothing grand, just things you wonder about.',
       '<strong>Write down one thing you did well</strong>: even something small.',
       '<strong>Take notes in a new color</strong>: just one page.',
       '<strong>Ask about someone else’s day first</strong>: “How was your day?” to family or a friend.',
       '<strong>Take the stairs instead of the elevator</strong>: only as many floors as feels easy. You’ll warm up fast.'])]),
  ('Warm New taste invitations', [
   p('New taste invitations are extra welcome on cold days. A warm cup for your hands or a steaming bowl is all it takes.'),
   ul(['<strong>A tea instead of coffee</strong>: pick a tea you’ve never ordered.',
       '<strong>A different morning drink</strong>: start the day with warm milk or tea.',
       '<strong>Breakfast from a local bakery</strong>: fresh bread smells even better in winter.',
       '<strong>One new snack on the way home</strong>: a small reward, something you’ve never seen.',
       '<strong>Cook something new</strong>: a simple soup is plenty.'])]),
  ('Notice, better in winter', [
   p('With early sunsets, you often catch dusk and city lights on your way home. A chance to see the sky you usually miss.'),
   ul(['<strong>Watch the evening sky change color</strong>: stop for one minute at dusk.',
       '<strong>One photo of sunset or city lights</strong>: look up as soon as you step outside.',
       '<strong>Look for the moon or a star</strong>: on clear nights the moon’s shape is crisp.',
       '<strong>The prettiest color you saw today</strong>: on a gray street, someone’s red scarf can be today’s color.'])]),
  ('Staying safe on cold days', [
   ul(['If it’s snowing or icy, <strong>take a break from New route</strong>. Stick to your usual, cleared main streets.',
       'Do outdoor invitations briefly, on the way somewhere. No need to stay out long on purpose.',
       'Stop to take photos, somewhere without ice.',
       'If you feel a chill coming on, swap the invitation or just rest. A blank is a fine day too.'])]),
  ('How to do it', [
   ol(['<strong>Open the envelope somewhere warm.</strong> Check today’s invitation while getting ready.',
       '<strong>Swap if it doesn’t suit the weather.</strong> [Get a different one] works once a day.',
       '<strong>One line with a warm drink.</strong> Postmark in the evening and write today in a line.',
       '<strong>Open the calendar at the end of the year.</strong> Flip through the postmarks you collected this winter.'])]),
  ('Questions people ask', [
   p('<strong>Are there winter-only invitations?</strong> No. All 75 come regardless of season. That’s why you can swap once a day if one doesn’t fit the weather.'),
   p('<strong>What about days I barely go out?</strong> Jot it down and Say hello have many you can do at home. See them all on <a class="doc__link" href="./events.html">All invitations</a>.')]),
  ('The kind of notes people keep', [
   quote(['“First time trying citron tea. Less sweet than I thought”','“Only 5:30 and the sky is already navy”','“Today’s color: a yellow scarf at the crosswalk”']),
   p('It’s a cold, short season, but collect a line at a time and this winter will be remembered with a face of its own.')])
 ])

story(slug='story-small.html', cat='Keeping it going', cat_idx=None, short='Keeping it going', group='tips', date='2026-12-06',
 title='Just one thing different - How to keep small changes going | Tiny Post Office',
 h1='Just one thing different: how to keep small changes going',
 desc='Why “just one thing” works better than big resolutions, and simple ways to keep going without streaks or pressure.',
 lead='Big resolutions, like New Year’s ones, tend to fade after a few days. That’s why Tiny Post Office says, “Just one thing different from yesterday.” Here are a few ways to keep small changes going without wearing yourself out.',
 sections=[
  ('Why just one thing?', [
   p('Changing a whole day takes a lot of energy. Decide to wake up early, exercise, and read, and if one slips, it feels like you failed at all of it.'),
   p('Change just one thing, and the rest of the day stays as it is. One exit, one menu item, one hello. It takes five to ten minutes, so there’s little pressure, and you still feel like doing it again. Small changes last because they’re small.')]),
  ('You don’t have to do it every day', [
   p('Tiny Post Office has no streak counter and no “You haven’t done it yet today” notifications. An invitation comes every day, but it’s fine to just read it and let it go.'),
   p('There are busy days, tired days, and days you just don’t feel like it. Take a break on those. A blank on the calendar isn’t a failure, just an ordinary day. Come back after a few days off, and that day’s new invitation is waiting in its envelope.')]),
  ('Set a time to open the envelope', [
   p('The easiest way to keep going is to pick one moment to open your invitation, tucking it into a spot that’s already a habit.'),
   ul(['<strong>Student</strong>: on the bus or train to school',
       '<strong>Office worker</strong>: one stop before work, or waiting for the elevator',
       '<strong>Free spirit</strong>: while your morning coffee brews']),
   p('Installing it on your home screen makes it even easier. Choose “Install as an app” in the menu; on iPhone it shows the steps in Safari. One tap on the icon takes you to the post office.')]),
  ('Hard today? Swap it or skip it', [
   p('Sometimes an invitation doesn’t fit today. New route on a rainy day, or Say hello when you’re not feeling social. Swap it once a day with [Get a different one].'),
   p('If the new one is hard too, just let today go. Days you enjoyed doing it are remembered longer than days you forced it.')]),
  ('Look back at the calendar once a month', [
   p('At the end of the month, open the calendar. Flip through your postmarked days with the arrows, and small scenes you’d forgotten come back with their notes.'),
   p('Take a look at “Most done” at the top, too. If you did a lot of Notice, maybe next month you’ll be a little braver on New taste or Say hello days. Small goals of your own.')]),
  ('When your days change, change your type', [
   p('When school lets out, you go on vacation, or you take time off work, your days change shape. Switch between student, office worker, and free spirit anytime with the button at the top, and invitations will match the times and places of your days now.')]),
  ('Questions people ask', [
   p('<strong>Will my records disappear if I don’t visit for a while?</strong> On the same device and browser, they stay. Clearing browser data clears them, so make a “Move my records” link before changing devices.'),
   p('<strong>Can I do more than one a day?</strong> It’s one invitation a day. Having just one lets you give today’s one thing your attention.')]),
  ('The kind of notes people keep', [
   quote(['“Opened it again after a week off. Today: naming clouds”','“Six postmarks this month. More than I thought”','“School’s out, so I switched to free spirit. Morning walk invitations now”']),
   p('How many postmarks you have doesn’t matter. That there were days you did one thing differently is everything Tiny Post Office hopes to leave behind.')])
 ])

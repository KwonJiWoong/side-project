# 우체국 소식(news.html) + 개발자 노트 2편 생성 — gen-stories.py와 같은 틀
import json
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tpl=open(f'{ROOT}/about.html').read()
HEAD=tpl[:tpl.index('  <main id="main"')]; FOOT=tpl[tpl.index('  <!-- 푸터 -->'):]
DATE='2026-12-04'

def head(slug,title,desc,ld):
    assert len(desc)<=80,(slug,len(desc))
    h=HEAD.replace('똑같은 하루에 작은 틈을 내고 싶었어요. 돈이 거의 들지 않고, 재촉하지 않는 작은 편지 이야기.',desc)
    h=h.replace('똑같은 하루에 작은 틈을 내는 이야기 - 만든 이유 | 소소 우체국',title)
    h=h.replace('__SITE_URL__about.html',f'__SITE_URL__{slug}')
    h=h.replace('<!-- SITE_NAV:about -->','<!-- SITE_NAV:news -->')
    return h.replace('  <script type="module" src="/src/static-page.js"></script>','  <script type="module" src="/src/static-page.js"></script>\n  <script type="application/ld+json">\n'+json.dumps(ld,ensure_ascii=False,indent=2)+'\n  </script>')
FOOTER=FOOT.replace('<!-- SITE_FOOTER:about -->','<!-- SITE_FOOTER:news -->')

def p(t): return f'        <p class="doc__text">{t}</p>'
def ul(items): return '        <ul class="doc__list">\n'+'\n'.join(f'          <li class="doc__item">{i}</li>' for i in items)+'\n        </ul>'
def sec(i,h,*b): return f'      <section class="doc__section" aria-labelledby="{i}">\n        <h2 class="doc__heading" id="{i}">{h}</h2>\n'+'\n'.join(b)+'\n      </section>'

NOTES=[
dict(slug='note-invitation.html', short='미션 대신 초대장',
 title='미션 대신 초대장이라고 부른 이유 - 개발자 노트 | 소소 우체국',
 h1='미션 대신 ‘초대장’이라고 부른 이유',
 desc='매일 작은 일을 권하는 서비스에서 미션 · 실패라는 말을 지운 이유. 말 한 단어가 바꾼 화면 이야기.',
 lead='소소 우체국의 첫 이름은 ‘소소한 일상의 이벤트’였어요. 이름은 바뀌었지만 처음부터 지킨 규칙이 하나 있어요. 화면 어디에도 ‘미션’과 ‘실패’라는 말을 쓰지 않는 것이에요. 이 노트는 그 단어 하나를 고르기까지의 이야기예요.',
 sections=[
  ('처음엔 미션이었어요', [
   p('아이디어는 단순했어요. 매일 평소와 조금 다른 행동 하나를 정해 주자. 한 정거장 먼저 내리기, 처음 보는 메뉴 고르기 같은 것들이요. 이런 걸 부르는 말로 가장 먼저 떠오른 건 ‘오늘의 미션’이었어요. 게임이나 운동 앱에서 흔히 보는 말이라 설명이 필요 없었거든요.'),
   p('그런데 시안을 만들어 놓고 보니 마음이 불편했어요. 미션에는 성공과 실패가 따라와요. 성공하면 체크, 못 하면 빈칸. 며칠 빈칸이 이어지면 달력이 나를 혼내는 것처럼 보였어요. 하루에 작은 틈을 내자고 만든 서비스가 또 하나의 할 일 목록이 되는 건 바라던 모습이 아니었어요.')]),
  ('해야 하는 일과 가도 되는 일', [
   p('그래서 단어를 바꾸기로 했어요. 해야 하는 일이 아니라, 가도 되고 안 가도 되는 일. 그렇게 고른 말이 ‘초대장’이에요. 초대장은 받으면 기분이 좋지만, 못 간다고 해서 누가 탓하지 않아요. 다음에 또 오면 되니까요.'),
   p('단어가 정해지자 나머지가 자연스럽게 따라왔어요. 매일 아침 봉투가 하나 도착하고, 열면 초대장이 나와요. 다녀온 날엔 우체국 소인을 꾹 찍어요. 서비스 이름도 그 흐름을 따라 ‘소소 우체국’이 되었어요. 기능은 거의 그대로인데, 말 몇 개를 바꾸니 화면 전체의 온도가 달라졌어요.')]),
  ('화면에서 지운 것들', [
   p('‘탓하지 않기’를 지키려고 일부러 만들지 않은 것들도 있어요.'),
   ul(['<strong>연속 기록 숫자</strong>: “7일 연속!” 같은 숫자는 끊기는 순간 오히려 그만두고 싶게 만들어요. 그래서 달력에는 몇 번 했는지만 담담하게 보여 줘요.',
       '<strong>빨간 빈칸</strong>: 소인을 못 찍은 날은 아무 표시 없이 비워 둬요. 경고 색도, 아쉽다는 문구도 없어요.',
       '<strong>알림 재촉</strong>: “아직 안 하셨네요” 같은 알림은 보내지 않아요. 초대장은 열고 싶을 때 열면 돼요.',
       '<strong>몰아 찍기</strong>: 대신 지나간 날의 소인은 나중에 찍을 수 없어요. 소인이 ‘그날 정말 다녀온 날’로 남아야 다시 꺼내 볼 때 의미가 있으니까요.'])]),
  ('마음이 내키지 않는 날을 위해', [
   p('초대장이 오늘 나와 맞지 않을 때도 있어요. 비가 오거나, 몸이 무겁거나, 그냥 그런 기분이 아닐 때요. 그래서 [다른 초대장 받기]를 하루에 한 번 둘 수 있게 했어요. 한 번으로 정한 이유는, 끝없이 넘기다 보면 고르는 일 자체가 피곤해지기 때문이에요. 최근 7일 안에 받은 초대장은 다시 나오지 않게 해서 같은 게 반복되는 느낌도 줄였어요.'),
   p('이 모든 선택의 기준은 하나였어요. 오늘 못 해도 괜찮고, 내일 또 편지가 온다는 것.')]),
  ('지금도 고민 중인 것', [
   p('말을 고르는 일은 아직 끝나지 않았어요. 초대장 문구를 쓸 때마다 “~하세요” 대신 “~해 볼까요?”로 끝낼지, 얼마나 구체적으로 적을지 매번 고민해요. 너무 막연하면 뭘 해야 할지 모르겠고, 너무 자세하면 또 숙제처럼 느껴지거든요.'),
   p('쓰다가 “이 문장, 해야 할 일처럼 들리나?” 싶으면 다시 고쳐요. 소소 우체국의 편지가 부담 없는 초대로 계속 읽히도록, 앞으로도 단어 하나씩 다듬어 갈게요.')])
 ]),
dict(slug='note-local-save.html', short='가입 없이 기록 지키기',
 title='회원가입 없이 기록을 지키는 법 - 개발자 노트 | 소소 우체국',
 h1='회원가입 없이 기록을 지키는 법',
 desc='가입 없이 이 기기에만 저장하는 이유와, 아이폰 7일 규칙 · 기록 옮기기를 만들며 한 고민을 적었어요.',
 lead='소소 우체국에는 회원가입도 로그인도 없어요. 소인과 한 줄 기록은 지금 쓰는 기기의 브라우저에만 저장돼요. 편한 만큼 걱정도 따라오는 방식이라, 어떻게 기록을 지킬지 오래 고민했어요. 그 과정을 정리해 둬요.',
 sections=[
  ('왜 가입을 받지 않았을까요', [
   p('처음 들어온 사람이 가장 먼저 만나는 화면이 가입 창이면, 많은 사람이 거기서 돌아가요. 하루 5분짜리 작은 초대를 받으려고 이메일과 비밀번호를 만드는 건 너무 큰 문턱이에요.'),
   p('또 하나의 이유는 한 줄 기록이에요. “오늘 처음 본 골목”, “동료에게 건넨 인사” 같은 기록은 작지만 꽤 사적인 이야기예요. 이런 글을 서버에 모아 두지 않으면, 지킬 개인정보 자체가 줄어들어요. 그래서 기록은 기기 안에만 두고, 운영자에게도 보내지 않기로 했어요. 방문 통계를 붙인 뒤에도 한 줄 기록의 내용은 통계로 보내지 않아요.')]),
  ('대신 생긴 걱정', [
   p('기기에만 저장한다는 건, 그 기기가 바뀌거나 브라우저 데이터를 지우면 기록도 사라진다는 뜻이에요. 휴대폰과 컴퓨터의 기록도 서로 따로예요. 가입이 없으니 “다른 데서 로그인하면 돌아와요”라고 말할 수도 없어요.'),
   p('여기에 예상하지 못한 문제가 하나 더 있었어요. 아이폰 · 아이패드의 Safari는 사이트를 7일 동안 열지 않으면, 그 사이트가 기기에 저장한 기록을 지울 수 있어요. 일주일 바빠서 못 열었을 뿐인데 한 달 치 소인이 사라진다면 너무 속상하겠죠.')]),
  ('세 겹으로 지키기', [
   p('그래서 기록을 지키는 방법을 세 가지로 겹쳐 두었어요.'),
   ul(['<strong>홈 화면에 추가 안내</strong>: 아이폰에서 홈 화면에 추가해 앱처럼 쓰면 7일 규칙이 적용되지 않아요. 그래서 첫 소인을 찍은 뒤, 아이폰에서만 홈 화면에 추가하는 방법을 조용히 한 번 알려 줘요. 메뉴의 ‘앱으로 설치하기’에서도 언제든 다시 볼 수 있어요.',
       '<strong>기록 옮기기 링크</strong>: 이벤트 달력 아래에서 지금까지의 기록을 링크 하나로 복사할 수 있어요. 다른 브라우저에서 그 링크를 열면 기록이 옮겨져요. 서버를 거치지 않고 링크 안에 기록이 담기는 방식이에요.',
       '<strong>합치기와 덮어쓰기</strong>: 옮길 곳에 이미 기록이 있으면 두 기록을 합칠지, 새 기록으로 덮을지 직접 골라요. 실수로 한쪽 기록을 날리지 않도록 고르기 전에 무엇이 바뀌는지 먼저 보여 줘요.'])]),
  ('링크에 담는다는 것', [
   p('링크 방식은 간단하지만 조심할 점이 있어요. 링크 안에 한 줄 기록이 그대로 들어 있어서, 누군가에게 보내면 그 사람도 내 기록을 볼 수 있어요. 그래서 복사 버튼 바로 아래에 “다른 사람에게 보내지 말고 나만 열어 주세요”라는 안내를 붙였어요.'),
   p('나만 쓰는 메모장에 붙여 두거나, 나에게 보내는 메시지로 옮겨 두면 가장 안전해요.')]),
  ('앞으로', [
   p('지금 방식이 완벽하다고 생각하지는 않아요. 기기를 바꾸는 날 미리 링크를 만들어 두지 않으면 기록을 잃을 수 있다는 점은 여전히 아쉬워요. 가입 없이도 더 쉽게 기록을 지킬 방법이 있는지 계속 찾아볼게요.'),
   p('그때까지는 이 두 가지만 기억해 주세요. 아이폰이라면 홈 화면에 추가해서 쓰기, 기기를 바꾸기 전에는 기록 옮기기 링크 만들어 두기. 더 궁금한 점은 <a class="doc__link" href="./faq.html">자주 묻는 질문</a>의 기록 · 저장 항목에 모아 두었어요.')])
 ]),
]

for i,n in enumerate(NOTES):
    ld={'@context':'https://schema.org','@type':'Article','headline':n['h1'],'description':n['desc'],'inLanguage':'ko-KR','datePublished':DATE,'dateModified':DATE,
        'mainEntityOfPage':'__SITE_URL__'+n['slug'],'image':'__SITE_URL__images/og-image.png','author':{'@type':'Organization','name':'소소 우체국'},'publisher':{'@type':'Organization','name':'소소 우체국','url':'__SITE_URL__'}}
    secs='\n'.join(sec(f's{j}',h,*b) for j,(h,b) in enumerate(n['sections'],1))
    other=NOTES[1-i]
    cls='story-pager__link story-pager__link--next' if i==0 else 'story-pager__link'
    d='다음 노트' if i==0 else '이전 노트'
    body=f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc story" aria-labelledby="docTitle">
      <nav class="story__crumb" aria-label="현재 위치"><a class="doc__link" href="./news.html">우체국 소식</a> › 개발자 노트</nav>
      <h1 class="doc__title" id="docTitle">{n['h1']}</h1>
      <p class="doc__meta"><time datetime="{DATE}">2026년 12월 4일</time> · 만든 사람</p>
      <p class="doc__lead">{n['lead']}</p>
{secs}

      <nav class="story-pager" aria-label="다른 노트">
        <ul class="story-pager__list">
          <li><a class="{cls}" href="./{other['slug']}"><span class="story-pager__dir">{d}</span>{other['short']}</a></li>
        </ul>
      </nav>

      <a class="btn btn--primary btn--block doc__back" href="./">오늘의 초대장 받으러 가기</a>
    </article>
  </main>

'''
    open(f"{ROOT}/{n['slug']}",'w').write(head(n['slug'],n['title'],n['desc'],ld)+body+FOOTER)

# 목록: 우체국 소식
def card(n): return f'''        <li class="story-card">
          <a class="story-card__link" href="./{n['slug']}">
            <span class="story-card__cat">개발자 노트</span>
            <span class="story-card__title">{n['h1']}</span>
            <span class="story-card__desc">{n['desc']}</span>
          </a>
        </li>'''
ld={'@context':'https://schema.org','@type':'CollectionPage','name':'우체국 소식 | 소소 우체국','inLanguage':'ko-KR','url':'__SITE_URL__news.html',
    'hasPart':[{'@type':'Article','headline':n['h1'],'url':'__SITE_URL__'+n['slug']} for n in NOTES]}
desc='소소 우체국의 업데이트 이력과 개발자 노트. 무엇이 달라졌고, 왜 그렇게 만들었는지 적어 둬요.'
body=f'''  <main id="main" class="main" tabindex="-1">
    <article class="container doc" aria-labelledby="docTitle">
      <h1 class="doc__title" id="docTitle">우체국 소식</h1>
      <p class="doc__lead">소소 우체국이 어떻게 달라지고 있는지 적어 두는 곳이에요. 큰 변화는 업데이트 이력에, 왜 그렇게 만들었는지는 개발자 노트에 남겨요.</p>
      <section class="doc__section" aria-labelledby="nNote">
        <h2 class="doc__heading" id="nNote">개발자 노트</h2>
        <ul class="story-cards">
{chr(10).join(card(n) for n in NOTES)}
        </ul>
      </section>
      <section class="doc__section" aria-labelledby="nLog">
        <h2 class="doc__heading" id="nLog">업데이트 이력</h2>
        <p class="doc__text">새 소식이 위에 있어요. 작은 수정은 따로 적지 않아요.</p>
      <!-- UPDATES_LIST -->
      </section>
      <section class="doc__section" aria-labelledby="nMail">
        <h2 class="doc__heading" id="nMail">바라는 점이 있다면</h2>
        <p class="doc__text">불편한 점이나 있었으면 하는 기능은 <a class="doc__link" href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a>으로 편하게 보내 주세요. 다음 소식에 담을게요.</p>
      </section>
      <a class="btn btn--primary btn--block doc__back" href="./">오늘의 초대장 받으러 가기</a>
    </article>
  </main>

'''
open(f'{ROOT}/news.html','w').write(head('news.html','우체국 소식 - 업데이트 이력 · 개발자 노트 | 소소 우체국',desc,ld)+body+FOOTER)
print('ok')

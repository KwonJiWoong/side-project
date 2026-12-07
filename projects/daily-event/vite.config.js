import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FAQ as FAQ_KO, FAQ_MAIN as FAQ_MAIN_KO, FAQ_GROUPS as FAQ_GROUPS_KO } from './src/data/faq.js';
import { FAQ as FAQ_EN, FAQ_MAIN as FAQ_MAIN_EN, FAQ_GROUPS as FAQ_GROUPS_EN } from './src/data/faq.en.js';
import { SITE } from './src/config.js';
import { NAV } from './src/data/nav.js';
import { UPDATES as UPDATES_KO, updateDate } from './src/data/updates.js';
import { UPDATES as UPDATES_EN, updateDateEn } from './src/data/updates.en.js';
import { tr } from './src/i18n/index.js';
import { menuHtml } from './src/lib/menu.js';
import { footerNavHtml, footerCopy } from './src/lib/footer.js';

/* 페이지 언어: /en/ 아래 페이지는 영어 */
const langOf = (ctx) => ((ctx?.path || ctx?.filename || '').replace(/\\/g, '/').includes('/en/') ? 'en' : 'ko');
const DATA = {
  ko: { FAQ: FAQ_KO, FAQ_MAIN: FAQ_MAIN_KO, FAQ_GROUPS: FAQ_GROUPS_KO, UPDATES: UPDATES_KO, date: updateDate, events: 'public/data/events.json' },
  en: { FAQ: FAQ_EN, FAQ_MAIN: FAQ_MAIN_EN, FAQ_GROUPS: FAQ_GROUPS_EN, UPDATES: UPDATES_EN, date: updateDateEn, events: 'public/data/events.en.json' }
};
/* 같은 페이지의 한국어 · 영어 주소 (hreflang) */
const PAIR_PAGES = new Set(['index', 'guide', 'events', 'faq', 'about', 'privacy', 'stories', 'news', 'story-road', 'story-taste', 'story-look', 'story-talk', 'story-record', 'story-student', 'story-worker', 'story-free', 'story-stamp', 'story-winter', 'story-small', 'note-invitation', 'note-local-save']);
function hreflangHtml(ctx) {
  if (!SITE.url) return '';
  const file = (ctx?.path || '').replace(/^\/(en\/)?/, '').replace(/\.html$/, '') || 'index';
  if (!PAIR_PAGES.has(file)) return '';
  const tail = file === 'index' ? '' : `${file}.html`;
  const ko = `${SITE.url}${tail}`;
  const en = `${SITE.url}en/${tail}`;
  return `<link rel="alternate" hreflang="ko" href="${ko}">\n  <link rel="alternate" hreflang="en" href="${en}">\n  <link rel="alternate" hreflang="x-default" href="${ko}">`;
}

/* index.html에 구조화 데이터(JSON-LD)를 넣고, 주소가 필요한 줄을 채움 */
function seoPlugin() {
  return {
    name: 'daily-event-seo',
    transformIndexHtml(html, ctx) {
      const alt = hreflangHtml(ctx);
      html = html.includes('<!-- HREFLANG -->')
        ? html.replace('<!-- HREFLANG -->', alt)
        : html.replace(/(<link rel="canonical"[^>]*>)/, alt ? `$1\n  ${alt}` : '$1');
      if (!html.includes('<!-- JSON-LD -->')) {
        return SITE.url ? html.replaceAll('__SITE_URL__', SITE.url) : html.split('\n').filter((line) => !line.includes('__SITE_URL__')).join('\n');
      }
      const lang = langOf(ctx);
      const en = lang === 'en';
      const { FAQ_MAIN } = DATA[lang];
      const url = SITE.url ? SITE.url + (en ? 'en/' : '') : '';
      const app = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: en ? 'Tiny Post Office' : SITE.name,
        description: en ? 'A free web app that sends you one small invitation a day: one thing to do a little differently, matched to your day as a student, office worker, or free spirit.' : '학생 · 직장인 · 자유인의 하루에 맞춰, 평소와 조금 다른 행동 하나를 매일 초대장으로 보내 주는 웹 서비스.',
        applicationCategory: 'LifestyleApplication',
        operatingSystem: en ? 'Web browser (iOS, Android, Windows, macOS)' : '웹 브라우저 (iOS, Android, Windows, macOS)',
        inLanguage: lang,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: en ? 'USD' : 'KRW' },
        featureList: en
          ? ['Choose student, office worker, or free spirit', 'One small invitation a day', 'Swap for a different invitation once a day', 'Postmark and a one-line note', 'Monthly postmark calendar', 'No sign-up; records stay on your device']
          : ['학생 · 직장인 · 자유인 유형 고르기', '하루 한 통 이벤트 초대장', '하루 1번 다른 초대장 받기', '완료 소인과 한 줄 기록', '월간 이벤트 달력', '가입 없이 기기에만 기록 저장']
      };
      if (url) {
        app.url = url;
        app.image = url + 'images/og-image.png?v=2';
      }
      const faq = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_MAIN.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      };
      /* 검색 결과에 주소 대신 사이트 이름이 보이도록 */
      const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: en ? 'Tiny Post Office' : SITE.name, alternateName: en ? ['소소 우체국', 'tinyevent'] : ['소소우체국', '소소한 일상의 이벤트', 'tinyevent', 'Tiny Post Office'], inLanguage: lang };
      if (url) site.url = url;
      const ld = `<script type="application/ld+json">\n${JSON.stringify([site, app, faq], null, 2)}\n  </script>`;
      let out = html.replace('<!-- JSON-LD -->', ld);
      /* 주소가 비어 있으면 __SITE_URL__ 이 들어간 줄을 지움 */
      out = SITE.url
        ? out.replaceAll('__SITE_URL__', SITE.url)
        : out.split('\n').filter((line) => !line.includes('__SITE_URL__')).join('\n');
      return out;
    }
  };
}

/* 서비스 워커(sw.js): 빌드 결과 파일 목록으로 미리 담을 파일을 정함 */
function swPlugin() {
  const PUBLIC_KEEP = /^(data\/events(\.en)?\.json|manifest\.webmanifest|favicon\.ico|images\/(favicon\.svg|icon-.*\.png|qr\.svg))$/;
  const walk = (dir, base = '') => readdirSync(dir).flatMap((name) => {
    const rel = base ? `${base}/${name}` : name;
    return statSync(resolve(dir, name)).isDirectory() ? walk(resolve(dir, name), rel) : [rel];
  });
  return {
    name: 'daily-event-sw',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const built = Object.keys(bundle).filter((f) => f.startsWith('assets/') || ['index.html', 'guide.html', 'events.html', 'about.html', 'faq.html', 'privacy.html', 'en/index.html'].includes(f));
        const pub = walk(resolve(import.meta.dirname, 'public')).filter((f) => PUBLIC_KEEP.test(f));
        const files = ['./', ...[...built, ...pub].sort().map((f) => `./${f}`)];
        const hash = createHash('sha256');
        built.sort().forEach((f) => { const b = bundle[f]; hash.update(f); hash.update(b.type === 'chunk' ? b.code : String(b.source)); });
        pub.forEach((f) => hash.update(readFileSync(resolve(import.meta.dirname, 'public', f))));
        const source = readFileSync(resolve(import.meta.dirname, 'src/sw-template.js'), 'utf-8')
          .replace('__VERSION__', hash.digest('hex').slice(0, 10))
          .replace('__FILES__', JSON.stringify(files, null, 2));
        this.emitFile({ type: 'asset', fileName: 'sw.js', source });
      }
    }
  };
}

/* index.html: 서비스 소개와 자주 묻는 질문을 HTML로 미리 넣음 (검색 · 광고 검토 봇이 자바스크립트 없이도 읽도록) */
function siteInfoPlugin() {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return {
    name: 'daily-event-site-info',
    transformIndexHtml(html, ctx) {
      if (!html.includes('<!-- SITE_INFO -->')) return html;
      const lang = langOf(ctx);
      const { FAQ, FAQ_MAIN } = DATA[lang];
      if (lang === 'en') return html.replace('<!-- SITE_INFO -->', siteInfoEn(FAQ, FAQ_MAIN, esc));
      const faq = FAQ_MAIN.map((item) => `          <details class="faq__item">
            <summary class="faq__q">${esc(item.q)}</summary>
            <p class="faq__a">${esc(item.a)}</p>
          </details>`).join('\n');
      const block = `<aside class="site-info" aria-label="서비스 소개와 자주 묻는 질문">
    <div class="container site-info__inner">
${recentNewsHtml('ko')}
      <section class="site-info__about" aria-labelledby="aboutTitle">
        <div class="site-info__head">
          <h2 class="site-info__title" id="aboutTitle">소소 우체국은 이런 곳이에요</h2>
          <div class="site-info__body">
            <p class="site-info__text">소소 우체국은 반복되는 하루에 작은 변화를 건네는 무료 웹 서비스예요. 학생 · 직장인 · 자유인 중에서 내 하루를 고르면, 매일 5~10분이면 할 수 있는 작은 이벤트가 초대장 한 통으로 도착해요. 한 정거장 먼저 내려 걷기, 처음 보는 메뉴 골라 보기, 퇴근길 노을 한 장 찍기처럼 돈이 거의 들지 않는 일들이에요.</p>
            <p class="site-info__text">해낸 날엔 완료 소인을 찍고 30자 한 줄 기록을 남길 수 있어요. 소인은 이벤트 달력에 차곡차곡 모여, 한 달을 다시 꺼내 보는 작은 추억이 돼요. 가입이나 설치 없이 쓰고, 기록은 이용자 기기에만 저장돼요.</p>
          </div>
        </div>
      </section>
      <section class="faq" aria-labelledby="faqTitle">
        <h2 class="faq__title" id="faqTitle">자주 묻는 질문</h2>
        <div class="faq__list">
${faq}
        </div>
        <a class="faq__more" href="./faq.html"><span class="faq__more-text">질문 ${FAQ.length}가지 모두 보기</span><span class="faq__more-sub">기록 · 설치 · 비용까지 자세히</span></a>
      </section>
    </div>
  </aside>`;
      return html.replace('<!-- SITE_INFO -->', block);
    }
  };
}

/* 영어 첫 화면의 소개 · 질문 */
function siteInfoEn(FAQ, FAQ_MAIN, esc) {
  const faq = FAQ_MAIN.map((item) => `          <details class="faq__item">
            <summary class="faq__q">${esc(item.q)}</summary>
            <p class="faq__a">${esc(item.a)}</p>
          </details>`).join('\n');
  return `<aside class="site-info" aria-label="About the service and FAQ">
    <div class="container site-info__inner">
${recentNewsHtml('en')}
      <section class="site-info__about" aria-labelledby="aboutTitle">
        <div class="site-info__head">
          <h2 class="site-info__title" id="aboutTitle">What is Tiny Post Office?</h2>
          <div class="site-info__body">
            <p class="site-info__text">Tiny Post Office is a free web app that brings one small change to days that feel the same. Choose whether your days look like a student’s, an office worker’s, or a free spirit’s, and each day a little invitation arrives: something that takes five to ten minutes. Get off one stop early and walk, try a menu item you’ve never ordered, take one photo of the sunset on your way home. Things that cost next to nothing.</p>
            <p class="site-info__text">When you’ve done it, press a postmark and leave a one-line note. Your postmarks gather on a monthly calendar, a small collection of days you did one thing differently. No sign-up or download, and your records stay only on your device.</p>
          </div>
        </div>
      </section>
      <section class="faq" aria-labelledby="faqTitle">
        <h2 class="faq__title" id="faqTitle">FAQ</h2>
        <div class="faq__list">
${faq}
        </div>
        <a class="faq__more" href="./faq.html"><span class="faq__more-text">See all ${FAQ.length} questions</span><span class="faq__more-sub">Records, installing, cost and more</span></a>
      </section>
    </div>
  </aside>`;
}

/* 우체국 소식: 메인 '최근 소식' 한 줄 + news.html 업데이트 이력 (src/data/updates.js) */
const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function recentNewsHtml(lang) {
  const day = DATA[lang].UPDATES[0];
  const item = day.items[0];
  return `      <a class="news-line" href="./news.html">
        <span class="news-line__tag">${tr(lang, '최근 소식')}</span>
        <span class="news-line__text"><time class="news-line__date" datetime="${day.date}">${DATA[lang].date(day.date)}</time> ${escHtml(item.text.split('. ')[0].replace(/\.$/, ''))}</span>
        <span class="news-line__go" aria-hidden="true">→</span>
      </a>`;
}
function newsPagePlugin() {
  return {
    name: 'daily-event-news-page',
    transformIndexHtml(html, ctx) {
      if (!html.includes('<!-- UPDATES_LIST -->')) return html;
      const { UPDATES, date: updateDate } = DATA[langOf(ctx)];
      const days = UPDATES.map((day) => {
        const items = day.items.map((it) => `            <li class="updates__item">${escHtml(it.text)}${it.href ? ` <a class="doc__link" href="${it.href}">${it.link} →</a>` : ''}</li>`).join('\n');
        return `        <li class="updates__day">
          <h3 class="updates__date"><time datetime="${day.date}">${updateDate(day.date)}</time></h3>
          <ul class="updates__list">
${items}
          </ul>
        </li>`;
      }).join('\n');
      return html.replace('<!-- UPDATES_LIST -->', `<ol class="updates">\n${days}\n      </ol>`);
    }
  };
}

/* 글 페이지 헤더: <!-- SITE_NAV:페이지id --> 자리에 PC 메뉴 탭을 넣음 (모바일에서는 숨김) */
function siteNavPlugin() {
  return {
    name: 'daily-event-site-nav',
    transformIndexHtml(html, ctx) {
      const lang = langOf(ctx);
      const f = html.match(/<!-- SITE_FOOTER:(\w+) -->/);
      if (f) html = html.replace(f[0], `${footerNavHtml(f[1], lang)}\n      ${footerCopy(lang)}`);
      const m = html.match(/<!-- SITE_NAV:(\w+) -->/);
      if (!m) return html;
      const items = NAV.map((item) => `          <li class="tabs__item"><a class="tabs__btn" href="${item.href}"${item.id === m[1] ? ' aria-current="page"' : ''}>${tr(lang, item.label)}</a></li>`).join('\n');
      return html.replace(m[0], `<nav class="tabs tabs--desk site-nav" aria-label="${tr(lang, '주요 메뉴')}">
        <ul class="tabs__list">
${items}
        </ul>
      </nav>
      <div class="menu-root">
${menuHtml(m[1], lang)}
      </div>`);
    }
  };
}

/* faq.html: src/data/faq.js로 질문 전체(짧은 답 + 자세히)와 FAQPage JSON-LD를 채움 */
function faqPagePlugin() {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return {
    name: 'daily-event-faq-page',
    transformIndexHtml(html, ctx) {
      if (!html.includes('<!-- FAQ_PAGE -->')) return html;
      const lang = langOf(ctx);
      const { FAQ, FAQ_GROUPS } = DATA[lang];
      const nav = FAQ_GROUPS.map((g) => `          <li><a class="faq-nav__link" href="#${g.id}">${esc(g.label)} <span class="faq-nav__count">${FAQ.filter((f) => f.group === g.id).length}</span></a></li>`).join('\n');
      const sections = FAQ_GROUPS.map((g) => {
        const items = FAQ.filter((f) => f.group === g.id).map((f) => `          <details class="faq__item" id="${f.id}">
            <summary class="faq__q">${esc(f.q)}</summary>
            <div class="faq__a">
              <p>${esc(f.a)}</p>
${(f.more || []).map((m) => `              <p>${esc(m)}</p>`).join('\n')}
            </div>
          </details>`).join('\n');
        return `      <section class="doc__section faq-group" id="${g.id}" aria-labelledby="${g.id}Title">
        <h2 class="doc__heading" id="${g.id}Title">${esc(g.label)}</h2>
        <div class="faq__list">
${items}
        </div>
      </section>`;
      }).join('\n\n');
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: [f.a, ...(f.more || [])].join(' ') }
        }))
      };
      return html
        .replace('<!-- FAQ_NAV -->', `<nav class="faq-nav" aria-label="${lang === 'en' ? 'Question topics' : '질문 분류'}">
        <ul class="faq-nav__list">
${nav}
        </ul>
      </nav>`)
        .replace('<!-- FAQ_PAGE -->', sections)
        .replace('<!-- FAQ_LD -->', `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n  </script>`)
        .replaceAll('<!-- FAQ_COUNT -->', String(FAQ.length));
    }
  };
}

/* events.html: public/data/events.json으로 이벤트 목록을 글로 채움 (검색·광고 검토용) */
function eventsPagePlugin() {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const GENERIC = { morning: '아침', day: '낮', evening: '저녁' };
  /* 갈래마다 한 줄 소개 (검색에 쓰일 말을 자연스럽게) */
  /* 갈래별 읽을거리 페이지 */
  const STORY = { '길 바꾸기': 'story-road.html', '먹어보기': 'story-taste.html', '관찰하기': 'story-look.html', '말 걸기': 'story-talk.html', '기록하기': 'story-record.html' };
  const INTRO = {
    '길 바꾸기': '매일 같은 출근길 · 등굣길이 지겨울 때. 한 정거장 먼저 내려 걷기, 처음 보는 골목으로 돌아가기 같은 작은 모험이에요.',
    '먹어보기': '늘 먹던 점심 메뉴 대신 한 번도 안 먹어 본 것 하나. 돈이 거의 들지 않는 소확행이에요.',
    '관찰하기': '무심코 지나치던 간판, 하늘, 꽃을 한 번 더 바라보기. 익숙한 산책길이 새로워지는 시간이에요.',
    '말 걸기': '먼저 건네는 인사, 동료에게 짧은 감사, 단골 가게 사장님께 한마디. 살짝 용기가 필요하지만 하루가 따뜻해져요.',
    '기록하기': '퇴근길 노을 한 장, 오늘 좋았던 순간 한 줄. 혼자서도 해 볼 만한 작은 기록이에요.'
  };
  const GENERIC_EN = { morning: 'Morning', day: 'Daytime', evening: 'Evening' };
  const INTRO_EN = {
    '길 바꾸기': 'For when the same commute or walk to school gets old. Small adventures like getting off one stop early or taking a street you’ve never turned down.',
    '먹어보기': 'Instead of the usual lunch, one thing you’ve never tried. A little joy that costs next to nothing.',
    '관찰하기': 'Taking a second look at signs, the sky, and flowers you usually walk past. A familiar route starts to feel new.',
    '말 걸기': 'Saying hello first, a short thank-you to a coworker, a word with the owner of your regular spot. It takes a little courage, but it warms the day.',
    '기록하기': 'One photo of the sunset on your way home, one line about a good moment today. Small records you can keep on your own.'
  };
  return {
    name: 'daily-event-events-page',
    transformIndexHtml(html, ctx) {
      if (!html.includes('<!-- EVENTS_LIST -->')) return html;
      const lang = langOf(ctx);
      const en = lang === 'en';
      const T = (s) => tr(lang, s);
      const generic = en ? GENERIC_EN : GENERIC;
      const intro = en ? INTRO_EN : INTRO;
      const data = JSON.parse(readFileSync(resolve(import.meta.dirname, DATA[lang].events), 'utf-8'));
      const { events, meta } = data;
      const sections = meta.categories.map((cat, i) => {
        const items = events.filter((e) => e.category === cat).map((e) => {
          const all = e.types.length === Object.keys(meta.types).length;
          const who = all ? (en ? 'Any day' : '모든 하루') : e.types.map((t) => meta.types[t]).join(' · ');
          const when = all ? generic[e.slot] : meta.slots[e.types[0]][e.slot];
          return `          <li class="event-list__item">
            <h3 class="event-list__title">${esc(e.title)}</h3>
            <p class="event-list__desc">${esc(e.desc)}</p>
            <p class="event-list__tags"><span class="event-list__tag">${esc(who)}</span><span class="event-list__tag">${esc(when)}</span><span class="event-list__tag">${esc(T(e.level))}</span></p>
          </li>`;
        }).join('\n');
        const count = events.filter((e) => e.category === cat).length;
        return `      <section class="doc__section" aria-labelledby="cat${i}">
        <h2 class="doc__heading" id="cat${i}">${esc(T(cat))} <span class="doc__count">${en ? count : `${count}가지`}</span></h2>
${intro[cat] ? `        <p class="doc__text event-list__intro">${esc(intro[cat])}</p>\n` : ''}${STORY[cat] ? `        <p class="doc__text event-list__story"><a class="doc__link" href="./${STORY[cat]}">${en ? `Read the story behind ${esc(T(cat))} →` : `${esc(cat)} 이야기 읽기 →`}</a></p>\n` : ''}        <ul class="event-list">
${items}
        </ul>
      </section>`;
      }).join('\n\n');
      return html.replace('<!-- EVENTS_LIST -->', sections).replace('<!-- EVENTS_COUNT -->', String(events.length));
    }
  };
}

/* 404.html은 아무 주소에서나 열리므로 css · 그림 경로를 맨 위(/) 기준으로 바꿈 */
function notFoundPathPlugin() {
  return {
    name: 'daily-event-404-path',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['404.html'];
        if (page) page.source = String(page.source).replaceAll('"./', '"/');
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), swPlugin(), siteInfoPlugin(), siteNavPlugin(), faqPagePlugin(), eventsPagePlugin(), newsPagePlugin(), seoPlugin(), notFoundPathPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        enMain: resolve(import.meta.dirname, 'en/index.html'),
        en_guide: resolve(import.meta.dirname, 'en/guide.html'),
        en_events: resolve(import.meta.dirname, 'en/events.html'),
        en_about: resolve(import.meta.dirname, 'en/about.html'),
        en_faq: resolve(import.meta.dirname, 'en/faq.html'),
        en_privacy: resolve(import.meta.dirname, 'en/privacy.html'),
        en_stories: resolve(import.meta.dirname, 'en/stories.html'),
        en_news: resolve(import.meta.dirname, 'en/news.html'),
        en_story_road: resolve(import.meta.dirname, 'en/story-road.html'),
        en_story_taste: resolve(import.meta.dirname, 'en/story-taste.html'),
        en_story_look: resolve(import.meta.dirname, 'en/story-look.html'),
        en_story_talk: resolve(import.meta.dirname, 'en/story-talk.html'),
        en_story_record: resolve(import.meta.dirname, 'en/story-record.html'),
        en_story_student: resolve(import.meta.dirname, 'en/story-student.html'),
        en_story_worker: resolve(import.meta.dirname, 'en/story-worker.html'),
        en_story_free: resolve(import.meta.dirname, 'en/story-free.html'),
        en_story_stamp: resolve(import.meta.dirname, 'en/story-stamp.html'),
        en_story_winter: resolve(import.meta.dirname, 'en/story-winter.html'),
        en_story_small: resolve(import.meta.dirname, 'en/story-small.html'),
        en_note_invitation: resolve(import.meta.dirname, 'en/note-invitation.html'),
        en_note_local_save: resolve(import.meta.dirname, 'en/note-local-save.html'),
        privacy: resolve(import.meta.dirname, 'privacy.html'),
        guide: resolve(import.meta.dirname, 'guide.html'),
        events: resolve(import.meta.dirname, 'events.html'),
        about: resolve(import.meta.dirname, 'about.html'),
        faq: resolve(import.meta.dirname, 'faq.html'),
        stories: resolve(import.meta.dirname, 'stories.html'),
        storyRoad: resolve(import.meta.dirname, 'story-road.html'),
        storyTaste: resolve(import.meta.dirname, 'story-taste.html'),
        storyLook: resolve(import.meta.dirname, 'story-look.html'),
        storyTalk: resolve(import.meta.dirname, 'story-talk.html'),
        storyRecord: resolve(import.meta.dirname, 'story-record.html'),
        storyStudent: resolve(import.meta.dirname, 'story-student.html'),
        storyWorker: resolve(import.meta.dirname, 'story-worker.html'),
        storyFree: resolve(import.meta.dirname, 'story-free.html'),
        storyStamp: resolve(import.meta.dirname, 'story-stamp.html'),
        storyWinter: resolve(import.meta.dirname, 'story-winter.html'),
        storySmall: resolve(import.meta.dirname, 'story-small.html'),
        news: resolve(import.meta.dirname, 'news.html'),
        noteInvitation: resolve(import.meta.dirname, 'note-invitation.html'),
        noteLocalSave: resolve(import.meta.dirname, 'note-local-save.html'),
        notfound: resolve(import.meta.dirname, '404.html')
      }
    }
  }
});

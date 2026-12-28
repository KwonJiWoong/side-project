/* shop.json → 가게 페이지 HTML */
import { SITE, API_BASE, THEMES } from './shop-config.mjs';

export const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // 표는 월요일부터

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* 글 속의 줄바꿈과 **굵게**만 허용 */
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
const plain = (s) => s.replace(/\s*\n\s*/g, ' ');
const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const embed = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

/* "11:30-15:00" → [690, 900] */
export const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const toRanges = (list) => (list || []).map((r) => r.split('-').map(toMin));
function timeText(min) {
  if (min === 1440) return '밤 12시';
  const h = Math.floor(min / 60);
  const m = min % 60;
  const h12 = h % 12 || 12;
  return `${h < 12 ? '오전' : '오후'} ${m ? `${h12}:${String(m).padStart(2, '0')}` : `${h12}시`}`;
}
const span = ([a, b]) => `<span class="hours__time">${timeText(a)} ~ ${timeText(b)}</span>`;

/* 영업시간 표 + 쉬는 시간·마지막 주문 안내를 hours 하나에서 만든다 */
function hoursInfo(shop) {
  const hours = DAYS.map((d) => toRanges(shop.hours[d]));
  const open = hours.filter((r) => r.length);
  const breaks = open.map((r) => (r.length === 2 ? span([r[0][1], r[1][0]]) : r.length > 2 ? '여러 번' : ''));
  const same = new Set(breaks).size === 1 && breaks[0] !== '여러 번';
  const text = (r) => (!r.length ? '쉬는 날' : same ? span([r[0][0], r[r.length - 1][1]]) : r.map(span).join('<br>'));
  const groups = [];
  WEEK.forEach((d) => {
    const t = text(hours[d]);
    const g = groups[groups.length - 1];
    if (g && g.text === t) g.days.push(d); else groups.push({ days: [d], text: t });
  });
  const label = (days) => (days.length === 1 ? `${DAYS[days[0]]}요일` : days.length === 2 ? `${DAYS[days[0]]} · ${DAYS[days[1]]}` : `${DAYS[days[0]]} ~ ${DAYS[days[days.length - 1]]}`);
  const rows = groups.map((g) => `          <tr data-days="${g.days.join(' ')}"><th scope="row">${label(g.days)}</th><td>${g.text}</td></tr>`).join('\n');
  const notes = [];
  if (same && breaks[0]) notes.push(`쉬는 시간: 매일 ${breaks[0]}`);
  const last = shop.lastOrderMinutes;
  if (last) notes.push(`마지막 주문은 문 닫기 ${last % 60 ? `${last}분` : `${last / 60}시간`} 전까지 받아요.`);
  return { hours, rows, note: notes.join(' · ') };
}

const price = (p) => (typeof p === 'number' ? `${p.toLocaleString('ko-KR')}원` : esc(p));

/* 가격마다 이름표: 메뉴 이름, 크기가 있으면 "이름|소" (사장님이 바꾼 가격을 이 이름표로 찾아 넣는다) */
export const priceKey = (m, z) => (z ? `${m.name}|${z.label}` : m.name);
const priceSpan = (m, z) => `<span data-price="${esc(priceKey(m, z))}">${price((z || m).price)}</span>`;
const priceTag = (m) => (m.sizes ? `${esc(m.sizes[0].label)} ${priceSpan(m, m.sizes[0])}부터` : priceSpan(m));
/* 숫자 가격만 모은 목록 (관리 화면의 가격 바꾸기가 읽음) */
const priceList = (menu) => menu.categories.flatMap((c) => c.items.filter((m) => !m.trial).flatMap((m) => (m.sizes || [null])
  .map((z) => ({ key: priceKey(m, z), group: c.name, name: m.name, ...(z ? { size: z.label } : {}), price: (z || m).price }))))
  .filter((p) => Number.isInteger(p.price));
const allItems = (menu) => menu.categories.flatMap((c) => c.items);

/* 많이 찾는 메뉴: 사진 카드 */
function featuredHtml(shop) {
  const { menu, trial } = shop;
  if (!menu.featured || !menu.featured.length) return '';
  const find = (name) => allItems(menu).find((m) => m.name === name);
  const swap = trial && trial.fresh && trial.fresh.replaces;
  const card = (m, attr = '') => `        <li class="featured__item"${attr}>
          <img class="featured__img" src="${esc(m.image)}" alt="" width="400" height="300" loading="lazy">
          <p class="featured__name">${esc(m.name)}${m.badge ? ` <span class="badge">${esc(m.badge)}</span>` : ''}</p>
          <p class="featured__price">${priceTag(m)}</p>
        </li>`;
  const cards = menu.featured.map((name) => card(find(name), name === swap ? ' data-fresh-out' : ''));
  if (swap) cards.push(card(find(trial.fresh.name), ' data-fresh hidden'));
  return `    <!-- 많이 찾는 메뉴 -->
    <section class="section section--featured" aria-labelledby="featured-title">
      <div class="section__inner">
        <h2 class="section__title" id="featured-title">많이 찾는 메뉴</h2>
        <ul class="featured">
${cards.join('\n')}
        </ul>
${shop.photoNote ? `        <p class="section__note">${esc(shop.photoNote)}</p>\n` : ''}      </div>
    </section>

`;
}

/* 메뉴판형(menu.layout: "board"): 사진 메뉴는 왼쪽 사진, 오른쪽 이름과 가격 */
function dishHtml(m, badge, desc) {
  const prices = m.sizes
    ? `<dl class="dish__sizes">${m.sizes.map((z) => `<div class="dish__row"><dt>${esc(z.label)}</dt><dd>${priceSpan(m, z)}</dd></div>`).join('')}</dl>`
    : `<p class="dish__price">${priceTag(m)}</p>`;
  return `              <li class="dish"><img class="dish__img" src="${esc(m.image)}" alt="" width="240" height="240"><div class="dish__body"><p class="dish__name">${esc(m.name)}${badge}</p>${desc}${prices}</div></li>`;
}

function menuHtml(shop) {
  const { menu } = shop;
  const board = menu.layout === 'board';
  const withPhoto = !menu.featured; // 많이 찾는 메뉴에 사진이 있으면 목록은 글자만
  const groups = menu.categories.map((c) => {
    const photos = withPhoto && c.items.some((x) => x.image);
    return `          <div class="menu-group">
            <h3 class="menu-group__name${board ? ' sr-only' : ''}">${esc(c.name)}</h3>
            <ul class="menu-list">
${c.items.map((m) => {
    const img = photos && m.image ? `<img class="menu-item__img" src="${esc(m.image)}" alt="" width="120" height="120" loading="lazy">` : '';
    const badge = m.badge ? ` <span class="badge">${esc(m.badge)}</span>` : '';
    const desc = m.desc ? `<p class="menu-item__desc">${rich(m.desc)}</p>` : '';
    if (board && m.image) return dishHtml(m, badge, desc);
    // 소·중·대처럼 크기별 가격이 있는 메뉴는 한 줄에 나란히
    if (m.sizes) {
      const sizes = m.sizes.map((z) => `<div class="sizes__row"><dt>${esc(z.label)}</dt><dd>${priceSpan(m, z)}</dd></div>`).join('');
      return `              <li class="menu-item menu-item--text menu-item--sizes"><p class="menu-item__name">${esc(m.name)}${badge}</p>${desc}<dl class="sizes">${sizes}</dl></li>`;
    }
    return `              <li class="menu-item${photos ? '' : ' menu-item--text'}"${m.trial ? ' data-fresh hidden' : ''}>${img}<p class="menu-item__name">${esc(m.name)}${badge}</p>${desc}<p class="menu-item__price">${priceTag(m)}</p></li>`;
  }).join('\n')}
            </ul>
          </div>`;
  }).join('\n');
  return `    <!-- 메뉴 -->
    <section class="section section--menu" aria-labelledby="menu-title">
      <div class="section__inner">
        <div class="menu-board${board ? ' menu-board--photo' : ''}">
          <h2 class="section__title" id="menu-title">${esc(menu.title || (menu.featured ? '전체 메뉴' : '메뉴'))}</h2>
${groups}
        </div>
${menu.photo ? `        <img class="menu-photo" src="${esc(menu.photo.src)}" alt="${esc(menu.photo.alt)}" width="1200" height="675" loading="lazy">\n` : ''}${menu.note ? `        <p class="section__note">${rich(menu.note)}</p>\n` : ''}${board && shop.photoNote ? `        <p class="section__note">${esc(shop.photoNote)}</p>\n` : ''}      </div>
    </section>

`;
}

/* 조사 고르기: 받침이 있으면 을, 없으면 를 */
const eul = (word) => { const c = word.charCodeAt(word.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? '을' : '를'; };

/* 사장님 체험하기 (예시 가게에만) */
function trialHtml(shop) {
  const { trial, menu } = shop;
  if (!trial) return '';
  const btns = [`<button class="trial__btn" type="button" data-trial="closed" data-message="${esc(trial.closedMessage || '가게 사정이 있어요.')}"><strong>오늘 갑자기 쉬어요</strong><span class="trial__how">직접 입력</span></button>`];
  if (trial.price) btns.push(`<button class="trial__btn" type="button" data-trial="price" data-name="${esc(trial.price.name)}" data-to="${price(trial.price.to)}"><strong>${esc(trial.price.name)}${eul(trial.price.name)} ${price(trial.price.to)}으로</strong><span class="trial__how">직접 입력</span></button>`);
  if (trial.fresh) btns.push(`<button class="trial__btn" type="button" data-trial="fresh" data-name="${esc(trial.fresh.name)}"><strong>${esc(trial.fresh.label)}</strong><span class="trial__how">카톡 한 통</span></button>`);
  return `
  <!-- 사장님 체험하기 -->
  <dialog class="trial" id="trial" aria-labelledby="trial-title">
    <div class="trial__body">
    <div class="trial__head">
      <h2 class="trial__title" id="trial-title">사장님이라면 눌러 보세요</h2>
      <button class="trial__close" type="button" data-trial-close>닫기</button>
    </div>
    <ul class="trial__list">
${btns.map((b) => `      <li>${b}</li>`).join('\n')}
    </ul>
    <button class="trial__reset" type="button" data-trial="reset">처음 화면으로 되돌리기</button>
    </div>
  </dialog>
  <div class="trial-toast" id="trial-toast" role="status" hidden>
    <p><strong>손님 화면이 바뀌었어요.</strong><br><span class="trial-toast__how"></span></p>
    <button class="trial-toast__btn" type="button" data-trial-open>더 해 보기</button>
  </div>
`;
}

function heroHtml(shop, art) {
  const { hero } = shop;
  const status = `<p class="status" id="open-status" aria-live="polite">
        ${icon('clock')}
        <span class="status__text">영업 정보를 확인하는 중이에요</span>
      </p>`;
  const name = `<h1 class="hero__name">${rich(hero.title || shop.name)}</h1>`;
  const text = `<p class="hero__desc">${rich(hero.desc)}</p>${hero.hand ? `\n        <p class="hero__hand">${rich(hero.hand)}</p>` : ''}`;
  if (shop.theme === 'paper') {
    return `  <header class="hero">
    <div class="hero__inner">
      ${name}
      <div class="hero__text">
        ${hero.seal ? `<p class="seal" aria-hidden="true">${esc(hero.seal)}</p>\n        ` : ''}${text}
        ${status}
      </div>
${hero.photo ? `      <img class="hero__photo" src="${esc(hero.photo.src)}" alt="${esc(hero.photo.alt)}" width="1080" height="1350">\n` : ''}    </div>
  </header>`;
  }
  return `  <header class="hero${hero.photo ? '' : ' hero--plain'}">
${hero.photo ? `    <img class="hero__bg" src="${esc(hero.photo.src)}" alt="${esc(hero.photo.alt || '')}" width="1200" height="900">\n` : ''}    <div class="hero__inner">
      <div class="hero__head">
        ${name}
${art ? `        ${art.trim().replace(/\n/g, '\n        ')}\n` : ''}      </div>
      ${text}
      ${status}
    </div>
  </header>`;
}

function structuredData(shop, hours, url, image) {
  const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return {
    '@context': 'https://schema.org',
    '@type': shop.type === 'cafe' ? 'CafeOrCoffeeShop' : 'Restaurant',
    name: shop.name,
    url,
    image,
    telephone: shop.phone,
    address: { '@type': 'PostalAddress', streetAddress: shop.place.address, addressCountry: 'KR' },
    openingHoursSpecification: hours.flatMap((r, d) => r.map(([a, b]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS_EN[d], opens: hm(a), closes: b === 1440 ? '23:59' : hm(b) }))),
  };
}

/* art: 첫 화면에 넣는 그림(SVG 글자), icons: 아이콘 모음 */
export function renderShop(shop, { path, icons, art }) {
  const theme = THEMES[shop.theme];
  const url = `${SITE}/${path}/`;
  const { hours, rows, note } = hoursInfo(shop);
  const { links = {}, reserve, place } = shop;
  const d = shop.demo ? ' data-demo' : '';
  const out = shop.demo ? d : ' target="_blank" rel="noopener"';
  const tel = `tel:${shop.phone}`;
  const kind = shop.type === 'cafe' ? '카페' : '식당';
  const title = shop.demo ? `${shop.name} | 골목페이지 예시 페이지` : `${shop.name} | 메뉴·영업시간·오시는 길`;
  const desc = `${shop.name}의 메뉴·가격, 영업시간, ${reserve ? '예약과 ' : ''}오시는 길을 한 장에서 확인하세요.${shop.demo ? ' (골목페이지 예시 페이지 · 가상 가게)' : ''}`;
  const image = shop.shareImage ? url + shop.shareImage : `${SITE}/images/og.jpg`;

  const demoBar = shop.demo ? `  <!-- 예시 안내 -->
  <aside class="demo-bar" aria-label="예시 페이지 안내">
    <p class="demo-bar__text">예시 가게예요</p>
${shop.trial ? '    <button class="demo-bar__btn" type="button" aria-haspopup="dialog" data-trial-open>사장님 체험하기</button>\n' : ''}  </aside>

` : '';

  const notice = shop.notice ? `    <!-- 가게 소식 -->
    <section class="section section--notice" aria-labelledby="notice-title">
      <div class="section__inner">
        <div class="notice">
          <h2 class="notice__title" id="notice-title">
            ${icon('bell')}가게 소식
          </h2>
          <p>${rich(shop.notice)}</p>
        </div>
      </div>
    </section>

` : '';

  const { callout } = shop;
  const calloutHtml = callout ? `    <!-- 포장·단체 같은 안내 -->
    <section class="section section--callout" aria-labelledby="callout-title">
      <div class="section__inner">
        <h2 class="section__title" id="callout-title">${esc(callout.title)}</h2>
        <p class="callout__text">${rich(callout.text)}</p>
        <a class="btn btn--main callout__btn" href="${esc(tel)}"${d}>
          ${icon('phone')}${esc(callout.label || '전화하기')}
        </a>
      </div>
    </section>

` : '';

  const reserveHtml = reserve ? `    <!-- 예약 -->
    <section class="section section--reserve" aria-labelledby="reserve-title">
      <div class="section__inner">
      <div class="reserve">
      <h2 class="section__title" id="reserve-title">예약</h2>
      <p class="reserve__lead">${rich(reserve.lead)}</p>
${reserve.rules && reserve.rules.length ? `      <ul class="reserve__list">
${reserve.rules.map((r) => `        <li>${icon('check')}<span>${rich(r)}</span></li>`).join('\n')}
      </ul>
` : ''}      <div class="reserve__btns">
        <a class="btn btn--main" href="${esc(reserve.url)}"${out}>
          ${icon('calendar')}${esc(reserve.label || '네이버로 예약하기')}
        </a>
        <a class="btn btn--line" href="${esc(tel)}"${d}>
          ${icon('phone')}전화로 예약하기
        </a>
      </div>
      </div>
      </div>
    </section>

` : '';

  const gallery = shop.gallery && shop.gallery.length ? `    <!-- 가게 둘러보기 -->
    <section class="section section--gallery" aria-labelledby="look-title">
      <div class="section__inner">
      <h2 class="section__title" id="look-title">가게 둘러보기</h2>
      <ul class="gallery">
${shop.gallery.map((g) => `        <li class="gallery__item">
          <figure>
            <img class="gallery__img" src="${esc(g.src)}" alt="${esc(g.alt)}" width="400" height="300" loading="lazy">
            ${g.caption ? `<figcaption class="gallery__cap">${esc(g.caption)}</figcaption>` : ''}
          </figure>
        </li>`).join('\n')}
      </ul>
      </div>
    </section>

` : '';

  const maps = [[links.naverMap, '네이버 지도'], [links.kakaoMap, '카카오맵']].filter(([u]) => u);
  const mapHref = '#map-title';
  const side = `<a class="action-bar__btn" href="${mapHref}">
      ${icon('map')}길찾기
    </a>`;
  const call = (cls, label) => `<a class="action-bar__btn${cls}" href="${esc(tel)}"${d}>
      ${icon('phone')}${label}
    </a>`;
  const mainBtn = reserve ? `<a class="action-bar__btn action-bar__btn--main" href="#reserve-title">
      ${icon('calendar')}예약하기
    </a>` : links.kakaoTalk ? `<a class="action-bar__btn action-bar__btn--main" href="${esc(links.kakaoTalk)}"${out}>
      ${icon('chat')}카톡 문의
    </a>` : '';
  const bar = mainBtn ? `<nav class="action-bar" aria-label="가게에 연락하기">
    ${call('', '전화')}
    ${side}
    ${mainBtn}
  </nav>` : `<nav class="action-bar action-bar--two" aria-label="가게에 연락하기">
    ${side}
    ${call(' action-bar__btn--main', '전화하기')}
  </nav>`;

  // 쉬는 날 안내. 첫 화면이 긴 paper 테마는 그 위에, 나머지는 사진 바로 아래에 둔다
  const closure = `  <!-- 쉬는 날 안내 (휴무가 있으면 자동으로 보임) -->
  <section class="closure" id="closure-alert" aria-label="쉬는 날 안내" hidden>
    <div class="closure__today" hidden>
      <p class="closure__title"></p>
      <p class="closure__sub"></p>
    </div>
    <ul class="closure__list" hidden></ul>
  </section>
`;

  const data = { id: shop.id, demo: Boolean(shop.demo), api: shop.demo ? '' : API_BASE, hours, closures: shop.closures || [], prices: priceList(shop.menu) };

  return `<!DOCTYPE html>
<!-- 자동으로 만든 파일이에요. 직접 고치지 말고 shop.json을 고친 뒤 node scripts/build-shops.mjs 를 실행하세요 -->
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="${theme.color}">
${shop.demo ? '  <meta name="robots" content="noindex">\n' : `  <link rel="canonical" href="${url}">\n`}  <title>${esc(title)}</title>
  <!-- 공유 미리보기 -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${shop.demo ? '골목페이지' : esc(shop.name)}">
  <meta property="og:title" content="${esc(shop.demo ? `${shop.name} - 골목페이지 예시 ${kind} 페이지` : shop.name)}">
  <meta property="og:description" content="${esc(shop.demo ? '골목페이지가 만든 가상 가게예요. 휴대폰으로 직접 눌러 보세요.' : plain(shop.hero.desc))}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:image" content="${esc(image)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="images/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" integrity="sha384-ei/b2Mz3F5J8nqTvpKS89CkzDCuD7Cc+/F+OsaPUKItzHgLNKnGq3rjtYq/B7RnO" crossorigin="anonymous">
  ${theme.fonts}
  <link rel="stylesheet" href="../../shop-kit/reset.css">
  <link rel="stylesheet" href="../../shop-kit/themes/${shop.theme}/common.css">
  <link rel="stylesheet" href="../../shop-kit/themes/${shop.theme}/style.css">
${shop.demo ? '  <link rel="stylesheet" href="../../shop-kit/demo.css">\n' : ''}  <script src="../../js/analytics.js" defer></script>
  <script src="../../shop-kit/shop.js" defer></script>
  <script type="application/json" id="shop-data">${embed(data)}</script>
${shop.demo ? '' : `  <script type="application/ld+json">${embed(structuredData(shop, hours, url, image))}</script>\n`}</head>
<body>
  <a class="skip-link" href="#main">본문 바로가기</a>

  <!-- 아이콘 모음 -->
  ${icons.trim().replace(/\n/g, '\n  ')}

${demoBar}${shop.theme === 'paper' ? closure + '\n' : ''}  <!-- 가게 소개 -->
${heroHtml(shop, art)}

${shop.theme === 'paper' ? '' : closure}
  <main id="main" class="page">
${notice}${featuredHtml(shop)}${menuHtml(shop)}${calloutHtml}${reserveHtml}${gallery}    <!-- 영업시간 -->
    <section class="section section--hours" aria-labelledby="hours-title">
      <div class="section__inner">
      <h2 class="section__title" id="hours-title">영업시간</h2>
      <table class="hours">
        <caption class="sr-only">요일별 영업시간</caption>
        <tbody>
${rows}
        </tbody>
      </table>
${note ? `      <p class="section__note">${note}</p>\n` : ''}      </div>
    </section>

    <!-- 오시는 길 -->
    <section class="section section--map" aria-labelledby="map-title">
      <div class="section__inner">
      <h2 class="section__title" id="map-title">오시는 길</h2>
${place.photo ? `      <figure class="place__photo">
        <img src="${esc(place.photo.src)}" alt="${esc(place.photo.alt)}" width="1184" height="864" loading="lazy">
        ${place.photo.caption ? `<figcaption class="place__cap">${esc(place.photo.caption)}</figcaption>` : ''}
      </figure>
` : ''}      <address class="place">
        <p class="place__addr">${esc(place.address)}</p>
${place.directions ? `        <p class="place__row">${icon('map')}${esc(place.directions)}</p>\n` : ''}${place.parking ? `        <p class="place__row">${icon('car')}${esc(place.parking)}</p>\n` : ''}      </address>
      <div class="map-btns">
${maps.map(([u, label]) => `        <a class="btn btn--line" href="${esc(u)}"${out}>
          ${icon('map')}${label}
        </a>`).join('\n')}
      </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <p>${esc(shop.name)} · ${esc(shop.business || '사업자 정보는 실제 가게 페이지에서 표시돼요')}</p>
    <p>${shop.demo ? `<a class="footer__link" href="../../">골목페이지</a>가 만든 가상 가게예요. ${reserve ? '전화·예약·지도는' : links.kakaoTalk ? '전화·지도·카카오톡은' : '전화·지도는'} 실제로 연결되지 않고, 사진은 예시용 AI 이미지예요.` : '<a class="footer__link" href="../../">골목페이지</a>에서 만들었어요 · <a class="footer__link" href="../../privacy/">개인정보 처리방침</a>'}</p>
  </footer>

  <!-- 바로가기 버튼 -->
  ${bar}
${trialHtml(shop)}
  <p class="toast" id="toast" role="status" aria-live="polite" hidden></p>
</body>
</html>
`;
}

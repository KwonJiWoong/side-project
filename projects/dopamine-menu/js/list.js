/* 딴짓 목록 페이지: data/activities.json을 시간 → 장소 순서로 그림 */
(() => {
  'use strict';

  /* 기본 요소 */
  const PLACE_ORDER = ['home', 'out'];
  const PLACE_LABELS = { home: '집 안에서', out: '밖에 나가서' };
  const status = document.getElementById('ideasStatus');
  const total = document.getElementById('ideasTotal');
  const sections = Array.from(document.querySelectorAll('[data-time]'));

  /* 도우미 함수 */
  const getPlace = (a) => (a.place === 'out' ? 'out' : 'home');

  function makeText(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  /* 그리기 */
  function renderSection(section, items, categories) {
    const time = Number(section.dataset.time);
    const title = section.querySelector('h2');
    title.textContent = `${time}분 딴짓 ${items.length}가지`;

    PLACE_ORDER.forEach((place) => {
      const group = items.filter((a) => getPlace(a) === place);
      if (!group.length) return;
      const headId = `t${time}-${place}`;
      const head = makeText('h3', 'ideas__place', `${PLACE_LABELS[place]} (${group.length})`);
      head.id = headId;
      const list = document.createElement('ul');
      list.className = 'ideas__list';
      list.setAttribute('aria-labelledby', headId);
      group.forEach((a) => {
        const li = document.createElement('li');
        li.className = 'ideas__item';
        li.append(
          makeText('p', 'ideas__name', a.title),
          makeText('p', 'ideas__desc', a.desc || ''),
          makeText('p', 'ideas__cat', categories[a.category] || '딴짓')
        );
        list.appendChild(li);
      });
      section.append(head, list);
    });
  }

  /* 시작 */
  fetch('data/activities.json', { cache: 'no-cache' })
    .then((res) => {
      if (!res.ok) throw new Error('응답 오류');
      return res.json();
    })
    .then((data) => {
      const items = Array.isArray(data.activities) ? data.activities.filter((a) => a && typeof a.title === 'string') : [];
      if (!items.length) throw new Error('빈 데이터');
      const categories = data.categories || {};
      sections.forEach((section) => {
        renderSection(section, items.filter((a) => a.time === Number(section.dataset.time)), categories);
      });
      total.textContent = String(items.length);
      status.hidden = true;
    })
    .catch(() => {
      status.textContent = '목록을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.';
    });
})();

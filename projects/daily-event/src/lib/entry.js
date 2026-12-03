/* 처음 들어온 주소의 ?tab= · ?intro · ?source= 를 읽고 바로 지움
   (main.jsx가 분석을 켜기 전에 실행되므로, 주소를 지워도 페이지뷰가 두 번 잡히지 않음) */
const url = new URL(window.location.href);
const params = url.searchParams;

export const ENTRY = {
  tab: params.get('tab') === 'calendar' ? 'calendar' : 'today',
  intro: params.has('intro'),
  source: params.get('source') || ''
};

let changed = false;
['tab', 'intro', 'source'].forEach((key) => {
  if (params.has(key)) {
    params.delete(key);
    changed = true;
  }
});
if (changed) window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);

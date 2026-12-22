// 이 기기를 방문 통계에서 빼기·다시 넣기 (js/analytics.js가 같은 값을 읽음)
const KEY = 'gp-no-stats';
const state = document.getElementById('state');
const toggle = document.getElementById('toggle');

function render() {
  const off = localStorage.getItem(KEY) === '1';
  state.textContent = off ? '✓ 통계에서 빠져 있어요. 이제 이 기기로 봐도 세지 않아요.' : '방문으로 세고 있어요.';
  toggle.textContent = off ? '다시 세기' : '이 기기 빼기';
  toggle.className = `btn doc__home ${off ? 'btn--line' : 'btn--main'}`;
  toggle.hidden = false;
}

toggle.addEventListener('click', () => {
  try {
    if (localStorage.getItem(KEY) === '1') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, '1');
    render();
  } catch (e) {
    state.textContent = '저장하지 못했어요. 비공개(시크릿) 창이라면 일반 창에서 열어 주세요.';
  }
});

try { render(); } catch (e) {
  state.textContent = '이 브라우저는 저장을 막아 두었어요. 비공개(시크릿) 창이라면 일반 창에서 열어 주세요.';
}

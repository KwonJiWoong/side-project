/* 사이트 공유 — 소인 찍은 뒤 쪽지(A)와 푸터 위 띠(B)가 같은 동작을 씀 */
import { track } from './analytics.js';
import { SITE } from '../config.js';
import { persistStk } from './stickers.js';
import { toKey } from './date.js';

/* 알려 주기에 성공하면 '소소한 행복 배달 중' 스티커 (앱은 이벤트로, 글 페이지는 저장소에 바로) */
export const SHARED_EVENT = 'tinyevent:shared';
const announce = () => window.dispatchEvent(new CustomEvent(SHARED_EVENT));

export const SHARE_TITLE = '오늘의 소소한 행복, 다른 사람에게도 전해 볼까요?';
export const SHARE_BUTTON = '소소 우체국 알려 주기';
/* 소인 찍은 뒤 P.S. 쪽지 (한 줄로 짧게) */
export const SHARE_GIFT_TITLE = '이 작은 행복, 누군가에게도 건네 볼까요?';

/* 받는 사람에게 미리 채워지는 문장 (place: stamp = 소인 뒤, footer = 푸터 띠) */
const TEXT = {
  stamp: '오늘 작은 초대장을 받았는데, 너도 좋아할 것 같아서 💌\n하루 한 통, 소소한 행복이 오는 우체국이야.',
  footer: '하루 한 통, 소소한 행복이 오는 우체국이 있어 💌\n너도 좋아할 것 같아서.'
};

/* 공유로 들어온 방문을 GA에서 구분 */
const shareUrl = (place) => `${SITE.url}?utm_source=site_share&utm_medium=share&utm_content=${place}`;

/* 공유 시트 → 안 되면 주소 복사. 화면에 보여 줄 결과 문장을 돌려줌 (취소하면 빈 문자열) */
export async function shareSite(place) {
  const url = shareUrl(place);
  const text = TEXT[place] || TEXT.footer;
  if (navigator.share) {
    try {
      await navigator.share({ title: '소소 우체국', text, url });
      track('site_share', { place, method: 'share' });
      announce();
      return '';
    } catch (err) {
      if (err && err.name === 'AbortError') return '';
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    track('site_share', { place, method: 'copy' });
    announce();
    return '주소를 복사했어요. 카톡이나 메시지에 붙여 넣어 보내 주세요.';
  } catch {
    return `복사가 안 되는 브라우저예요. ${SITE.url.replace(/^https:\/\//, '').replace(/\/$/, '')} 를 직접 알려 주세요.`;
  }
}

/* 푸터 위 띠 (React 화면 · 글 페이지 공통 마크업) */
export function shareBandHtml() {
  return `<section class="share-band" aria-labelledby="shareBandTitle">
  <h2 class="share-band__title" id="shareBandTitle">${SHARE_TITLE}</h2>
  <p class="share-band__desc">떠오르는 사람이 있다면, 우체국 주소를 살짝 건네 보세요.</p>
  <button type="button" class="btn btn--primary btn--block" data-site-share="footer"><svg class="ico" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v6.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${SHARE_BUTTON}</button>
  <p class="share-band__status" role="status"></p>
</section>`;
}

/* 띠 버튼 클릭 (문서 전체에 한 번만 연결) */
let bound = false;
export function initShareBand({ persist = false } = {}) {
  if (bound) return;
  bound = true;
  if (persist) window.addEventListener(SHARED_EVENT, () => persistStk('share', toKey(new Date())));
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-site-share]');
    if (!btn) return;
    const status = btn.parentElement.querySelector('.share-band__status');
    const msg = await shareSite(btn.dataset.siteShare);
    if (status) status.textContent = msg;
  });
}

import { useState } from 'react';
import Icon from './Icon.jsx';
import { shareSite, SHARE_TITLE, SHARE_BUTTON } from '../lib/siteShare.js';

/* 소인 찍은 뒤 쪽지: 오늘의 소소한 행복을 다른 사람에게 건네기 */
export default function SiteShare() {
  const [status, setStatus] = useState('');
  return (
    <section className="share-gift" aria-labelledby="shareGiftTitle">
      <p className="share-gift__eyebrow" aria-hidden="true">P.S.</p>
      <h3 className="share-gift__title" id="shareGiftTitle">{SHARE_TITLE}</h3>
      <p className="share-gift__desc">하루 한 통 오는 작은 초대장을 좋아할 것 같은 사람에게 우체국 주소를 건네 주세요.</p>
      <button type="button" className="btn btn--block" onClick={async () => setStatus(await shareSite('stamp'))}>
        <Icon name="i-mail" />
        {SHARE_BUTTON}
      </button>
      <p className="share-gift__status" role="status">{status}</p>
    </section>
  );
}

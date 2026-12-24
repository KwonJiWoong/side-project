import { useState } from 'react';
import Icon from './Icon.jsx';
import { shareSite, SHARE_GIFT_TITLE } from '../lib/siteShare.js';

/* 소인 찍은 뒤 쪽지: 오늘의 소소한 행복을 다른 사람에게 건네기 */
export default function SiteShare() {
  const [status, setStatus] = useState('');
  return (
    <section className="share-gift" aria-labelledby="shareGiftTitle">
      <p className="share-gift__eyebrow" aria-hidden="true">P.S.</p>
      <div className="share-gift__row">
        <h3 className="share-gift__title" id="shareGiftTitle">{SHARE_GIFT_TITLE}</h3>
        <button type="button" className="btn share-gift__btn" onClick={async () => setStatus(await shareSite('stamp'))}>
          <Icon name="i-mail" />
          <span className="sr-only">소소 우체국 </span>알려 주기
        </button>
      </div>
      <p className="share-gift__status" role="status">{status}</p>
    </section>
  );
}

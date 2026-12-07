import { useState } from 'react';
import Icon from './Icon.jsx';
import { makeTransferLink, IN_KAKAO, openInBrowser } from '../lib/transfer.js';
import { track } from '../lib/analytics.js';
import { t } from '../i18n/index.js';

/* 기록 옮기기: 다른 브라우저(카톡 → Safari · Chrome 등)로 기록을 넘기는 링크 */
export default function TransferBox({ data }) {
  const [status, setStatus] = useState('');
  const count = Object.keys(data.days || {}).length;

  const copy = async () => {
    try {
      const link = await makeTransferLink(data);
      await navigator.clipboard.writeText(link);
      track('transfer_export', { method: 'copy', days: count });
      setStatus(t('링크를 복사했어요. 옮길 브라우저의 주소창에 붙여 넣어 열어 주세요.'));
    } catch {
      setStatus(t('복사하지 못했어요. 브라우저에서 복사를 허용했는지 확인해 주세요.'));
    }
  };

  const move = async () => {
    const link = await makeTransferLink(data);
    track('transfer_export', { method: 'kakao', days: count });
    openInBrowser(link);
  };

  if (count === 0) return null;

  return (
    <section className="transfer" aria-labelledby="transferTitle">
      <h3 className="transfer__title" id="transferTitle">{t('기록 옮기기')}</h3>
      <p className="transfer__text">
        {t('다른 브라우저에서도 이어서 쓰고 싶다면 기록 {n}일치를 링크에 담아 옮길 수 있어요. 옮긴 브라우저에서 합치기나 덮어쓰기를 고를 수 있어요.', { n: count })}
      </p>
      {IN_KAKAO && (
        <button type="button" className="btn btn--primary btn--block" onClick={move}>
          <Icon name="i-share" />
          {t('Safari · Chrome으로 기록 옮기기')}
        </button>
      )}
      <button type="button" className="btn btn--block" onClick={copy}>
        <Icon name="i-link" />
        {t('기록 옮기기 링크 복사')}
      </button>
      <p className="transfer__warn">
        <Icon name="i-info" />
        <span>{t('링크 안에 한 줄 기록이 담겨 있어요. 다른 사람에게 보내지 말고 나만 열어 주세요.')}</span>
      </p>
      <p className="transfer__status" role="status">{status}</p>
    </section>
  );
}

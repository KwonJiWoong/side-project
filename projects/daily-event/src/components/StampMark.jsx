import { t } from '../i18n/index.js';
/* 완료 소인 (찍기 전에는 점선 자리) */
export default function StampMark({ done, dateText, fresh, small }) {
  if (!done) {
    return <div className="stamp stamp--empty"><span className="stamp__empty-text">{t('소인 자리')}</span></div>;
  }
  return (
    <div className={`stamp${fresh ? ' stamp--fresh' : ''}${small ? ' stamp--small' : ''}`} aria-hidden={small ? 'true' : undefined}>
      <div className="stamp__ring">
        <span className="stamp__office">{t('소소 우체국 (소인)')}</span>
        <span className="stamp__date">{dateText}</span>
        <span className="stamp__word">{t('완료 (소인)')}</span>
      </div>
    </div>
  );
}

import Icon from './Icon.jsx';
import { t } from '../i18n/index.js';

/* 아이폰 · 아이패드 Safari에서 홈 화면에 추가하지 않고 쓸 때만 true */
export function needsHomeTip() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  return ios && !standalone;
}

/* 첫 소인 뒤 한 번만: 홈 화면에 추가하면 기록이 오래 남는다는 안내 */
export default function HomeTip({ onClose }) {
  return (
    <aside className="home-tip" aria-labelledby="homeTipTitle">
      <Icon name="i-info" />
      <div className="home-tip__body">
        <h4 className="home-tip__title" id="homeTipTitle">{t('소인을 오래 간직하고 싶다면')}</h4>
        <p className="home-tip__text">
          {t('아이폰 Safari는 7일 동안 열지 않으면 기록을 지울 수 있어요. 아래쪽 공유 버튼 → ‘홈 화면에 추가’로 두면 소인이 안전하게 남아요.')}
        </p>
      </div>
      <button type="button" className="btn btn--icon home-tip__close" onClick={onClose} aria-label={t('홈 화면 안내 닫기')}>
        <Icon name="i-close" />
      </button>
    </aside>
  );
}

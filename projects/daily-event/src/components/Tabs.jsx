import Icon from './Icon.jsx';
import { NAV, APP_TABS } from '../data/nav.js';
import { t } from '../i18n/index.js';

/* 탭: 모바일은 오늘의 초대장 / 이벤트 달력, PC(desk)는 헤더 안에 모든 메뉴 */
export default function Tabs({ tab, onChange, desk = false }) {
  const items = desk ? NAV : NAV.filter((item) => APP_TABS.includes(item.id));
  return (
    <nav className={`tabs${desk ? ' tabs--desk' : ''}`} aria-label={t('주요 메뉴')}>
      <ul className={desk ? 'tabs__list' : 'container tabs__list'}>
        {items.map((item) => (
          <li key={item.id} className="tabs__item">
            {APP_TABS.includes(item.id) ? (
              <button
                type="button"
                className="tabs__btn"
                aria-current={tab === item.id ? 'page' : undefined}
                onClick={() => onChange(item.id)}
              >
                <Icon name={item.icon} />
                {t(item.label)}
              </button>
            ) : (
              <a className="tabs__btn" href={item.href}>{t(item.label)}</a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

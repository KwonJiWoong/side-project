import Icon from './Icon.jsx';

/* 탭: 오늘의 초대장 / 이벤트 달력 (한 페이지 안에서 화면만 바꿈) */
const ITEMS = [
  { id: 'today', label: '오늘의 초대장', icon: 'i-mail' },
  { id: 'calendar', label: '이벤트 달력', icon: 'i-calendar' }
];

/* PC 헤더 메뉴에만 붙는 안내 페이지 */
const PAGES = [
  { href: './guide.html', label: '이렇게 써요' },
  { href: './events.html', label: '이벤트 모음' }
];

export default function Tabs({ tab, onChange, desk = false }) {
  return (
    <nav className={`tabs${desk ? ' tabs--desk' : ''}`} aria-label="주요 메뉴">
      <ul className={desk ? 'tabs__list' : 'container tabs__list'}>
        {ITEMS.map((item) => (
          <li key={item.id} className="tabs__item">
            <button
              type="button"
              className="tabs__btn"
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => onChange(item.id)}
            >
              <Icon name={item.icon} />
              {item.label}
            </button>
          </li>
        ))}
        {desk && PAGES.map((page) => (
          <li key={page.href} className="tabs__item">
            <a className="tabs__btn" href={page.href}>{page.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

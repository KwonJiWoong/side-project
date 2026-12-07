import Icon from './Icon.jsx';
import { typeName } from '../lib/meta.js';
import { t, IS_EN } from '../i18n/index.js';

/* 영어는 이름이 길어 좁은 휴대폰 헤더에 짧은 이름 */
const SHORT_EN = { student: 'Student', worker: 'Worker', free: 'Free spirit' };

/* 헤더: 사이트 이름 + (PC 메뉴) + 유형 바꾸기 */
export default function Header({ type, picking, onChangeType, children, menu }) {
  return (
    <header className="header">
      <div className="container header__inner">
        <h1 className="header__title" id="siteTitle" tabIndex={-1}>
          <a className="header__home" href="./">
            <Icon name="i-mail" className="header__logo" />
            {t('소소 우체국')}
          </a>
        </h1>
        {children}
        {type && !picking && (
          <button type="button" className="header__type" onClick={onChangeType}>
            <Icon name="i-edit" />
            {IS_EN ? SHORT_EN[type] : typeName(type)}
            <span className="sr-only"> · {t('내 하루 바꾸기')}</span>
          </button>
        )}
        {menu}
      </div>
    </header>
  );
}

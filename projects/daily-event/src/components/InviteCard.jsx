import Icon from './Icon.jsx';
import { CATEGORY_ICON, SLOT_NAMES } from '../lib/meta.js';
import { isSpecialId } from '../lib/pick.js';

/* 초대장 카드 (우표 톱니 테두리) */
export default function InviteCard({ event, type, number, entering, titleRef }) {
  const slot = SLOT_NAMES[type]?.[event.slot] ?? '';
  const brave = event.level === '살짝 용기';
  const special = isSpecialId(event.id);
  return (
    <article className={`invite${entering ? ' invite--enter' : ''}${special ? ' invite--special' : ''}`} aria-labelledby="inviteTitle">
      <div className="invite__paper">
        <div className="invite__head">
          <div className="invite__heading">
            <p className="invite__label">{special ? '반짝 우표 초대장' : '오늘의 초대장'} · 제 {number}호</p>
            <h3 className="invite__title" id="inviteTitle" ref={titleRef} tabIndex={-1}>{event.title}</h3>
          </div>
          <span className="invite__stamp">
            <span className="invite__stamp-inner" aria-hidden="true">
              <Icon name={CATEGORY_ICON[event.category]} className="invite__stamp-ico" />
              <span className="invite__stamp-text">{special ? '반짝' : event.category}</span>
            </span>
            {/* 갈래는 우표에만 보이므로 화면 읽기 프로그램에 따로 알려 줌 */}
            <span className="sr-only">갈래: {event.category}</span>
          </span>
        </div>
        <p className="invite__desc">{event.desc}</p>
        <ul className="tags" aria-label="초대장 정보">
          <li className="tags__item">{slot}</li>
          <li className="tags__item">
            {brave && <Icon name="i-star" className="tags__star" />}
            {event.level}
          </li>
        </ul>
        <p className="invite__from">발신: 소소 우체국 · 수신: 오늘의 나</p>
      </div>
    </article>
  );
}

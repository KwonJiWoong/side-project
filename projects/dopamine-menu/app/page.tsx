import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import MenuApp from '@/components/menu/MenuApp';
import { COUNTS } from '@/lib/activities';
import { Icon } from '@/components/Icon';
import { FAQ_ALL, FAQ_HOME } from '@/lib/faq';
import { LATEST_NEWS, formatNewsDate } from '@/lib/news';
import { pageMeta } from '@/lib/meta';
import { OG_IMAGE, PATHS, SAME_AS, SITE_NAME, SITE_URL } from '@/lib/site';

const DESC = `심심할 때 숏폼 열기 전에 딱 1번만 뽑아 보세요. 5분·15분·30분, 집에서 또는 밖에서 폰 없이 할 딴짓 ${COUNTS.total}가지를 골라 드리고, 다 하면 주간 도장판에 도장을 찍어 드려요.`;

export const metadata = {
  ...pageMeta({
    path: '/',
    title: '도파민 메뉴판 - 숏폼 대신 고르는 도파민 디톡스 딴짓 추천',
    description: DESC,
    ogTitle: '도파민 메뉴판 - 숏폼 열기 전에 딱 1번만 뽑아 보세요'
  }),
  verification: { other: { 'naver-site-verification': '0b96470e2bdfcd23d63344a5823158167f5de6b7' } }
};

/* 메인 화면 → out/index.html */
export default function HomePage() {
  /* 도장판 아래: 최근 소식 · 이런 곳이에요 · 자주 묻는 질문 4개 */
  const info = (
    <>
      <a className="news-line" href={PATHS.news}>
        <span className="news-line__tag">최근 소식</span>
        <span className="news-line__text">
          <time className="news-line__date" dateTime={LATEST_NEWS.date}>{formatNewsDate(LATEST_NEWS.date)}</time> {LATEST_NEWS.item.text}
        </span>
        <Icon name="next" className="ico news-line__go" />
      </a>

      <section className="site-info" aria-labelledby="aboutTitle">
        <h2 className="section-title" id="aboutTitle">도파민 메뉴판은 이런 곳이에요</h2>
        <p className="site-info__text">
          도파민 메뉴판은 숏폼이나 SNS를 열기 전에, 휴대폰 없이 할 짧은 딴짓 하나를 골라 주는 무료 웹 서비스예요.
          5분 · 15분 · 30분 중 쉴 시간과 집 안 · 밖 중 장소를 고르면, 창문 열고 바깥 소리 찾기나 동네 한 블록 걷기처럼
          준비물 없이 바로 할 수 있는 딴짓 {COUNTS.total}가지 중 하나를 뽑아 드려요.
        </p>
        <p className="site-info__text">
          다 하면 이번 주 도장판에 도장을 찍어요. 가입이나 설치 없이 쓰고, 기록은 이 기기에만 저장돼요.
        </p>
      </section>

      <section className="faq" aria-labelledby="faqTitle">
        <h2 className="section-title" id="faqTitle">자주 묻는 질문</h2>
        <div className="faq__grid">
          {FAQ_HOME.map((item) => (
            <details key={item.q} className="faq__item">
              <summary className="faq__q">{item.q}</summary>
              <p className="faq__a">{item.a}</p>
            </details>
          ))}
        </div>
        <a className="more-card" href={PATHS.faq}>
          <span className="more-card__title">질문 {FAQ_ALL.length}가지 모두 보기</span>
          <span className="more-card__desc">타이머 · 기록 · 설치 · 비용까지 자세히</span>
          <Icon name="next" className="ico more-card__go" />
        </a>
      </section>
    </>
  );

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org', '@type': 'WebApplication', name: SITE_NAME, alternateName: ['도파민 메뉴', '딴짓 메뉴'],
            url: SITE_URL,
            description: '숏폼 열기 전에 휴대폰 없이 할 짧은 딴짓 하나를 5분·15분·30분 메뉴판처럼 골라 주고, 다 하면 주간 도장판에 도장을 찍어 주는 웹 서비스.',
            applicationCategory: 'LifestyleApplication', operatingSystem: '웹 브라우저 (iOS, Android, Windows, macOS)', inLanguage: 'ko',
            sameAs: SAME_AS, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, image: OG_IMAGE,
            featureList: [
              '5분·15분·30분 쉬는 시간 고르기', `휴대폰 없이 하는 딴짓 ${COUNTS.total}가지 추천`, '집 안에서 · 밖에 나가서 장소 고르기',
              '하루 3번까지 다른 메뉴로 바꾸기', '딴짓 타이머', '주간 도장판', '가입 없이 기기에만 기록 저장', '기기 다크 모드 지원'
            ]
          }
        ]}
      />
      <Header isHome />
      <MenuApp info={info} />
    </>
  );
}

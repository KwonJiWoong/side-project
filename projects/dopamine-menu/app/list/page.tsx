import AdSlot from '@/components/AdSlot';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import { ACTIVITIES, COUNTS, PLACE_LABELS, TIMES, categoryLabel, type Place, type Time } from '@/lib/activities';
import { pageMeta } from '@/lib/meta';
import { PATHS, pageUrl } from '@/lib/site';

const TIME_DESC: Record<Time, string> = {
  5: '물 한 잔, 기지개처럼 숏폼 영상 몇 개 볼 시간이면 끝나는 것들이에요.',
  15: '설거지, 동네 한 바퀴처럼 한숨 돌리며 하기 좋은 것들이에요.',
  30: '산책, 정리, 간단한 요리처럼 제대로 쉬는 시간에 하기 좋은 것들이에요.'
};
const PLACE_ORDER: Place[] = ['home', 'out'];

export const metadata = pageMeta({
  path: PATHS.list,
  title: `숏폼 대신 할 딴짓 ${COUNTS.total}가지 - 5분·15분·30분 목록 | 도파민 메뉴판`,
  description: `숏폼 대신 할 딴짓 ${COUNTS.total}가지를 한눈에. 5분·15분·30분, 집 안에서 또는 밖에 나가서 휴대폰 없이 바로 할 수 있는 짧은 활동 목록이에요.`,
  ogTitle: `숏폼 대신 할 딴짓 ${COUNTS.total}가지 | 도파민 메뉴판`
});

/* 딴짓 전체 목록 → out/list.html (빌드할 때 activities.json으로 HTML을 만들어서 검색 봇도 그대로 읽음) */
export default function ListPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'ItemList', name: `숏폼 대신 할 딴짓 ${COUNTS.total}가지`,
          url: pageUrl(PATHS.list), numberOfItems: COUNTS.total,
          itemListElement: ACTIVITIES.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, description: a.desc }))
        }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container ideas" aria-labelledby="ideasTitle">
          <h1 className="ideas__title" id="ideasTitle">숏폼 대신 할 딴짓 {COUNTS.total}가지</h1>
          <p className="ideas__lead">휴대폰 없이 바로 할 수 있는 짧은 딴짓을 쉬는 시간과 장소별로 모았어요. 준비물 없이, 혼자서, 안전하게 할 수 있는 것만 골랐어요.</p>
          <a className="btn btn--primary btn--block ideas__cta" href={PATHS.home}>이 중에서 하나 뽑기</a>

          <nav className="ideas__jump" aria-label="시간별로 바로 가기">
            {TIMES.map((t) => <a key={t} className="ideas__jump-link" href={`#t${t}`}>{t}분</a>)}
          </nav>

          {TIMES.map((t) => {
            const items = ACTIVITIES.filter((a) => a.time === t);
            return (
              <section key={t} className="ideas__time" id={`t${t}`} aria-labelledby={`t${t}Title`}>
                <h2 className="ideas__time-title" id={`t${t}Title`}>{t}분 딴짓 {items.length}가지</h2>
                <p className="ideas__time-desc">{TIME_DESC[t]}</p>
                {PLACE_ORDER.map((place) => {
                  const group = items.filter((a) => a.place === place);
                  if (!group.length) return null;
                  const headId = `t${t}-${place}`;
                  return (
                    <div key={place}>
                      <h3 className="ideas__place" id={headId}>{PLACE_LABELS[place]} ({group.length})</h3>
                      <ul className="ideas__list" aria-labelledby={headId}>
                        {group.map((a) => (
                          <li key={a.id} className="ideas__item">
                            <p className="ideas__name">{a.title}</p>
                            <p className="ideas__desc">{a.desc}</p>
                            <p className="ideas__cat">{categoryLabel(a.category)}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </section>
            );
          })}

          <a className="btn btn--primary btn--block ideas__cta" href={PATHS.home}>메뉴판에서 하나 뽑기</a>
          <p className="ideas__more"><a className="intro__link" href={PATHS.guides}>자기 전 · 쉬는 시간 · 비 오는 날, 상황별 읽을거리 보기</a></p>
        </article>
        <AdSlot name="list" className="container ad" />
      </main>
      <Footer current={PATHS.list} />
    </>
  );
}

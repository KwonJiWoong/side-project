import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { NEWS, formatNewsDate } from '@/lib/news';
import { pageMeta } from '@/lib/meta';
import { CONTACT_EMAIL, PATHS } from '@/lib/site';

export const metadata = pageMeta({
  path: PATHS.news,
  title: '메뉴판 소식 - 업데이트 이력 | 도파민 메뉴판',
  description: '도파민 메뉴판이 어떻게 달라지고 있는지 적어 두는 곳이에요. 새 기능과 바뀐 점을 날짜별로 모았어요.',
  ogTitle: '메뉴판 소식 | 도파민 메뉴판'
});

/* 메뉴판 소식 → out/news.html (내용은 lib/news.ts) */
export default function NewsPage() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container article" aria-labelledby="newsTitle">
          <h1 className="article__title" id="newsTitle">메뉴판 소식</h1>
          <p className="article__lead">도파민 메뉴판이 어떻게 달라지고 있는지 적어 두는 곳이에요. 새 소식이 위에 있고, 작은 수정은 따로 적지 않아요.</p>

          <ol className="updates">
            {NEWS.map((day) => (
              <li key={day.date} className="updates__day">
                <h2 className="updates__date"><time dateTime={day.date}>{formatNewsDate(day.date)}</time></h2>
                <ul className="updates__list">
                  {day.items.map((item) => (
                    <li key={item.text} className="updates__item">
                      {item.text}
                      {item.link && <> <a className="updates__link" href={item.link.href}>{item.link.label} 보기</a></>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <section className="article__cta" aria-labelledby="wishTitle">
            <h2 className="article__heading" id="wishTitle">바라는 점이 있다면</h2>
            <p className="article__cta-text">불편한 점이나 있었으면 하는 기능, 넣고 싶은 딴짓은 <a className="policy__link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>로 보내 주세요.</p>
          </section>
        </article>
      </main>
      <Footer current={PATHS.news} />
    </>
  );
}

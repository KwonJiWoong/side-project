import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import { COUNTS } from '@/lib/activities';
import { ARTICLES } from '@/lib/articles';
import { pageMeta } from '@/lib/meta';
import { PATHS, pageUrl } from '@/lib/site';

const DESC = '숏폼 대신 할 일을 상황별로 정리한 글 모음이에요. 자기 전, 쉬는 시간, 비 오는 날, 도파민 디톡스를 시작하는 법까지.';

export const metadata = pageMeta({ path: PATHS.guides, title: '읽을거리 - 숏폼 대신 할 일 상황별 정리 | 도파민 메뉴판', description: DESC, ogTitle: '읽을거리 | 도파민 메뉴판' });

/* 읽을거리 모음 → out/guides.html */
export default function GuidesPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'CollectionPage', name: '읽을거리 | 도파민 메뉴판', description: DESC,
          inLanguage: 'ko', url: pageUrl(PATHS.guides),
          hasPart: ARTICLES.map((a) => ({ '@type': 'Article', headline: a.h1, url: pageUrl(`/${a.slug}.html`) }))
        }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container article" aria-labelledby="guidesTitle">
          <h1 className="article__title" id="guidesTitle">읽을거리</h1>
          <p className="article__lead">숏폼을 열고 싶은 순간은 대개 비슷해요. 자기 전, 쉬는 시간, 심심한 오후. 상황별로 대신 할 만한 딴짓을 정리했어요.</p>
          <ul className="guides">
            {ARTICLES.map((a) => (
              <li key={a.slug} className="guides__item">
                <a className="guides__link" href={`/${a.slug}.html`}>
                  <span className="guides__name">{a.h1}</span>
                  <span className="guides__desc">{a.card}</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="btn btn--primary btn--block article__back" href={PATHS.list}>딴짓 {COUNTS.total}가지 전체 보기</a>
        </article>
      </main>
      <Footer current={PATHS.guides} />
    </>
  );
}

import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import RichText from '@/components/RichText';
import { ARTICLES, PUBLISHED, findArticle } from '@/lib/articles';
import { pageMeta } from '@/lib/meta';
import { OG_IMAGE, PATHS, SITE_NAME, SITE_URL, pageUrl } from '@/lib/site';

/* 읽을거리 글 한 편 → out/{slug}.html */
export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const article = findArticle((await params).slug);
  if (!article) return {};
  return pageMeta({ path: `/${article.slug}.html`, title: article.title, description: article.desc, ogTitle: article.h1, ogType: 'article' });
}

export default async function ArticlePage({ params }: Props) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  const url = pageUrl(`/${article.slug}.html`);
  const others = ARTICLES.filter((a) => a.slug !== article.slug);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article', headline: article.h1, description: article.desc, inLanguage: 'ko',
              datePublished: PUBLISHED, dateModified: PUBLISHED, mainEntityOfPage: url, image: OG_IMAGE,
              author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
              publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}images/icon-512.png` } }
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
                { '@type': 'ListItem', position: 2, name: '읽을거리', item: pageUrl(PATHS.guides) },
                { '@type': 'ListItem', position: 3, name: article.h1, item: url }
              ]
            }
          ]
        }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container article" aria-labelledby="articleTitle">
          <p className="article__kicker"><a className="article__crumb" href={PATHS.guides}>읽을거리</a></p>
          <h1 className="article__title" id="articleTitle">{article.h1}</h1>
          <p className="article__lead"><RichText text={article.lead} /></p>
          <p className="article__meta">2026년 12월 1일 · {SITE_NAME}</p>

          {article.sections.map((section, i) => (
            <section key={section.heading} className="article__section" aria-labelledby={`s${i + 1}`}>
              <h2 className="article__heading" id={`s${i + 1}`}>{section.heading}</h2>
              {section.blocks.map((block, j) =>
                Array.isArray(block) ? (
                  <ul key={j} className="article__list">
                    {block.map((item) => <li key={item} className="article__item"><RichText text={item} /></li>)}
                  </ul>
                ) : (
                  <p key={j} className="article__text"><RichText text={block} /></p>
                )
              )}
            </section>
          ))}

          <aside className="article__cta" aria-label="바로 해 보기">
            <p className="article__cta-text"><RichText text={article.cta} /></p>
            <a className="btn btn--primary btn--block" href={PATHS.home}>메뉴판에서 하나 뽑기</a>
          </aside>

          <nav className="article__related" aria-labelledby="relTitle">
            <h2 className="article__heading" id="relTitle">다른 읽을거리</h2>
            <ul className="article__rel-list">
              {others.map((a) => <li key={a.slug}><a className="article__rel-link" href={`/${a.slug}.html`}>{a.h1}</a></li>)}
            </ul>
          </nav>
        </article>
        <AdSlot name="article" className="container ad" />
      </main>
      <Footer />
    </>
  );
}

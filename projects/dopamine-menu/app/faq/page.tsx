import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { Icon } from '@/components/Icon';
import JsonLd from '@/components/JsonLd';
import { FAQ_ALL, FAQ_GROUPS } from '@/lib/faq';
import { pageMeta } from '@/lib/meta';
import { CONTACT_EMAIL, PATHS } from '@/lib/site';

export const metadata = pageMeta({
  path: PATHS.faq,
  title: '자주 묻는 질문 - 바꾸기 횟수 · 타이머 · 기록 저장 · 비용 | 도파민 메뉴판',
  description: '도파민 메뉴판 자주 묻는 질문. 바꾸기 횟수, 타이머를 켜 두고 화면을 꺼도 되는지, 기록이 어디에 저장되는지, 홈 화면 추가와 비용까지 모았어요.',
  ogTitle: '자주 묻는 질문 | 도파민 메뉴판'
});

/* 자주 묻는 질문 모음 → out/faq.html (갈래별, 위쪽에 갈래로 바로 가기) */
export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'FAQPage',
          mainEntity: FAQ_ALL.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } }))
        }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container article" aria-labelledby="faqPageTitle">
          <h1 className="article__title" id="faqPageTitle">자주 묻는 질문</h1>
          <p className="article__lead">처음 쓰는 방법부터 기록 저장, 홈 화면 추가, 비용까지 {FAQ_ALL.length}가지를 갈래별로 모았어요.</p>

          <nav className="chips" aria-label="갈래로 바로 가기">
            {FAQ_GROUPS.map((g) => (
              <a key={g.id} className="chips__link" href={`#${g.id}`}>
                {g.title} <span className="chips__count">{g.items.length}</span>
              </a>
            ))}
          </nav>

          {FAQ_GROUPS.map((g) => (
            <section key={g.id} className="faq faq--page" id={g.id} aria-labelledby={`${g.id}Title`}>
              <h2 className="article__heading" id={`${g.id}Title`}>{g.title}</h2>
              {g.items.map((item) => (
                <details key={item.q} className="faq__item">
                  <summary className="faq__q">{item.q}</summary>
                  <p className="faq__a">{item.a}</p>
                </details>
              ))}
            </section>
          ))}

          <section className="article__cta" aria-labelledby="askTitle">
            <h2 className="article__heading" id="askTitle">답을 못 찾으셨나요?</h2>
            <p className="article__cta-text">궁금한 점이나 불편한 점은 메일로 보내 주세요. 보통 며칠 안에 답장해요.</p>
            <a className="btn btn--block" href={`mailto:${CONTACT_EMAIL}`}><Icon name="mail" /> {CONTACT_EMAIL}</a>
          </section>
        </article>
      </main>
      <Footer current={PATHS.faq} />
    </>
  );
}

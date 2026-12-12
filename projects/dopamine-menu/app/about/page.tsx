import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import { COUNTS } from '@/lib/activities';
import { pageMeta } from '@/lib/meta';
import { CONTACT_EMAIL, PATHS, SAME_AS, SITE_NAME, SITE_URL, pageUrl } from '@/lib/site';

const DESC = '도파민 메뉴판을 왜 만들었는지, 딴짓을 어떤 기준으로 고르는지, 광고와 기록은 어떻게 다루는지 소개해요.';

export const metadata = pageMeta({ path: PATHS.about, title: '소개 - 도파민 메뉴판은 이런 서비스예요', description: DESC, ogTitle: '도파민 메뉴판 소개' });

/* 소개 → out/about.html */
export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'AboutPage', name: '도파민 메뉴판 소개', description: DESC, inLanguage: 'ko',
          url: pageUrl(PATHS.about), mainEntity: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, email: CONTACT_EMAIL, sameAs: SAME_AS }
        }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
      <article className="container article" aria-labelledby="aboutTitle">
        <h1 className="article__title" id="aboutTitle">도파민 메뉴판은 이런 서비스예요</h1>
        <p className="article__lead">숏폼을 열기 전에, 휴대폰 없이 할 짧은 딴짓 하나를 식당 메뉴판처럼 골라 주는 서비스예요. 설치도 가입도 없이 브라우저에서 바로 쓰고, 무료예요.</p>

        <section className="article__section" aria-labelledby="a1">
          <h2 className="article__heading" id="a1">왜 만들었나요</h2>
          <p className="article__text">쉬는 시간마다, 자기 전마다 습관처럼 숏폼을 열고 있다는 걸 알아차린 데서 시작했어요. "그만 봐야지"라고 마음먹어도 막상 그 순간이 오면 대신 할 게 떠오르지 않았어요. 그래서 고민할 필요 없이 <strong>버튼 한 번에 대신 할 일을 정해 주는 메뉴판</strong>을 만들었어요.</p>
          <p className="article__text">휴대폰을 완전히 끊자는 서비스가 아니에요. 하루에 한 번이라도 화면 대신 다른 걸 해 본 날을 늘려 보자는 서비스예요.</p>
        </section>

        <section className="article__section" aria-labelledby="a2">
          <h2 className="article__heading" id="a2">어떻게 쓰나요</h2>
          <ul className="article__list">
            <li className="article__item">쉴 시간을 5분 · 15분 · 30분 중에 고르고, 집 안에서 할지 밖에 나가서 할지 골라요.</li>
            <li className="article__item">[오늘의 추천 뽑기]를 누르면 카드가 뒤집히며 딴짓 하나가 나와요. 마음에 안 들면 하루 3번까지 바꿀 수 있어요.</li>
            <li className="article__item">[이걸로 할게요]를 누르면 타이머가 돌고, 다 하면 이번 주 도장판에 도장을 찍어요.</li>
          </ul>
        </section>

        <section className="article__section" aria-labelledby="a3">
          <h2 className="article__heading" id="a3">딴짓은 이런 기준으로 골라요</h2>
          <ul className="article__list">
            <li className="article__item"><strong>준비물 없이</strong> 지금 있는 자리에서 바로 할 수 있어요.</li>
            <li className="article__item"><strong>혼자서, 안전하게</strong> 할 수 있어요. 무리한 운동이나 위험한 동작은 넣지 않아요.</li>
            <li className="article__item"><strong>화면이 없어요.</strong> 다른 앱이나 영상으로 옮겨 가는 활동은 넣지 않아요.</li>
            <li className="article__item"><strong>한 문장으로 설명</strong>할 수 있을 만큼 간단해요.</li>
          </ul>
          <p className="article__text">지금은 모두 {COUNTS.total}가지가 있어요. <a className="policy__link" href="/list.html">딴짓 전체 목록</a>에서 한눈에 볼 수 있어요. 넣고 싶은 딴짓이 있다면 아래 메일로 알려 주세요.</p>
        </section>

        <section className="article__section" aria-labelledby="a4">
          <h2 className="article__heading" id="a4">기록과 광고</h2>
          <ul className="article__list">
            <li className="article__item">이름, 연락처 같은 개인정보를 받지 않아요. 뽑은 메뉴와 도장 기록은 이용자 브라우저에만 저장돼요. 어떤 페이지와 기능이 많이 쓰이는지는 구글 애널리틱스 방문 통계(합계)로만 봐요.</li>
            <li className="article__item">운영비를 위해 화면 아래쪽에 광고(구글 애드센스)가 붙을 수 있어요. 딴짓을 하는 타이머 화면에는 광고를 보여 주지 않아요.</li>
            <li className="article__item">자세한 내용은 <a className="policy__link" href="/privacy.html">개인정보 처리방침</a>에 있어요.</li>
          </ul>
        </section>

        <section className="article__section" aria-labelledby="a5">
          <h2 className="article__heading" id="a5">운영자와 문의</h2>
          <p className="article__text">도파민 메뉴판은 웹 퍼블리셔 한 명이 직접 만들고 운영해요. 화면 설계부터 활동 목록 작성, 서버 운영까지 혼자 하고 있어요.</p>
          <p className="article__text">오류 제보, 딴짓 제안, 그 밖의 문의는 <a className="policy__link" href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a>으로 보내 주세요. 보통 며칠 안에 답장해요.</p>
        </section>

        <a className="btn btn--primary btn--block article__back" href="/">메뉴판에서 하나 뽑기</a>
      </article>


      </main>
      <Footer current={PATHS.about} />
    </>
  );
}

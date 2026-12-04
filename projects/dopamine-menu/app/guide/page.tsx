import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import { COUNTS } from '@/lib/activities';
import { CHANGE_LIMIT } from '@/lib/menu';
import { pageMeta } from '@/lib/meta';
import { PATHS, pageUrl } from '@/lib/site';

const DESC = '도파민 메뉴판 쓰는 법. 쉴 시간과 장소를 고르고, 딴짓 하나를 뽑아 타이머를 켜고, 다 하면 도장을 찍어요. 홈 화면에 추가하는 방법도 있어요.';

const STEPS = [
  { title: '쉴 시간을 골라요', text: '5분 · 15분 · 30분 중에 지금 쉴 수 있는 시간을 눌러요. 영상 몇 개 볼 틈이면 5분이면 충분해요.' },
  { title: '어디서 할지 골라요', text: '집 안에서, 밖에 나가서, 어디서든 중에 골라요. 고른 곳은 다음에 와도 그대로예요.' },
  { title: '딱 1번 뽑아요', text: `[오늘의 추천 뽑기]를 누르면 카드가 뒤집히며 딴짓 하나가 나와요. 마음에 안 들면 [다른 거]로 하루 ${CHANGE_LIMIT}번까지 바꿀 수 있어요. 오래 고르면 그것도 폰을 보는 시간이라 횟수를 정해 두었어요.` },
  { title: '타이머를 켜고 폰을 내려놓아요', text: '[이걸로 할게요]를 누르면 타이머가 시작돼요. 화면을 꺼도 시간은 정확하게 흘러가니, 폰은 잠시 내려놓고 딴짓에 집중해요.' },
  { title: '다 하면 도장을 꾹', text: '[다 했어요, 도장 찍기]를 누르면 이번 주 도장판에 도장이 찍혀요. 도장판은 이미지로 공유할 수도 있어요.' }
];

export const metadata = pageMeta({ path: PATHS.guide, title: '숏폼 대신 딴짓 뽑는 법 - 이용 방법 | 도파민 메뉴판', description: DESC, ogTitle: '이용 방법 | 도파민 메뉴판' });

/* 이용 방법 → out/guide.html */
export default function GuidePage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'HowTo', name: '도파민 메뉴판으로 숏폼 대신 딴짓 하나 하기', description: DESC,
          inLanguage: 'ko', url: pageUrl(PATHS.guide),
          step: STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text }))
        }}
      />
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container article" aria-labelledby="guideTitle">
          <h1 className="article__title" id="guideTitle">이용 방법</h1>
          <p className="article__lead">숏폼을 열고 싶을 때 여기를 먼저 눌러 보세요. 가입 없이, 다섯 단계면 끝나요.</p>

          <section className="article__section" aria-labelledby="stepsTitle">
            <h2 className="article__heading" id="stepsTitle">딴짓 하나 하기까지</h2>
            <ol className="steps">
              {STEPS.map((s) => (
                <li key={s.title} className="steps__item">
                  <h3 className="steps__title">{s.title}</h3>
                  <p className="steps__text">{s.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="article__section" aria-labelledby="homeTitle">
            <h2 className="article__heading" id="homeTitle">홈 화면에 두면 숏폼 앱보다 먼저 손이 가요</h2>
            <p className="article__text">숏폼을 여는 순간은 대개 손이 먼저 움직여요. 도파민 메뉴판을 숏폼 앱 바로 옆에 두면, 열기 직전에 한 번 더 고를 기회가 생겨요.</p>
            <ul className="article__list">
              <li className="article__item"><strong>아이폰</strong>: Safari 아래쪽 공유 버튼 → [홈 화면에 추가]</li>
              <li className="article__item"><strong>안드로이드</strong>: Chrome 메뉴(⋮) → [홈 화면에 추가] 또는 [앱 설치]</li>
            </ul>
            <p className="article__text">아이폰은 홈 화면에 추가해 두면 7일 넘게 안 열어도 기록이 지워지지 않아요.</p>
          </section>

          <section className="article__section" aria-labelledby="safeTitle">
            <h2 className="article__heading" id="safeTitle">무리하지 않게, 안전하게</h2>
            <ul className="article__list">
              <li className="article__item">딴짓 {COUNTS.total}가지는 모두 준비물 없이 혼자 할 수 있는 것만 골랐어요. 그래도 몸이 불편하면 하지 않아도 괜찮아요.</li>
              <li className="article__item">밖에 나가는 딴짓은 밝은 시간과 익숙한 길에서 해 주세요.</li>
              <li className="article__item">못 한 날이 있어도 괜찮아요. 도장판은 연속 기록을 세지 않고, 이번 주에 한 날만 보여 줘요.</li>
            </ul>
          </section>

          <aside className="article__cta" aria-label="바로 해 보기">
            <p className="article__cta-text">지금 숏폼을 열려고 했다면, 딱 1번만 뽑아 보세요.</p>
            <a className="btn btn--primary btn--block" href={PATHS.home}>메뉴판에서 하나 뽑기</a>
          </aside>
        </article>
      </main>
      <Footer current={PATHS.guide} />
    </>
  );
}

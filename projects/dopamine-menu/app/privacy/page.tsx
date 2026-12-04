import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { pageMeta } from '@/lib/meta';
import { PATHS } from '@/lib/site';

export const metadata = pageMeta({
  path: PATHS.privacy,
  title: '개인정보 처리방침 | 도파민 메뉴판',
  description: '도파민 메뉴판 개인정보 처리방침. 가입 없이 쓰는 서비스로, 뽑은 메뉴와 도장 기록은 이용자 브라우저에만 저장돼요.'
});

/* 개인정보 처리방침 → out/privacy.html (내용을 바꾸면 시행일 · 변경 이력도 함께) */
export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
      <article className="container policy" aria-labelledby="policyTitle">
        <h1 className="policy__title" id="policyTitle">개인정보 처리방침</h1>
        <p className="policy__lead">'도파민 메뉴판'(이하 '서비스')는 가입이나 로그인 없이 쓰는 서비스예요. 이름 · 연락처 · 이메일 같은 개인정보를 받지 않고, 뽑은 메뉴와 도장 기록은 이용자 휴대폰(브라우저) 안에만 저장돼요. 어떤 기능이 많이 쓰이는지는 구글 애널리틱스 방문 통계로만 봐요.</p>

        <section className="policy__section" aria-labelledby="p1">
          <h2 className="policy__heading" id="p1">1. 운영자가 받는 개인정보</h2>
          <p className="policy__text">운영자는 이용자의 개인정보를 받지 않아요. 뽑은 메뉴, 타이머, 도장 기록은 운영자에게 보내지지 않아요. 방문 통계(4번)는 누구인지 알 수 없는 합계로만 봐요.</p>
        </section>

        <section className="policy__section" aria-labelledby="p2">
          <h2 className="policy__heading" id="p2">2. 이용자 휴대폰에 저장되는 정보</h2>
          <p className="policy__text">아래 내용은 서비스를 쓰기 위해 이용자 브라우저의 저장 공간에만 저장돼요.</p>
          <div className="policy__table-wrap">
            <table className="policy__table">
              <caption className="sr-only">휴대폰에 저장되는 정보와 보관 기간</caption>
              <thead>
                <tr><th className="policy__th" scope="col">저장되는 것</th><th className="policy__th" scope="col">보관 기간</th></tr>
              </thead>
              <tbody>
                <tr><td className="policy__td">오늘 뽑은 메뉴, 오늘 남은 바꾸기 횟수</td><td className="policy__td">그날까지 (다음 날 새로 시작)</td></tr>
                <tr><td className="policy__td">최근에 뽑은 메뉴 (같은 메뉴가 바로 다시 나오지 않게)</td><td className="policy__td">시간대별 최근 3개</td></tr>
                <tr><td className="policy__td">진행 중인 타이머 (활동 이름, 시작 시각)</td><td className="policy__td">도장을 찍거나 그만둘 때까지</td></tr>
                <tr><td className="policy__td">이번 주 도장 기록 (날짜, 한 활동)</td><td className="policy__td">그 주까지 (월요일에 새로 시작)</td></tr>
                <tr><td className="policy__td">고른 장소 (집 안에서 / 밖에 나가서 / 어디서든)</td><td className="policy__td">다시 고를 때까지</td></tr>
                <tr><td className="policy__td">처음 소개를 봤는지 여부</td><td className="policy__td">계속 (다시 안 띄우려고)</td></tr>
                <tr><td className="policy__td">홈 화면에 추가 안내를 닫은 시각 또는 추가 여부</td><td className="policy__td">계속 (안내를 7일 동안, 추가했다면 다시 안 띄우려고)</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="policy__section" aria-labelledby="p3">
          <h2 className="policy__heading" id="p3">3. 접속할 때 자동으로 처리되는 정보</h2>
          <p className="policy__text">화면을 보내 드리는 과정에서 접속 주소(IP), 브라우저 종류, 접속 시각 같은 정보가 사이트를 전달하는 업체(Amazon Web Services)와 글꼴을 전달하는 업체(jsDelivr)의 시스템에서 처리될 수 있어요. 이 정보는 화면 전달과 보안에만 쓰이고, 운영자는 이것으로 이용자가 누구인지 알아보지 않아요.</p>
        </section>

        <section className="policy__section" aria-labelledby="p4">
          <h2 className="policy__heading" id="p4">4. 방문 통계 (구글 애널리틱스)</h2>
          <p className="policy__text">어떤 페이지와 기능이 많이 쓰이는지 알고 서비스를 고치기 위해 구글 애널리틱스를 써요. 이름이나 연락처처럼 이용자가 누구인지 알 수 있는 정보는 보내지 않고, 운영자는 합계 통계만 봐요.</p>
          <ul className="policy__list">
            <li className="policy__item">모으는 것: 본 페이지, 머문 시간, 들어온 경로(검색 등), 기기 · 브라우저 · 화면 크기, 대략적인 지역(도시 단위), 버튼 사용 기록(뽑기 · 시작 · 도장 · 공유 · 홈 화면 추가를 누른 횟수와 고른 시간대 · 장소 · 활동 종류). 뽑은 활동의 이름과 도장 목록은 보내지 않아요.</li>
            <li className="policy__item">쿠키: 같은 브라우저의 다시 방문을 구분하려고 구글 애널리틱스 쿠키(_ga 등)를 써요. 쿠키는 최대 2년, 통계 데이터는 14개월 동안 보관한 뒤 지워져요.</li>
            <li className="policy__item">맞춤 광고에는 쓰지 않아요. 구글 계정과 연결하는 기능(Google 신호 데이터)은 꺼 두었어요.</li>
            <li className="policy__item">국외 처리: 위 정보는 접속할 때 인터넷으로 Google LLC(미국)의 서버로 보내져 처리 · 보관돼요. 목적과 보관 기간은 위와 같아요. 원하지 않으면 아래 방법으로 막을 수 있어요.</li>
            <li className="policy__item">막는 방법: <a className="policy__link" href="https://tools.google.com/dlpage/gaoptout?hl=ko" target="_blank" rel="noopener noreferrer">구글 애널리틱스 차단 부가기능<span className="sr-only"> (새 창으로 열림)</span></a>을 설치하거나, 브라우저 설정에서 쿠키를 막으면 돼요. 막아도 서비스는 똑같이 쓸 수 있어요.</li>
          </ul>
        </section>

        <section className="policy__section" aria-labelledby="p5">
          <h2 className="policy__heading" id="p5">5. 광고와 쿠키</h2>
          <p className="policy__text">서비스는 화면 아래쪽 한 곳에 구글 애드센스 광고를 보여 줄 수 있어요.</p>
          <ul className="policy__list">
            <li className="policy__item">구글을 비롯한 제3자 광고 업체는 쿠키를 써서, 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여 줄 수 있어요.</li>
            <li className="policy__item">구글이 광고 쿠키를 쓰는 방식은 <a className="policy__link" href="https://policies.google.com/technologies/ads?hl=ko" target="_blank" rel="noopener noreferrer">구글 광고 정책<span className="sr-only"> (새 창으로 열림)</span></a>에서 볼 수 있어요.</li>
            <li className="policy__item">맞춤 광고를 원하지 않으면 <a className="policy__link" href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">구글 광고 설정<span className="sr-only"> (새 창으로 열림)</span></a>에서 끄거나, 브라우저 설정에서 쿠키를 막을 수 있어요.</li>
            <li className="policy__item">뽑은 메뉴와 도장 기록은 광고에 쓰이지 않고, 구글로 보내지지 않아요.</li>
          </ul>
        </section>

        <section className="policy__section" aria-labelledby="p6">
          <h2 className="policy__heading" id="p6">6. 정보를 지우는 방법</h2>
          <p className="policy__text">브라우저 설정에서 이 사이트의 데이터(쿠키 및 사이트 데이터)를 삭제하면 뽑은 메뉴, 타이머, 도장 기록과 방문 통계 쿠키가 모두 지워져요. 지운 정보는 운영자도 되살릴 수 없어요.</p>
        </section>

        <section className="policy__section" aria-labelledby="p7">
          <h2 className="policy__heading" id="p7">7. 개인정보 보호책임자 · 문의</h2>
          <ul className="policy__list">
            <li className="policy__item">개인정보 보호책임자: 서비스 운영자</li>
            <li className="policy__item">이메일: <a className="policy__link" href="mailto:kjwworks92@naver.com">kjwworks92@naver.com</a></li>
          </ul>
          <p className="policy__text">개인정보 침해에 대한 신고나 상담은 아래 기관에도 하실 수 있어요.</p>
          <ul className="policy__list">
            <li className="policy__item">개인정보침해신고센터: privacy.kisa.or.kr, 국번 없이 118</li>
            <li className="policy__item">개인정보분쟁조정위원회: www.kopico.go.kr, 1833-6972</li>
          </ul>
        </section>

        <section className="policy__section" aria-labelledby="p8">
          <h2 className="policy__heading" id="p8">8. 방침이 바뀔 때</h2>
          <p className="policy__text">이 방침이 바뀌면 바뀌는 날 7일 전부터 이 페이지에 알려 드려요.</p>
        </section>

        <p className="policy__date">시행일: 2026년 12월 1일</p>
        <a className="btn btn--block policy__back" href="/">도파민 메뉴판으로 돌아가기</a>
      </article>
      </main>
      <Footer current={PATHS.privacy} />
    </>
  );
}

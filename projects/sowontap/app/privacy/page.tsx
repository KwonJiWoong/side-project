import type { Metadata } from 'next';

export const metadata: Metadata = { alternates: { canonical: '/privacy/' }, title: '개인정보처리방침 · 소원탑' };

// 내용을 바꾸면 PLAN.md 9장과 services/sowontap-api(보관 기간)도 같이 맞춰요
export default function PrivacyPage() {
  return (
    <main className="doc">
      <p className="doc__back"><a href="/">소원탑으로 돌아가기</a></p>
      <h1 className="doc__title">소원탑 개인정보처리방침</h1>
      <p>소원탑은 회원가입과 로그인이 없어요. 이름, 전화번호, 이메일을 받지 않아요.</p>

      <h2 className="doc__head">서버에 저장하는 것</h2>
      <ul className="doc__list">
        <li>기기마다 무작위로 만든 익명 번호. 누구인지 알 수 없는 번호예요.</li>
        <li>계곡에 남긴 탑의 모양(높이 포함)과 돌을 놓은 과정, 소원의 종류(건강·합격 등), 남긴 날짜</li>
        <li>접속 기록(IP 주소, 접속 시각, 브라우저 종류). 오류를 확인하고 도배를 막는 데만 써요.</li>
      </ul>

      <h2 className="doc__head">서버에 저장하지 않는 것</h2>
      <ul className="doc__list">
        <li>직접 적은 소원 글. 이 기기의 브라우저에만 남고 서버로 보내지 않아요.</li>
        <li>지금 쌓고 있는 모습. 같은 계곡에 있는 사람에게 전달만 하고 저장하지 않아요.</li>
      </ul>

      <h2 className="doc__head">자랑하기 그림</h2>
      <p>자랑하기 그림은 이 기기에서 만들어지고 서버에 올라가지 않아요. 어디에 보낼지는 직접 고르게 돼요. 그림에 소원 글은 들어가지 않아요.</p>

      <h2 className="doc__head">보관 기간</h2>
      <p>남긴 탑은 30일, 접속 기록은 14일 뒤에 지워요.</p>

      <h2 className="doc__head">보관 위치</h2>
      <p>아마존웹서비스(AWS)의 호주 시드니 서버에 저장해요.</p>

      <h2 className="doc__head">지우고 싶을 때</h2>
      <p>소원탑 화면의 메뉴 → &lsquo;조작 설정&rsquo;에서 &lsquo;계곡에 올린 내 탑 지우기&rsquo;를 누르면, 이 기기에서 올린 탑이 서버에서 바로 지워져요. 브라우저 기록이 지워져 그 버튼으로 지울 수 없을 때에도 탑은 30일 뒤에 사라져요.</p>

      <h2 className="doc__head">방문 통계 (구글 애널리틱스)</h2>
      <p>어떤 기능이 많이 쓰이는지 알고 서비스를 고치기 위해 구글 애널리틱스를 써요. 이름이나 연락처처럼 누구인지 알 수 있는 정보는 보내지 않고, 운영자는 합계 통계만 봐요.</p>
      <ul className="doc__list">
        <li>모으는 것: 본 페이지, 머문 시간, 들어온 경로(검색 등), 기기 · 브라우저 · 화면 크기, 대략적인 지역(도시 단위), 사용 기록(탑을 남긴 횟수와 그때의 돌 · 소원 개수, 돌이 더 떠오른 횟수, 쌓는 모습을 다시 본 횟수, 자랑하기를 누른 횟수). 소원 글과 소원의 종류는 보내지 않아요.</li>
        <li>쿠키: 같은 브라우저의 다시 방문을 구분하려고 구글 애널리틱스 쿠키(_ga 등)를 써요. 쿠키는 최대 2년, 통계 데이터는 최대 14개월 동안 보관한 뒤 지워져요.</li>
        <li>맞춤 광고에는 쓰지 않아요. 구글 계정과 연결하는 기능(Google 신호 데이터)은 쓰지 않아요.</li>
        <li>국외 처리: 위 정보는 접속할 때 인터넷으로 Google LLC(미국)의 서버로 보내져 처리 · 보관돼요. 목적과 보관 기간은 위와 같아요.</li>
        <li>막는 방법: <a href="https://tools.google.com/dlpage/gaoptout?hl=ko" target="_blank" rel="noopener noreferrer">구글 애널리틱스 차단 부가기능<span className="sr-only"> (새 창으로 열림)</span></a>을 설치하거나, 브라우저 설정에서 쿠키를 막으면 돼요. 막아도 소원탑은 똑같이 쓸 수 있어요.</li>
      </ul>

      <h2 className="doc__head">후원</h2>
      <p>후원 송금은 카카오페이에서 이뤄져요. 소원탑은 카드 · 계좌 같은 결제 정보를 받지 않아요.</p>

      <h2 className="doc__head">광고</h2>
      <p>광고는 싣지 않아요.</p>

      <p className="doc__foot">운영자 작은 웹을 만드는 사람 · 문의 kjwworks92@naver.com · 시행일 2027년 1월 1일 · <a href="/about/">소개</a> · <a href="/terms/">이용약관</a></p>
    </main>
  );
}

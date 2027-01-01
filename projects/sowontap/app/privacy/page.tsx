import type { Metadata } from 'next';

export const metadata: Metadata = { title: '개인정보처리방침 · 소원탑' };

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
        <li>계곡에 남긴 탑의 모양과 돌을 놓은 과정, 소원의 종류(건강·합격 등), 남긴 날짜</li>
        <li>접속 기록(IP 주소, 접속 시각, 브라우저 종류). 오류를 확인하고 도배를 막는 데만 써요.</li>
      </ul>

      <h2 className="doc__head">서버에 저장하지 않는 것</h2>
      <ul className="doc__list">
        <li>직접 적은 소원 글. 이 기기의 브라우저에만 남고 서버로 보내지 않아요.</li>
        <li>지금 쌓고 있는 모습. 같은 계곡에 있는 사람에게 전달만 하고 저장하지 않아요.</li>
      </ul>

      <h2 className="doc__head">보관 기간</h2>
      <p>남긴 탑은 30일, 접속 기록은 14일 뒤에 지워요.</p>

      <h2 className="doc__head">보관 위치</h2>
      <p>아마존웹서비스(AWS)의 호주 시드니 서버에 저장해요.</p>

      <h2 className="doc__head">지우고 싶을 때</h2>
      <p>소원탑 화면의 메뉴에서 &lsquo;계곡에 올린 내 탑 지우기&rsquo;를 누르면, 이 기기에서 올린 탑이 서버에서 바로 지워져요. 브라우저 기록이 지워져 그 버튼으로 지울 수 없을 때에도 탑은 30일 뒤에 사라져요.</p>

      <h2 className="doc__head">광고 · 분석 도구</h2>
      <p>쓰지 않아요.</p>

      <p className="doc__foot">운영자 권지웅 · 문의 kjwworks92@naver.com · 시행일 2027년 1월 1일</p>
    </main>
  );
}

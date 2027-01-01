import type { Metadata } from 'next';

export const metadata: Metadata = { alternates: { canonical: '/terms/' }, title: '이용약관 · 소원탑' };

// 내용을 바꾸면 시행일도 고치고 PLAN.md에 적어요. 보관 기간은 처리방침·서버(KEEP_DAYS)와 같아야 해요
export default function TermsPage() {
  return (
    <main className="doc">
      <p className="doc__back"><a href="/">소원탑으로 돌아가기</a></p>
      <h1 className="doc__title">소원탑 이용약관</h1>
      <p>소원탑(sowontop.com, 아래에서는 &lsquo;서비스&rsquo;)을 쓰는 데 필요한 약속이에요. 서비스를 쓰면 이 약관에 동의한 것으로 봐요.</p>

      <h2 className="doc__head">1. 서비스</h2>
      <ul className="doc__list">
        <li>돌탑을 쌓고 소원을 적어 계곡에 남기는 웹 서비스예요. 가입 없이 무료로 쓸 수 있어요.</li>
        <li>개인이 운영하는 서비스라 쉬는 시간 없이 늘 열려 있다고 약속하지는 못해요.</li>
      </ul>

      <h2 className="doc__head">2. 남긴 탑</h2>
      <ul className="doc__list">
        <li>&lsquo;계곡에 남기기&rsquo;를 하면 탑의 모양, 쌓은 과정, 소원의 종류가 다른 이용자에게 30일 동안 보여요. 직접 적은 소원 글은 보이지 않아요.</li>
        <li>남긴 탑은 메뉴 → &lsquo;조작 설정&rsquo;의 &lsquo;계곡에 올린 내 탑 지우기&rsquo;로 언제든 지울 수 있어요.</li>
        <li>이 기기에 남는 탑·소원 글·기록은 브라우저에 저장돼요. 브라우저 기록을 지우거나 기기를 바꾸면 사라지고, 운영자가 되살려 드릴 수 없어요.</li>
        <li>운영자는 남긴 탑의 모습을 서비스 안에서 보여 주고, 서비스를 알리는 글이나 그림에 쓸 수 있어요. 누가 남겼는지는 알 수 없고 밝히지도 않아요.</li>
      </ul>

      <h2 className="doc__head">3. 하지 말아 주세요</h2>
      <ul className="doc__list">
        <li>프로그램으로 탑을 마구 올리거나 서버에 지나치게 많은 요청을 보내는 일</li>
        <li>높이나 기록을 꾸며서 올리려는 일, 서비스를 망가뜨리거나 다른 사람이 쓰지 못하게 하는 일</li>
        <li>이런 일이 있으면 해당 탑을 지우거나 접속을 막을 수 있어요.</li>
      </ul>

      <h2 className="doc__head">4. 바뀌거나 멈출 때</h2>
      <ul className="doc__list">
        <li>기능은 미리 알리지 않고 바뀌거나 없어질 수 있어요.</li>
        <li>서비스를 닫게 되면 화면에 미리 알릴게요.</li>
        <li>약관이 바뀌면 이 페이지에 바뀐 내용과 시행일을 적어요.</li>
      </ul>

      <h2 className="doc__head">5. 책임</h2>
      <ul className="doc__list">
        <li>무료로 있는 그대로 드리는 서비스예요. 서비스가 멈추거나 남긴 탑·기록이 사라져 생긴 손해는, 운영자가 일부러 그랬거나 크게 잘못한 경우가 아니면 책임지지 않아요.</li>
        <li>소원탑은 놀이예요. 소원이 이루어지는 것을 약속하지 않아요.</li>
      </ul>

      <h2 className="doc__head">6. 후원</h2>
      <ul className="doc__list">
        <li>후원은 하고 싶은 분만 하는 것이고, 대가가 없어요. 후원해도 소원탑에서 달라지거나 받는 것은 없어요.</li>
        <li>송금은 카카오페이에서 이뤄져요.</li>
      </ul>

      <h2 className="doc__head">7. 개인정보</h2>
      <p>무엇을 모으고 얼마나 보관하는지는 <a href="/privacy/">개인정보처리방침</a>에 적혀 있어요.</p>

      <p className="doc__foot">운영자 작은 웹을 만드는 사람 · 문의 kjwworks92@naver.com · 시행일 2027년 1월 1일</p>
    </main>
  );
}

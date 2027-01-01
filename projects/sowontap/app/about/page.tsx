import type { Metadata } from 'next';
import DonateCard, { DONATE_TEXT, DONATE_URL } from '../../src/components/DonateCard';

export const metadata: Metadata = { alternates: { canonical: '/about/' }, title: '소개 · 소원탑', description: '소원탑이 어떤 곳인지, 어떻게 쌓는지, 무엇이 남는지 알려 드려요.' };

// 여기 적은 내용이 바뀌면 PLAN.md와 SNS.md의 "글에 써도 되는 사실"도 같이 맞춰요
export default function AboutPage() {
  return (
    <main className="doc">
      <p className="doc__back"><a href="/">소원탑으로 돌아가기</a></p>
      <h1 className="doc__title">소원탑은 이런 곳이에요</h1>
      <p>계곡의 바위 위에 돌을 하나씩 올려 탑을 쌓고, 소원을 빌어 두는 곳이에요. 점수도, 시간 제한도 없어요. 무너지면 다시 올리면 돼요.</p>

      <h2 className="doc__head">쌓는 법</h2>
      <ul className="doc__list">
        <li>돌을 눌러 집고, 바위 가운데로 옮겨 내려놓아요. 돌 둘레의 손잡이로 돌리고 기울일 수 있어요.</li>
        <li>PC에서는 W A S D로 옮기고 Q E로 돌려요. 화면 왼쪽 아래에 자판 안내가 있어요.</li>
        <li>돌 세 개 이상이 가만히 서면 &lsquo;계곡에 남기기&rsquo;가 나타나요.</li>
        <li>처음에는 돌이 다섯 개예요. 다 쌓으면 하나씩 더 떠올라 여덟 개까지 늘어요.</li>
        <li>가끔 색다른 돌이 섞여 나오고, 아주 드물게 금빛 돌이나 수정 돌이 나와요.</li>
      </ul>

      <h2 className="doc__head">소원과 남긴 탑</h2>
      <ul className="doc__list">
        <li>탑 하나에 소원을 세 개까지 빌 수 있어요. 하루에 탑 하나를 남겨요.</li>
        <li>직접 적은 소원 글은 이 기기에만 남아요. 다른 사람에게는 탑의 모양과 소원의 종류만 보여요.</li>
        <li>남긴 탑은 계곡에 30일 동안 서 있어요. 다른 사람이 남긴 탑을 누르면 쌓는 모습을 다시 볼 수 있어요.</li>
        <li>같은 때 들어온 사람이 있으면 옆 바위에서 쌓는 모습이 보여요.</li>
        <li>탑을 남기면 그 모습을 그림으로 저장하거나 보낼 수 있어요.</li>
      </ul>

      <h2 className="doc__head">계곡의 시간</h2>
      <p>계곡은 지금 시각을 따라 낮과 밤이 바뀌어요. 밤에는 등불이 켜져요.</p>

      <h2 className="doc__head">아이폰에서 쓸 때</h2>
      <p>아이폰 사파리는 일주일쯤 들르지 않으면 기기에 남긴 탑과 소원 글을 지워요. 메뉴 → &lsquo;조작 설정&rsquo;의 &lsquo;홈 화면에 추가&rsquo;를 따라 해 두면 지워지지 않아요.</p>

      <h2 className="doc__head">만든 사람</h2>
      <p>한 사람이 만들고 운영해요. 가입도 광고도 없어요. 불편한 점이나 바라는 점은 메일로 알려 주세요.</p>

      <h2 className="doc__head" id="donate">응원하기</h2>
      <div className="doc__donate">
        <div>
          <p>{DONATE_TEXT}</p>
          <p><a href={DONATE_URL} target="_blank" rel="noopener noreferrer">카카오페이로 후원하기<span className="sr-only"> (새 창)</span></a></p>
        </div>
        <DonateCard />
      </div>

      <p className="doc__foot">운영자 작은 웹을 만드는 사람 · 문의 kjwworks92@naver.com · <a href="/privacy/">개인정보처리방침</a> · <a href="/terms/">이용약관</a></p>
    </main>
  );
}

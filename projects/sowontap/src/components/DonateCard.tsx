// 후원 카드: 카카오페이 송금 QR. 소개 페이지와 '응원하기' 창이 같이 써요.
// QR은 찍는 카메라가 읽어야 해서, 낮·밤과 상관없이 늘 흰 카드 위에 둬요.
export const DONATE_URL = 'https://qr.kakaopay.com/281006011000052459537957';
export const DONATE_TEXT = '소원탑이 마음에 드셨다면 커피 한 잔 값으로 응원해 주세요. 보내 주신 마음은 서버 운영비에 보탤게요.';

export default function DonateCard() {
  return (
    <div className="donate">
      <p className="donate__pay">카카오페이</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="donate__qr" src="/donate-qr.png" alt="카카오페이 송금 QR 코드. 폰 카메라로 찍으면 송금 화면이 열려요" width={240} height={240} loading="lazy" />
      <p className="donate__name">소원탑</p>
    </div>
  );
}

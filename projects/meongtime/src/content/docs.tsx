// ===== 문서 페이지 본문 (소개 · 개인정보 처리방침 · 이용약관) =====
// 운영자·이메일·시행일은 src/lib/site.ts 에서 바꿈
import { EMAIL, UPDATED } from '@/lib/site';

export type DocMeta = { title: string; desc: string };

export function AboutKo() {
  return (
    <>
      <h1 className="doc__title">가만히 소개</h1>
      <p className="doc__lead">가만히는 아무것도 안 해도 되는 화면이에요. 풍경 하나를 켜두고 바라보기만 하면 돼요.</p>

      <section aria-labelledby="a1">
      <h2 id="a1">이런 사이트예요</h2>
      <p>모닥불, 비 오는 창문, 눈 내리는 밤 가운데 하나를 고르면 화면 가득 풍경이 펼쳐져요. 원하면 잔잔한 소리를 켜고, 타이머를 5분 단위로 더하고 빼서 최대 3시간까지 맞출 수도 있어요.</p>
      <p>로그인도 설치도 필요 없어요. 풍경과 소리는 영상이나 녹음 파일이 아니라 코드로 그때그때 그려내서 가볍게 열려요.</p>
      </section>

      <section aria-labelledby="a2">
      <h2 id="a2">이름 이야기</h2>
      <p>한국어 이름 ‘가만히’는 잠깐 가만히 있어도 괜찮다는 뜻이에요. 영어 이름 Space Out은 서울 한강에서 열리는 ‘멍때리기 대회’의 영어 이름(Space Out Competition)에서 따왔어요. 아무것도 하지 않는 시간을 즐기는 한국의 ‘멍’ 문화를 누구나 쉽게 맛볼 수 있으면 좋겠다는 마음을 담았어요.</p>
      </section>

      <section aria-labelledby="a3">
      <h2 id="a3">이렇게 써 보세요</h2>
      <ul>
      <li>점심시간이나 일하는 중간에 5분만 멍때리기</li>
      <li>모니터 한쪽 창에 모닥불을 켜두고 집중하기</li>
      <li>자기 전에 눈 내리는 밤을 보며 하루 마무리하기</li>
      </ul>
      <p>소리는 일부러 아주 작게 시작해요. 볼륨은 천천히 올려 주세요.</p>
      </section>

      <section aria-labelledby="contact">
      <h2 id="contact">문의</h2>
      <p>불편한 점이나 바라는 풍경이 있으면 편하게 알려 주세요.</p>
      <div className="doc__box">
      <p>운영자: 작은 웹을 만드는 사람</p>
      <p>이메일: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </div>
      </section>
    </>
  );
}

export function AboutEn() {
  return (
    <>
      <h1 className="doc__title">About Space Out</h1>
      <p className="doc__lead">Space Out is a screen where you don’t have to do anything. Pick a scene and just watch.</p>

      <section aria-labelledby="a1">
      <h2 id="a1">What it is</h2>
      <p>Choose a campfire, a rainy window or a snowy night and the scene fills your screen. Turn on gentle sound if you like, and set a timer by adding or taking away time, up to 3 hours.</p>
      <p>No sign-up and nothing to install. The scenes and sounds are drawn by code as you watch, not played from video or audio files, so the site stays light.</p>
      </section>

      <section aria-labelledby="a2">
      <h2 id="a2">The name</h2>
      <p>The name comes from Seoul’s Space Out Competition (멍때리기 대회), held by the Han River. In Korean, “meong” (멍) is the feeling of blankly gazing at something and letting your mind rest. We wanted anyone, anywhere, to be able to try it. Its Korean name, Gamanhi (가만히), simply means “staying still”.</p>
      </section>

      <section aria-labelledby="a3">
      <h2 id="a3">Ways to use it</h2>
      <ul>
      <li>Take a five-minute break at lunch or between tasks</li>
      <li>Keep a campfire running in a small window while you focus</li>
      <li>Wind down before bed with a snowy night</li>
      </ul>
      <p>Sound starts very quietly on purpose. Turn it up slowly.</p>
      </section>

      <section aria-labelledby="contact">
      <h2 id="contact">Contact</h2>
      <p>Questions, problems or a scene you’d love to see? Let us know.</p>
      <div className="doc__box">
      <p>Operator: Small Web Maker (작은 웹을 만드는 사람)</p>
      <p>Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </div>
      </section>
    </>
  );
}

export function PrivacyKo() {
  return (
    <>
      <h1 className="doc__title">개인정보 처리방침</h1>
      <p className="doc__meta">시행일: {UPDATED}</p>
      <p className="doc__lead">가만히(Space Out, 이하 ‘사이트’)는 이용자의 개인정보를 소중히 여기며, 「개인정보 보호법」 등 관련 법령을 지켜요.</p>

      <section aria-labelledby="p1">
      <h2 id="p1">1. 수집하는 개인정보</h2>
      <p>사이트는 회원가입이나 로그인 없이 이용할 수 있으며, 운영자가 이름·이메일·전화번호 같은 개인정보를 직접 수집하지 않아요.</p>
      <p>이용자가 이메일로 문의하는 경우에만, 답변을 위해 보낸 이메일 주소와 문의 내용을 받아요. 이 정보는 답변이 끝난 뒤 1년 안에 지워요.</p>
      </section>

      <section aria-labelledby="p2">
      <h2 id="p2">2. 브라우저에 저장하는 정보</h2>
      <p>편리하게 쓸 수 있도록 아래 정보를 이용자의 브라우저(localStorage)에만 저장해요. 이 정보는 서버로 보내지 않으며 운영자도 볼 수 없어요.</p>
      <div className="doc__table-wrap">
      <table>
      <thead><tr><th scope="col">이름</th><th scope="col">내용</th></tr></thead>
      <tbody>
      <tr><td><code>meong:settings</code></td><td>마지막으로 고른 풍경, 타이머, 소리 켜짐 여부, 볼륨</td></tr>
      <tr><td><code>meong:log</code></td><td>날짜별 멍때린 시간 (최근 60일)</td></tr>
      <tr><td><code>meong:lang</code></td><td>직접 고른 언어</td></tr>
      <tr><td><code>meong:toast</code></td><td>첫 안내 문구를 봤는지 여부</td></tr>
      </tbody>
      </table>
      </div>
      <p>브라우저 설정에서 사이트 데이터를 지우면 모두 삭제돼요.</p>
      </section>

      <section aria-labelledby="p3">
      <h2 id="p3">3. 광고와 쿠키</h2>
      <p>사이트는 운영비 마련을 위해 Google AdSense 등 제3자 광고를 게재할 수 있어요. 이때 Google과 광고 파트너는 쿠키를 사용해 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여줄 수 있어요.</p>
      <ul>
      <li>Google이 광고 쿠키를 쓰는 방식: <a href="https://policies.google.com/technologies/ads?hl=ko" rel="noopener noreferrer" target="_blank">Google 광고 정책</a></li>
      <li>맞춤 광고 끄기: <a href="https://adssettings.google.com/" rel="noopener noreferrer" target="_blank">Google 광고 설정</a> 또는 <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a></li>
      </ul>
      <p>유럽 경제 지역(EEA), 영국, 스위스의 이용자에게는 광고 쿠키를 쓰기 전에 동의를 묻는 창을 보여줘요. 동의는 언제든 바꿀 수 있어요.</p>
      </section>

      <section aria-labelledby="p4">
      <h2 id="p4">4. 외부 서비스</h2>
      <ul>
      <li><strong>Google Fonts</strong>: 글꼴을 불러올 때 이용자의 IP 주소와 브라우저 정보가 Google에 전달될 수 있어요.</li>
      <li><strong>호스팅 서비스</strong>: 사이트를 운영하는 서버가 보안과 오류 확인을 위해 접속 기록(IP 주소, 브라우저 정보, 접속 시각)을 자동으로 남길 수 있어요. 운영자는 이를 개인을 알아보는 데 쓰지 않아요.</li>
      </ul>
      </section>

      <section aria-labelledby="p5">
      <h2 id="p5">5. 아동의 개인정보</h2>
      <p>사이트는 만 14세 미만 아동의 개인정보를 일부러 수집하지 않아요.</p>
      </section>

      <section aria-labelledby="p6">
      <h2 id="p6">6. 이용자의 권리</h2>
      <p>문의 과정에서 보낸 정보의 열람·정정·삭제를 원하면 아래 이메일로 요청해 주세요. 빠르게 처리할게요.</p>
      </section>

      <section aria-labelledby="p7">
      <h2 id="p7">7. 개인정보 보호책임자</h2>
      <div className="doc__box">
      <p>이름: 작은 웹을 만드는 사람</p>
      <p>이메일: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </div>
      <p>개인정보 침해 신고나 상담이 필요하면 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118)에도 문의할 수 있어요.</p>
      </section>

      <section aria-labelledby="p8">
      <h2 id="p8">8. 방침의 변경</h2>
      <p>이 방침이 바뀌면 이 페이지에 바뀐 내용과 시행일을 알려요.</p>
      </section>
    </>
  );
}

export function PrivacyEn() {
  return (
    <>
      <h1 className="doc__title">Privacy Policy</h1>
      <p className="doc__meta">Effective: {UPDATED}</p>
      <p className="doc__lead">Space Out (가만히, “the site”) respects your privacy. This policy explains what information is involved when you use the site.</p>

      <section aria-labelledby="p1">
      <h2 id="p1">1. Information we collect</h2>
      <p>You can use the site without signing up or logging in. The operator does not collect personal information such as your name, email address or phone number.</p>
      <p>If you email us, we receive your email address and message only to reply to you, and we delete them within one year after the conversation ends.</p>
      </section>

      <section aria-labelledby="p2">
      <h2 id="p2">2. Information stored in your browser</h2>
      <p>To make the site convenient, the following is saved only in your browser’s localStorage. It is never sent to a server and the operator cannot see it.</p>
      <div className="doc__table-wrap">
      <table>
      <thead><tr><th scope="col">Name</th><th scope="col">Contents</th></tr></thead>
      <tbody>
      <tr><td><code>meong:settings</code></td><td>Your last scene, timer, sound on/off and volume</td></tr>
      <tr><td><code>meong:log</code></td><td>Time spent watching per day (last 60 days)</td></tr>
      <tr><td><code>meong:lang</code></td><td>The language you chose</td></tr>
      <tr><td><code>meong:toast</code></td><td>Whether you have seen the first tip</td></tr>
      </tbody>
      </table>
      </div>
      <p>Clearing site data in your browser settings deletes all of it.</p>
      </section>

      <section aria-labelledby="p3">
      <h2 id="p3">3. Advertising and cookies</h2>
      <p>To cover running costs, the site may show ads from third parties such as Google AdSense. Google and its partners may use cookies to show ads based on your visits to this and other websites.</p>
      <ul>
      <li>How Google uses advertising cookies: <a href="https://policies.google.com/technologies/ads" rel="noopener noreferrer" target="_blank">Google advertising policy</a></li>
      <li>Turn off personalised ads: <a href="https://adssettings.google.com/" rel="noopener noreferrer" target="_blank">Google Ad Settings</a> or <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a></li>
      </ul>
      <p>Visitors from the European Economic Area, the United Kingdom and Switzerland are asked for consent before advertising cookies are used, and can change their choice at any time.</p>
      </section>

      <section aria-labelledby="p4">
      <h2 id="p4">4. Third-party services</h2>
      <ul>
      <li><strong>Google Fonts</strong>: when fonts load, your IP address and browser information may be sent to Google.</li>
      <li><strong>Hosting</strong>: the server hosting the site may automatically keep access logs (IP address, browser information, time of access) for security and troubleshooting. The operator does not use them to identify individuals.</li>
      </ul>
      </section>

      <section aria-labelledby="p5">
      <h2 id="p5">5. Children</h2>
      <p>The site does not knowingly collect personal information from children.</p>
      </section>

      <section aria-labelledby="p6">
      <h2 id="p6">6. Your rights</h2>
      <p>To access, correct or delete information you sent us by email, contact us at the address below.</p>
      </section>

      <section aria-labelledby="p7">
      <h2 id="p7">7. Contact</h2>
      <div className="doc__box">
      <p>Privacy contact: Small Web Maker (작은 웹을 만드는 사람)</p>
      <p>Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </div>
      </section>

      <section aria-labelledby="p8">
      <h2 id="p8">8. Changes</h2>
      <p>If this policy changes, we will post the update and its effective date on this page.</p>
      </section>
    </>
  );
}

export function TermsKo() {
  return (
    <>
      <h1 className="doc__title">이용약관</h1>
      <p className="doc__meta">시행일: {UPDATED}</p>

      <section aria-labelledby="t1">
      <h2 id="t1">1. 목적</h2>
      <p>이 약관은 가만히(Space Out, 이하 ‘사이트’)를 이용할 때 지켜야 할 내용을 정해요. 사이트를 이용하면 이 약관에 동의한 것으로 봐요.</p>
      </section>

      <section aria-labelledby="t2">
      <h2 id="t2">2. 서비스 내용</h2>
      <ul>
      <li>사이트는 풍경 화면, 배경 소리, 타이머, 멍때린 시간 기록을 무료로 제공해요.</li>
      <li>운영자는 더 나은 서비스를 위해 기능을 바꾸거나, 부득이한 경우 서비스를 멈출 수 있어요.</li>
      </ul>
      </section>

      <section aria-labelledby="t3">
      <h2 id="t3">3. 이용할 때 주의할 점</h2>
      <ul>
      <li>소리는 낮은 볼륨에서 시작해 천천히 올려 주세요. 이어폰으로 큰 소리를 오래 들으면 청력에 좋지 않아요.</li>
      <li>운전 중이거나 주의가 필요한 상황에서는 사용하지 마세요.</li>
      <li>사이트를 자동으로 반복 접속하거나, 서버에 부담을 주거나, 광고를 부정하게 누르는 행위는 금지해요.</li>
      </ul>
      </section>

      <section aria-labelledby="t4">
      <h2 id="t4">4. 광고</h2>
      <p>사이트에는 Google AdSense 등 제3자 광고가 실릴 수 있어요. 광고 내용과 광고주와의 거래에 대한 책임은 해당 광고주에게 있어요.</p>
      </section>

      <section aria-labelledby="t5">
      <h2 id="t5">5. 저작권</h2>
      <p>사이트의 디자인, 그림, 소리, 코드, 글의 권리는 운영자에게 있어요. 허락 없이 복제하거나 다른 곳에 배포할 수 없어요.</p>
      </section>

      <section aria-labelledby="t6">
      <h2 id="t6">6. 책임의 범위</h2>
      <p>사이트는 있는 그대로 제공돼요. 운영자는 고의나 중대한 과실이 없는 한, 서비스 중단이나 브라우저에 저장된 기록의 손실 등으로 생긴 손해에 책임지지 않아요.</p>
      </section>

      <section aria-labelledby="t7">
      <h2 id="t7">7. 약관의 변경</h2>
      <p>약관이 바뀌면 시행일 7일 전부터 이 페이지에 알려요.</p>
      </section>

      <section aria-labelledby="t8">
      <h2 id="t8">8. 문의</h2>
      <p>운영자 작은 웹을 만드는 사람 · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </section>
    </>
  );
}

export function TermsEn() {
  return (
    <>
      <h1 className="doc__title">Terms of Use</h1>
      <p className="doc__meta">Effective: {UPDATED}</p>

      <section aria-labelledby="t1">
      <h2 id="t1">1. Purpose</h2>
      <p>These terms set out the rules for using Space Out (가만히, “the site”). By using the site you agree to these terms.</p>
      </section>

      <section aria-labelledby="t2">
      <h2 id="t2">2. The service</h2>
      <ul>
      <li>The site provides calming scenes, ambient sound, a timer and a record of your time, free of charge.</li>
      <li>The operator may change features to improve the site, or suspend it when unavoidable.</li>
      </ul>
      </section>

      <section aria-labelledby="t3">
      <h2 id="t3">3. Using the site safely</h2>
      <ul>
      <li>Sound starts low; raise it slowly. Listening loudly through earphones for long periods can harm your hearing.</li>
      <li>Do not use the site while driving or in situations that need your attention.</li>
      <li>Automated access, placing excessive load on the server and fraudulent ad clicks are not allowed.</li>
      </ul>
      </section>

      <section aria-labelledby="t4">
      <h2 id="t4">4. Advertising</h2>
      <p>The site may show third-party ads such as Google AdSense. Advertisers are responsible for their ads and for any dealings you have with them.</p>
      </section>

      <section aria-labelledby="t5">
      <h2 id="t5">5. Copyright</h2>
      <p>The design, artwork, sound, code and text of the site belong to the operator and may not be copied or redistributed without permission.</p>
      </section>

      <section aria-labelledby="t6">
      <h2 id="t6">6. Limitation of liability</h2>
      <p>The site is provided as is. Except in cases of intent or gross negligence, the operator is not liable for losses from interruptions to the service or loss of records stored in your browser.</p>
      </section>

      <section aria-labelledby="t7">
      <h2 id="t7">7. Changes to these terms</h2>
      <p>If these terms change, we will post the update on this page at least 7 days before it takes effect.</p>
      </section>

      <section aria-labelledby="t8">
      <h2 id="t8">8. Contact</h2>
      <p>Small Web Maker (작은 웹을 만드는 사람) · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </section>
    </>
  );
}

export const DOC_META: Record<string, DocMeta> = {
  'ko/about': { title: '가만히 소개', desc: '가만히(Space Out)는 풍경을 켜두고 바라보며 쉬는 사이트예요. 이름에 담긴 이야기와 쓰는 법, 문의처를 안내해요.' },
  'en/about': { title: 'About Space Out', desc: 'Space Out (가만히) is a place to leave a calm scene running and simply watch. Learn where the name comes from, how to use it and how to get in touch.' },
  'ko/privacy': { title: '개인정보 처리방침', desc: '가만히는 회원가입 없이 이용하며 운영자가 직접 수집하는 개인정보가 없어요. 브라우저 저장 정보, 광고 쿠키, 문의처를 안내해요.' },
  'en/privacy': { title: 'Privacy Policy', desc: 'Space Out needs no account and the operator collects no personal data. Learn what is stored in your browser, how ads and cookies work and how to contact us.' },
  'ko/terms': { title: '이용약관', desc: '가만히(Space Out) 이용약관이에요. 무료 서비스의 내용, 이용 시 주의할 점, 광고, 책임의 범위를 안내해요.' },
  'en/terms': { title: 'Terms of Use', desc: 'The terms for using Space Out (가만히): what the free service includes, things to keep in mind, advertising and limits of liability.' },
};

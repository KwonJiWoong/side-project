import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { PATHS } from '@/lib/site';

export const metadata = { title: '페이지를 찾을 수 없어요 | 도파민 메뉴판', robots: { index: false } };

/* 없는 주소 → out/404.html (CloudFront 오류 페이지) */
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <article className="container ideas">
          <h1 className="ideas__title">페이지를 찾을 수 없어요</h1>
          <p className="ideas__lead">주소가 바뀌었거나 없는 페이지예요. 메뉴판에서 딴짓 하나 골라 볼까요?</p>
          <a className="btn btn--primary btn--block ideas__cta" href={PATHS.home}>메뉴판으로 가기</a>
        </article>
      </main>
      <Footer />
    </>
  );
}

import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { TermsKo, DOC_META } from '@/content/docs';
import { dict } from '@/lib/i18n';
import { buildMetadata } from '@/lib/meta';

const LANG = 'ko';
const { title, desc } = DOC_META['ko/terms'];

export const metadata = buildMetadata(LANG, 'terms/', `${title} | ${dict[LANG].site}`, desc);

export default function Page() {
  return (
    <>
      <SiteHeader lang={LANG} page="terms/" />
      <main id="main" className="container doc">
        <TermsKo />
      </main>
      <SiteFooter lang={LANG} />
    </>
  );
}

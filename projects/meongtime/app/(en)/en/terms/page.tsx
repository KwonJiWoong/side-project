import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { TermsEn, DOC_META } from '@/content/docs';
import { dict } from '@/lib/i18n';
import { buildMetadata } from '@/lib/meta';

const LANG = 'en';
const { title, desc } = DOC_META['en/terms'];

export const metadata = buildMetadata(LANG, 'terms/', `${title} | ${dict[LANG].site}`, desc);

export default function Page() {
  return (
    <>
      <SiteHeader lang={LANG} page="terms/" />
      <main id="main" className="container doc">
        <TermsEn />
      </main>
      <SiteFooter lang={LANG} />
    </>
  );
}

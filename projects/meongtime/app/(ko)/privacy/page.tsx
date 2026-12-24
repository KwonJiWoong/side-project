import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { PrivacyKo, DOC_META } from '@/content/docs';
import { dict } from '@/lib/i18n';
import { buildMetadata } from '@/lib/meta';

const LANG = 'ko';
const { title, desc } = DOC_META['ko/privacy'];

export const metadata = buildMetadata(LANG, 'privacy/', `${title} | ${dict[LANG].site}`, desc);

export default function Page() {
  return (
    <>
      <SiteHeader lang={LANG} page="privacy/" />
      <main id="main" className="container doc">
        <PrivacyKo />
      </main>
      <SiteFooter lang={LANG} />
    </>
  );
}

import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { AboutKo, DOC_META } from '@/content/docs';
import { dict } from '@/lib/i18n';
import { buildMetadata } from '@/lib/meta';

const LANG = 'ko';
const { title, desc } = DOC_META['ko/about'];

export const metadata = buildMetadata(LANG, 'about/', `${title} | ${dict[LANG].site}`, desc);

export default function Page() {
  return (
    <>
      <SiteHeader lang={LANG} page="about/" />
      <main id="main" className="container doc">
        <AboutKo />
      </main>
      <SiteFooter lang={LANG} />
    </>
  );
}

import Home from '@/components/Home';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { dict } from '@/lib/i18n';
import { buildMetadata } from '@/lib/meta';
import { urlFor } from '@/lib/site';

const LANG = 'ko';
const t = dict[LANG];

export const metadata = buildMetadata(LANG, '', t.title, t.desc);

// 구조화 데이터: 웹 앱 + 자주 묻는 질문
const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t.site,
    alternateName: 'Space Out',
    url: urlFor(LANG),
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    inLanguage: LANG,
    description: t.desc,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

export default function Page() {
  return (
    <>
      <SiteHeader lang={LANG} page="" />
      <Home lang={LANG} />
      <SiteFooter lang={LANG} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

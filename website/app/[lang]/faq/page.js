import { t } from '@/lib/i18n';

export async function generateMetadata({ params }) { const { lang } = await params; const d = t(lang); return { title: d.faq.title, alternates: { canonical: `/${lang}/faq` } }; }

export default async function Faq({ params }) {
  const { lang } = await params;
  const d = t(lang);
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="page-head"><div className="wrap"><h1>{d.faq.title}</h1></div></div>
      <section className="section"><div className="wrap"><div className="faq">
        {d.faq.items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div></div></section>
    </>
  );
}

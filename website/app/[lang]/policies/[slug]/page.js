import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/lib/i18n';
import { POLICIES, POLICY_SLUGS } from '@/lib/policies';

export const generateStaticParams = () => POLICY_SLUGS.map((slug) => ({ slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }) { const { lang, slug } = await params; return { title: t(lang).policies[slug], alternates: { canonical: `/${lang}/policies/${slug}` } }; }

const mark = (s) => s.split(/(\[[^\]]+\])/g).map((x, i) => (x.startsWith('[') ? <span key={i} className="tbd">{x}</span> : x));

export default async function Policy({ params }) {
  const { lang, slug } = await params;
  if (!POLICIES[slug]) notFound();
  const d = t(lang);
  return (
    <>
      <div className="page-head"><div className="wrap"><p className="eyebrow">{d.policies.title}</p><h1>{d.policies[slug]}</h1></div></div>
      <section className="section"><div className="wrap prose">
        <nav className="policy-nav">{POLICY_SLUGS.map((k) => <Link key={k} href={`/${lang}/policies/${k}`} aria-current={k === slug ? 'page' : undefined}>{d.policies[k]}</Link>)}</nav>
        {POLICIES[slug][lang].map(([h, p]) => <div key={h}><h2>{h}</h2><p>{mark(p)}</p></div>)}
      </div></section>
    </>
  );
}

import { t } from '@/lib/i18n';
import { PRODUCTS } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';
import ProductCard from '@/components/ProductCard';
import Compare from '@/components/Compare';
import { Icon } from '@/components/Icon';

export const revalidate = 60;
export async function generateMetadata({ params }) { const { lang } = await params; const d = t(lang); return { title: d.shop.title, description: d.shop.lead, alternates: { canonical: `/${lang}/shop` } }; }

export default async function Shop({ params }) {
  const { lang } = await params;
  const d = t(lang);
  const s = await getSettings();
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{d.shop.title}</h1><p className="lead">{d.shop.lead}</p></div></div>
      <section className="section"><div className="wrap">
        <div className="duo">{PRODUCTS.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} d={d} price={s.prices[p.id]} priority={i === 0} />)}</div>
        <p className="note" style={{ marginTop: 16 }}><Icon name="info" />{d.conceptNote}</p>
        <h2 style={{ marginTop: 50 }}>{d.home.diffTitle}</h2>
        <Compare d={d} />
      </div></section>
    </>
  );
}

import { t } from '@/lib/i18n';
import { getSettings, checkoutBlockers } from '@/lib/settings';
import { clientProducts, clientCfg } from '@/lib/client-data';
import CartView from '@/components/CartView';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) { const { lang } = await params; return { title: t(lang).cart.title, robots: { index: false } }; }

export default async function Cart({ params }) {
  const { lang } = await params;
  const d = t(lang);
  const s = await getSettings();
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{d.cart.title}</h1><div className="csteps" aria-label="étapes">{d.ux.steps.map((x, i) => <span key={x} className={i === 0 ? 'on' : i < 0 ? 'done' : ''}>{i > 0 && <em />}<i>{i < 0 ? '✓' : i + 1}</i>{x}</span>)}</div></div></div>
      <section className="section tight"><div className="wrap"><CartView lang={lang} d={d} products={clientProducts(lang)} cfg={clientCfg(s)} blockers={checkoutBlockers(s)} /></div></section>
    </>
  );
}

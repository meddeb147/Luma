import Link from 'next/link';
import { t } from '@/lib/i18n';
import { getSettings, checkoutBlockers } from '@/lib/settings';
import { clientProducts, clientCfg, GOVERNORATES } from '@/lib/client-data';
import CheckoutForm from '@/components/CheckoutForm';
import { Icon } from '@/components/Icon';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) { const { lang } = await params; return { title: t(lang).checkout.title, robots: { index: false } }; }

export default async function Checkout({ params }) {
  const { lang } = await params;
  const d = t(lang);
  const s = await getSettings();
  const blockers = checkoutBlockers(s);
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{d.checkout.title}</h1><div className="csteps" aria-label="étapes">{d.ux.steps.map((x, i) => <span key={x} className={i === 1 ? 'on' : i < 1 ? 'done' : ''}>{i > 0 && <em />}<i>{i < 1 ? '✓' : i + 1}</i>{x}</span>)}</div></div></div>
      <section className="section tight"><div className="wrap">
        {blockers.length ? (
          <div className="box" style={{ maxWidth: 640 }}>
            <div className="alert info"><Icon name="info" /><div>{d.checkout.closed}<br /><span className="small">({blockers.map((b) => d.checkout.closedWhy[b]).join(' · ')})</span></div></div>
            <p style={{ marginTop: 16 }}><Link className="link" href={`/${lang}/contact`}>{d.common.contactUs} →</Link></p>
          </div>
        ) : (
          <CheckoutForm lang={lang} d={d} products={clientProducts(lang)} cfg={clientCfg(s)} governorates={GOVERNORATES} deliveryText={s.deliveryText?.[lang]} />
        )}
      </div></section>
    </>
  );
}

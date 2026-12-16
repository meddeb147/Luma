'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './CartProvider';
import { Icon } from './Icon';
import { fmtDT } from '@/lib/pricing';

// Display-only totals; the server recomputes everything from the owner's settings.
export function useTotals(products, cfg) {
  const { items } = useCart();
  const lines = items.map((it) => ({ ...it, p: products.find((p) => p.id === it.id) })).filter((l) => l.p);
  const priced = lines.every((l) => cfg.prices[l.id] > 0);
  const gross = lines.reduce((a, l) => a + (cfg.prices[l.id] || 0) * l.qty, 0);
  const discount = lines.length === 2 && cfg.duoDiscount > 0 ? Math.min(cfg.duoDiscount, gross) : 0;
  const subtotal = gross - discount;
  const ship = cfg.deliveryFee < 0 ? null : cfg.freeDeliveryFrom > 0 && subtotal >= cfg.freeDeliveryFrom ? 0 : cfg.deliveryFee;
  return { lines, priced, gross, discount, subtotal, ship, total: ship === null ? null : subtotal + ship };
}

export function Summary({ lang, d, t }) {
  return (
    <div className="sum">
      <div><span>{d.cart.subtotal}</span><span>{t.priced ? fmtDT(t.gross, lang) : d.cart.priceTbd}</span></div>
      {t.discount > 0 && <div className="disc"><span>{d.ux.duoLine}</span><span>−{fmtDT(t.discount, lang)}</span></div>}
      <div><span>{d.cart.delivery}</span><span>{t.ship === null ? d.cart.deliveryTbd : t.ship === 0 ? d.cart.free : fmtDT(t.ship, lang)}</span></div>
      <div className="tot"><span>{d.cart.total}</span><span>{t.priced && t.total !== null ? fmtDT(t.total, lang) : '—'}</span></div>
    </div>
  );
}

export default function CartView({ lang, d, products, cfg, blockers }) {
  const { ready, setQty, remove } = useCart();
  const t = useTotals(products, cfg);
  if (!ready) return <p className="muted">…</p>;
  if (!t.lines.length) return (
    <div className="box center"><p>{d.cart.empty}</p><Link href={`/${lang}/shop`} className="btn">{d.common.explore}</Link></div>
  );
  return (
    <div className="cart-grid">
      <div>
        {t.lines.map(({ id, qty, p }) => (
          <div className="line" key={id}>
            <Image src={p.img} alt="" width={168} height={168} />
            <div>
              <div className="top">
                <div><Link href={`/${lang}/products/${p.slug}`} style={{ fontWeight: 600, color: 'var(--plum)' }}>{p.name}</Link>
                  <div className={`acc-${p.accent}`} style={{ marginTop: 6 }}><span className="chip">{p.useArea}</span></div></div>
                <span className="price">{cfg.prices[id] ? fmtDT(cfg.prices[id] * qty, lang) : <span className="price soon">{d.cart.priceTbd}</span>}</span>
              </div>
              <div className="ctl">
                <div className="qty" role="group" aria-label={`${d.common.qty} — ${p.name}`}>
                  <button type="button" aria-label="−" onClick={() => setQty(id, qty - 1, cfg.maxQty)}><Icon name="minus" /></button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="+" onClick={() => setQty(id, qty + 1, cfg.maxQty)}><Icon name="plus" /></button>
                </div>
                <button type="button" className="ibtn" onClick={() => remove(id)}><Icon name="close" size={18} />{d.cart.remove}</button>
              </div>
            </div>
          </div>
        ))}
        <p style={{ marginTop: 18 }}><Link href={`/${lang}/shop`} className="link">← {d.cart.continue}</Link></p>
      </div>
      <aside className="box">
        <h2 style={{ fontSize: '1.6rem' }}>{d.checkout.summary}</h2>
        <Summary lang={lang} d={d} t={t} />
        {blockers.length ? (
          <div className="alert info" style={{ marginTop: 18 }}><Icon name="info" /><div>{d.checkout.closed}<br /><span className="small">({blockers.map((b) => d.checkout.closedWhy[b]).join(' · ')})</span></div></div>
        ) : (
          <Link href={`/${lang}/checkout`} className="btn" style={{ width: '100%', marginTop: 18 }}>{d.cart.checkout}</Link>
        )}
      </aside>
    </div>
  );
}

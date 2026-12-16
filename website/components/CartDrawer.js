'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';
import { useTotals, Summary } from './CartView';
import { Icon } from './Icon';
import { fmtDT } from '@/lib/pricing';

// Slide-in cart that opens after "add to cart", so the client sees the total and can order in one tap.
export default function CartDrawer({ lang, d, products, cfg }) {
  const { drawer, setDrawer, setQty, remove } = useCart();
  const t = useTotals(products, cfg);
  const path = usePathname();
  useEffect(() => { setDrawer(false); }, [path, setDrawer]);
  useEffect(() => {
    if (!drawer) return;
    const k = (e) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', k);
    document.documentElement.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = ''; };
  }, [drawer, setDrawer]);
  if (!drawer) return null;
  const free = cfg.freeDeliveryFrom > 0 && t.priced;
  const left = free ? Math.max(0, cfg.freeDeliveryFrom - t.subtotal) : 0;
  return (
    <div className="cdrawer" role="dialog" aria-modal="true" aria-label={d.ux.added} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
      <div className="cpanel">
        <div className="chead"><span className="cok"><Icon name="check" size={18} /></span><b>{d.ux.added}</b>
          <button className="ibtn" aria-label={d.nav.close} onClick={() => setDrawer(false)} autoFocus><Icon name="close" /></button></div>
        {free && <div className="free"><span>{left > 0 ? d.ux.freeLeft.replace('{x}', fmtDT(left, lang)) : d.ux.freeOk}</span><i><b style={{ width: `${Math.min(100, (t.subtotal / cfg.freeDeliveryFrom) * 100)}%` }} /></i></div>}
        <div className="clines">
          {t.lines.map(({ id, qty, p }) => (
            <div className={`cline acc-${p.accent}`} key={id}>
              <Image src={p.img} alt="" width={140} height={170} />
              <div>
                <b>{p.name}</b>
                <span className="chip" style={{ marginTop: 6 }}>{p.useArea}</span>
                <div className="crow">
                  <div className="qty sm" role="group" aria-label={`${d.common.qty} — ${p.name}`}>
                    <button type="button" aria-label="−" onClick={() => (qty > 1 ? setQty(id, qty - 1, cfg.maxQty) : remove(id))}><Icon name="minus" /></button>
                    <span aria-live="polite">{qty}</span>
                    <button type="button" aria-label="+" onClick={() => setQty(id, qty + 1, cfg.maxQty)}><Icon name="plus" /></button>
                  </div>
                  <span className="price">{cfg.prices[id] ? fmtDT(cfg.prices[id] * qty, lang) : ''}</span>
                </div>
              </div>
            </div>
          ))}
          {!t.lines.length && <p className="muted">{d.cart.empty}</p>}
        </div>
        {t.lines.length > 0 && <div className="cfoot">
          <Summary lang={lang} d={d} t={t} />
          <Link href={`/${lang}/checkout`} className="btn" style={{ width: '100%' }}>{d.cart.checkout}<Icon name="arrow" className="flip" /></Link>
          <div className="crow2"><Link href={`/${lang}/cart`} className="link">{d.ux.viewCart}</Link><button className="link" style={{ border: 0, cursor: 'pointer', font: 'inherit' }} onClick={() => setDrawer(false)}>{d.ux.keep}</button></div>
          <p className="note" style={{ justifyContent: 'center', margin: 0 }}><Icon name="cash" />{d.ux.secure}</p>
        </div>}
      </div>
    </div>
  );
}

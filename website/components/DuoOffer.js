'use client';
import Image from 'next/image';
import { useCart } from './CartProvider';
import { Icon } from './Icon';
import { fmtDT } from '@/lib/pricing';

// "Le Duo": both creams in one click. The saving shown is the owner's real Duo discount (admin → Produits).
export default function DuoOffer({ lang, d, products, cfg, compact }) {
  const { add } = useCart();
  const S = d.sell;
  const [a, b] = products;
  const pa = cfg.prices[a.id], pb = cfg.prices[b.id];
  if (!pa || !pb || cfg.available?.[a.id] === false || cfg.available?.[b.id] === false) return null;
  const full = pa + pb, off = Math.min(cfg.duoDiscount || 0, full), price = full - off;
  const buy = () => { add(a.id, 1, cfg.maxQty, false); add(b.id, 1, cfg.maxQty, true); };
  return (
    <div className={compact ? 'duo-offer compact' : 'duo-offer'}>
      <div className="duo-pics">
        <span className="p1"><Image src={a.img} alt={a.name} width={260} height={320} /></span>
        <span className="plus" aria-hidden="true">+</span>
        <span className="p2"><Image src={b.img} alt={b.name} width={260} height={320} /></span>
      </div>
      <div className="duo-txt">
        <p className="eyebrow">{S.duoEyebrow}</p>
        <h2>{S.duoTitle}</h2>
        <p className="muted">{S.duoText}</p>
        <div className="duo-price">
          <b>{fmtDT(price, lang)}</b>
          {off > 0 && <><s>{fmtDT(full, lang)}</s><span className="save">{S.duoSave.replace('{x}', fmtDT(off, lang))}</span></>}
          <small>{S.duoBoth}</small>
        </div>
        <button type="button" className="btn" onClick={buy}><Icon name="cart" />{S.duoCta}</button>
      </div>
    </div>
  );
}

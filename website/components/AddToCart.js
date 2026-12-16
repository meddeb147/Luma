'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartProvider';
import { Icon } from './Icon';

export default function AddToCart({ id, lang, d, enabled, max = 10 }) {
  const { add } = useCart();
  const router = useRouter();
  const [q, setQ] = useState(1);
  if (!enabled) return <p className="price soon" style={{ margin: 0 }}>{d.common.soon}</p>;
  return (
    <div className="buy" id="buy">
      <div className="qty" role="group" aria-label={d.common.qty}>
        <button type="button" aria-label="−" onClick={() => setQ(Math.max(1, q - 1))}><Icon name="minus" /></button>
        <output aria-live="polite">{q}</output>
        <button type="button" aria-label="+" onClick={() => setQ(Math.min(max, q + 1))}><Icon name="plus" /></button>
      </div>
      <button type="button" className="btn grow" onClick={() => add(id, q, max)}><Icon name="cart" />{d.common.add}</button>
      <button type="button" className="btn ghost full" onClick={() => { add(id, q, max, false); router.push(`/${lang}/checkout`); }}>{d.ux.buyNow}<Icon name="arrow" className="flip" /></button>
    </div>
  );
}

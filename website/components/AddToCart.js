'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useCart } from './CartProvider';
import { Icon } from './Icon';

export default function AddToCart({ id, lang, d, enabled, max = 10 }) {
  const { add } = useCart();
  const [q, setQ] = useState(1);
  const [done, setDone] = useState(false);
  if (!enabled) return <p className="price soon" style={{ margin: 0 }}>{d.common.soon}</p>;
  return (
    <div className="buy">
      <div className="qty" role="group" aria-label={d.common.qty}>
        <button type="button" aria-label="−" onClick={() => setQ(Math.max(1, q - 1))}><Icon name="minus" /></button>
        <output aria-live="polite">{q}</output>
        <button type="button" aria-label="+" onClick={() => setQ(Math.min(max, q + 1))}><Icon name="plus" /></button>
      </div>
      <button type="button" className="btn" onClick={() => { add(id, q, max); setDone(true); setTimeout(() => setDone(false), 2500); }}>
        <Icon name="cart" />{done ? d.common.added : d.common.add}
      </button>
      {done && <Link href={`/${lang}/cart`} className="link">{d.nav.cart} →</Link>}
    </div>
  );
}

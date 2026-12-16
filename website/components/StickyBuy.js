'use client';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { Icon } from './Icon';

// Phone-only bar that appears once the main "add to cart" button has scrolled away.
export default function StickyBuy({ id, name, price, d, max }) {
  const { add } = useCart();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById('buy');
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => { document.body.classList.toggle('has-sticky', show); return () => document.body.classList.remove('has-sticky'); }, [show]);
  return (
    <div className={show ? 'sticky-buy on' : 'sticky-buy'} aria-hidden={!show}>
      <div><b>{name}</b><span className="price">{price}</span></div>
      <button type="button" className="btn" tabIndex={show ? 0 : -1} onClick={() => add(id, 1, max)}><Icon name="cart" />{d.common.add}</button>
    </div>
  );
}

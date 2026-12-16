'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
const KEY = 'luma_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false); // slide-in cart shown after "add to cart"
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) setItems(v.filter((x) => x && x.id && x.qty > 0)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(items)); }, [items, ready]);

  const add = useCallback((id, qty = 1, max = 10, open = true) => {
    setItems((cur) => {
      const f = cur.find((x) => x.id === id);
      if (f) return cur.map((x) => (x.id === id ? { ...x, qty: Math.min(max, x.qty + qty) } : x));
      return [...cur, { id, qty: Math.min(max, qty) }];
    });
    if (open) setDrawer(true);
  }, []);
  const setQty = useCallback((id, qty, max = 10) => setItems((cur) => cur.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(max, qty)) } : x))), []);
  const remove = useCallback((id) => setItems((cur) => cur.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const count = items.reduce((a, x) => a + x.qty, 0);
  return <Ctx.Provider value={{ items, ready, add, setQty, remove, clear, count, drawer, setDrawer }}>{children}</Ctx.Provider>;
}
export const useCart = () => useContext(Ctx);

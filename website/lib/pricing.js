import { productById } from './catalog';

// Server-side totals: prices always come from the owner's settings, never from the browser.
export function computeOrder(items, s) {
  const lines = [];
  const errors = [];
  const seen = new Set();
  for (const it of Array.isArray(items) ? items.slice(0, 5) : []) {
    const p = productById(String(it?.id));
    if (!p || seen.has(p.id)) continue;
    seen.add(p.id);
    const qty = Math.max(1, Math.min(s.maxQty || 10, parseInt(it.qty, 10) || 1));
    const unit = Number(s.prices?.[p.id]) || 0;
    if (!unit) { errors.push(`price:${p.id}`); continue; }
    if (s.available?.[p.id] === false) { errors.push(`unavailable:${p.id}`); continue; }
    lines.push({ id: p.id, name: p.name.fr, qty, unit, total: round(qty * unit) });
  }
  const gross = round(lines.reduce((a, l) => a + l.total, 0));
  // Duo offer: a fixed amount off, once per order, when both creams are in it (never more than the order).
  const discount = lines.length === 2 && s.duoDiscount > 0 ? Math.min(round(s.duoDiscount), gross) : 0;
  const subtotal = round(gross - discount);
  const fee = s.deliveryFee >= 0 ? s.deliveryFee : null;
  const ship = fee === null ? null : s.freeDeliveryFrom > 0 && subtotal >= s.freeDeliveryFrom ? 0 : fee;
  return { lines, errors, gross, discount, subtotal, ship, total: ship === null ? null : round(subtotal + ship) };
}

const round = (n) => Math.round(n * 1000) / 1000;
export const fmtDT = (n, lang = 'fr') => {
  const v = Number(n);
  const s = Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  return lang === 'ar' ? `${s} د.ت` : `${s.replace('.', ',')} DT`;
};

// Pure helpers for the admin dashboard (no database code, so they are easy to test).
import { PRODUCTS, STATUS_IDS } from './catalog';

export const SOLD = ['confirmed', 'shipped', 'delivered']; // counted as sales
const r2 = (n) => Math.round(n * 100) / 100;
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

export function computeStats(orders, now = new Date()) {
  const byStatus = Object.fromEntries(STATUS_IDS.map((s) => [s, 0]));
  const products = Object.fromEntries(PRODUCTS.map((p) => [p.id, { id: p.id, name: p.name.fr, units: 0, revenue: 0, orders: 0 }]));
  const gov = {};
  const phones = {};
  const days = [];
  for (let i = 13; i >= 0; i--) days.push({ day: dayKey(new Date(now - i * 864e5)), orders: 0, revenue: 0 });
  const dayIdx = Object.fromEntries(days.map((d, i) => [d.day, i]));
  const since = (ms) => new Date(now - ms);
  const startToday = new Date(now); startToday.setHours(0, 0, 0, 0);
  let revenue = 0, delivered = 0, pending = 0, sold = 0, today = 0, week = 0, month = 0;

  for (const o of orders) {
    byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    const t = new Date(o.createdAt);
    if (t >= startToday) today++;
    if (t >= since(7 * 864e5)) week++;
    if (t >= since(30 * 864e5)) month++;
    const di = dayIdx[dayKey(t)];
    if (di !== undefined) days[di].orders++;
    if (o.status === 'new') pending += o.total || 0;
    phones[o.phone] = (phones[o.phone] || 0) + 1;
    if (!SOLD.includes(o.status)) continue;
    sold++;
    revenue += o.total || 0;
    if (o.status === 'delivered') delivered += o.total || 0;
    if (di !== undefined) days[di].revenue = r2(days[di].revenue + (o.total || 0));
    const g = o.governorate || '?';
    gov[g] = gov[g] || { id: g, orders: 0, revenue: 0 };
    gov[g].orders++; gov[g].revenue = r2(gov[g].revenue + (o.total || 0));
    for (const l of o.lines || []) {
      const p = products[l.id];
      if (!p) continue;
      p.units += l.qty || 0; p.revenue = r2(p.revenue + (l.total || 0)); p.orders++;
    }
  }
  const decided = byStatus.confirmed + byStatus.shipped + byStatus.delivered + byStatus.returned + byStatus.cancelled;
  return {
    total: orders.length, byStatus, today, week, month,
    revenue: r2(revenue), delivered: r2(delivered), pending: r2(pending),
    avgBasket: sold ? r2(revenue / sold) : 0,
    confirmRate: decided ? Math.round(((decided - byStatus.cancelled) / decided) * 100) : null,
    customers: Object.keys(phones).length,
    repeatCustomers: Object.values(phones).filter((n) => n > 1).length,
    products: Object.values(products),
    governorates: Object.values(gov).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    days,
  };
}

// One row per client, grouped by phone number (the only reliable identifier at checkout).
export function groupCustomers(orders) {
  const map = new Map();
  for (const o of [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))) {
    let c = map.get(o.phone);
    if (!c) {
      c = { phone: o.phone, name: o.name, governorate: o.governorate, city: o.city, address: o.address, lang: o.lang, orders: 0, spent: 0, units: { }, statuses: {}, first: o.createdAt, last: o.createdAt, refs: [] };
      map.set(o.phone, c);
    }
    c.orders++;
    c.first = o.createdAt;
    c.statuses[o.status] = (c.statuses[o.status] || 0) + 1;
    if (c.refs.length < 20) c.refs.push({ _id: String(o._id), ref: o.ref, status: o.status, total: o.total, createdAt: o.createdAt });
    if (SOLD.includes(o.status)) {
      c.spent = r2(c.spent + (o.total || 0));
      for (const l of o.lines || []) c.units[l.id] = (c.units[l.id] || 0) + (l.qty || 0);
    }
  }
  return [...map.values()];
}

const esc = (v) => { const s = v == null ? '' : String(v); return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function ordersCsv(orders, govName = (g) => g) {
  const head = ['Référence', 'Date', 'Statut', 'Cliente', 'Téléphone', 'Gouvernorat', 'Ville', 'Adresse', 'Produits', 'Sous-total', 'Livraison', 'Total', 'Note cliente', 'Note interne'];
  const rows = orders.map((o) => [o.ref, new Date(o.createdAt).toISOString().replace('T', ' ').slice(0, 16), o.status, o.name, o.phone, govName(o.governorate), o.city, o.address,
    (o.lines || []).map((l) => `${l.qty} x ${l.name}`).join(' + '), o.subtotal, o.ship, o.total, o.note, o.adminNote]);
  return '﻿' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n');
}

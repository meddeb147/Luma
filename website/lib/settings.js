import { getDb } from './db';

// Everything here is set by the owner in /admin → Réglages. Defaults are deliberately EMPTY:
// no price, no delivery fee and no payment method is shown until the owner confirms it.
export const DEFAULT_SETTINGS = {
  testPrices: false,          // true = random fictitious prices (test mode)
  ordersOpen: false,          // checkout accepts orders only when true AND prices/delivery/payment are set
  prices: { underarm: 0, intimate: 0 },      // DT; 0 = price not confirmed yet
  available: { underarm: true, intimate: true },
  deliveryFee: -1,            // DT; -1 = not confirmed yet, 0 = free
  freeDeliveryFrom: 0,        // DT; 0 = no free-delivery threshold
  deliveryText: { fr: '', ar: '' },   // courier, coverage, delays (owner text)
  cod: false,                 // cash on delivery confirmed by the owner
  maxQty: 10,
  duoDiscount: 0,             // DT off when both creams are in the same order; 0 = no duo offer
  announcement: { fr: '', ar: '' },   // only a real offer or delivery message
  phone: '', whatsapp: '', email: '', hours: { fr: '', ar: '' },
  instagram: '', facebook: '', tiktok: '',
};

const NUM = ['deliveryFee', 'freeDeliveryFrom', 'maxQty', 'duoDiscount'];
const URLS = ['instagram', 'facebook', 'tiktok'];
const LOC = ['deliveryText', 'announcement', 'hours'];
const strip = (v, max) => String(v ?? '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, max);

export function sanitizeSettings(input) {
  const out = {};
  if (input.testPrices !== undefined) out.testPrices = Boolean(input.testPrices);
  if (input.ordersOpen !== undefined) out.ordersOpen = Boolean(input.ordersOpen);
  if (input.cod !== undefined) out.cod = Boolean(input.cod);
  for (const k of NUM) {
    if (input[k] === undefined || input[k] === '') continue;
    const n = Number(input[k]);
    if (!Number.isFinite(n) || n < -1 || n > 10000) throw new Error(`invalid value: ${k}`);
    out[k] = k === 'maxQty' ? Math.max(1, Math.min(50, Math.round(n))) : Math.round(n * 1000) / 1000;
  }
  for (const group of ['prices', 'available']) {
    if (!input[group]) continue;
    out[group] = {};
    for (const id of ['underarm', 'intimate']) {
      if (input[group][id] === undefined) continue;
      if (group === 'available') out[group][id] = Boolean(input[group][id]);
      else {
        const n = Number(input[group][id]);
        if (!Number.isFinite(n) || n < 0 || n > 10000) throw new Error(`invalid price: ${id}`);
        out[group][id] = Math.round(n * 1000) / 1000;
      }
    }
  }
  for (const k of LOC) {
    if (!input[k]) continue;
    out[k] = { fr: strip(input[k].fr, 400), ar: strip(input[k].ar, 400) };
  }
  for (const k of ['phone', 'whatsapp']) if (input[k] !== undefined) out[k] = String(input[k]).replace(/[^\d+]/g, '').slice(0, 16);
  if (input.email !== undefined) {
    out.email = strip(input.email, 120);
    if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) throw new Error('invalid email');
  }
  for (const k of URLS) {
    if (input[k] === undefined) continue;
    out[k] = strip(input[k], 200);
    if (out[k] && !/^https:\/\//.test(out[k])) throw new Error(`invalid link: ${k} (must start with https://)`);
  }
  return out;
}

const merge = (base, over) => {
  const r = { ...base };
  for (const [k, v] of Object.entries(over || {})) r[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...base[k], ...v } : v;
  return r;
};

// TEST MODE (no ADMIN_PASSWORD): the first time the shop runs on an empty database it opens itself
// with RANDOM test prices so orders can be tested at once. A banner says the prices are fictitious.
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const randomTestSettings = () => ({
  testPrices: true, ordersOpen: true, cod: true,
  prices: { underarm: rnd(29, 49), intimate: rnd(35, 59) },
  deliveryFee: rnd(6, 9),
  duoDiscount: rnd(5, 9),
  deliveryText: { fr: '[TEST] Livraison fictive — prix de test', ar: '[تجربة] توصيل تجريبي — أسعار تجريبية' },
  announcement: { fr: 'Site en test — les prix sont fictifs, aucune commande ne sera livrée.', ar: 'الموقع في مرحلة التجربة — الأسعار تجريبية ولن يتمّ توصيل أيّ طلب.' },
});

export async function getSettings() {
  if (!process.env.MONGODB_URI) return { ...DEFAULT_SETTINGS, _db: false };
  try {
    const db = await getDb();
    let doc = await db.collection('settings').findOne({ _id: 'site' });
    if (!doc && !process.env.ADMIN_PASSWORD) {
      doc = { ...merge(DEFAULT_SETTINGS, randomTestSettings()), updatedAt: new Date() };
      await db.collection('settings').updateOne({ _id: 'site' }, { $setOnInsert: doc }, { upsert: true });
      doc = (await db.collection('settings').findOne({ _id: 'site' })) || doc;
    }
    const { _id, updatedAt, ...rest } = doc || {};
    return { ...merge(DEFAULT_SETTINGS, rest), _db: true };
  } catch (e) {
    console.error('settings:', e.message);
    return { ...DEFAULT_SETTINGS, _db: false };
  }
}

export async function saveSettings(input) {
  const clean = sanitizeSettings(input);
  const db = await getDb();
  const cur = await getSettings();
  const next = merge(cur, clean);
  delete next._db;
  await db.collection('settings').updateOne({ _id: 'site' }, { $set: { ...next, updatedAt: new Date() } }, { upsert: true });
  return getSettings();
}

// What is still missing before the shop can really take orders.
export function checkoutBlockers(s) {
  const missing = [];
  if (!s._db) missing.push('database');
  if (!s.prices.underarm && !s.prices.intimate) missing.push('prices');
  if (s.deliveryFee < 0) missing.push('delivery');
  if (!s.cod) missing.push('payment');
  if (!s.ordersOpen) missing.push('closed');
  return missing;
}
export const canCheckout = (s) => checkoutBlockers(s).length === 0;

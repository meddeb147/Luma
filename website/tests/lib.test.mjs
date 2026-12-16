import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normPhone, validateCustomer, validateMessage } from '../lib/validate.js';
import { computeOrder, fmtDT } from '../lib/pricing.js';
import { sanitizeSettings, checkoutBlockers, DEFAULT_SETTINGS } from '../lib/settings.js';
import { PRODUCTS } from '../lib/catalog.js';
import { DICT } from '../lib/i18n.js';

test('Tunisian phone numbers', () => {
  assert.equal(normPhone('22 123 456'), '22123456');
  assert.equal(normPhone('+216 98-765-432'), '98765432');
  assert.equal(normPhone('0021671234567'), '71234567');
  assert.equal(normPhone('12345678'), null);
  assert.equal(normPhone('2212345'), null);
});

test('customer validation', () => {
  assert.equal(validateCustomer({ name: 'Amel B', phone: '22123456', governorate: 'sfax', city: 'Sfax', address: 'Rue 12, cité X' }).ok, true);
  const bad = validateCustomer({ name: 'A', phone: '1', governorate: 'paris', city: '', address: '' });
  assert.deepEqual(Object.keys(bad.errors).sort(), ['address', 'city', 'governorate', 'name', 'phone']);
});

test('contact validation accepts phone or e-mail', () => {
  assert.equal(validateMessage({ name: 'Sana', contact: 'sana@example.com', message: 'Bonjour, une question ?' }).ok, true);
  assert.equal(validateMessage({ name: 'Sana', contact: '55 123 456', message: 'Bonjour, une question ?' }).ok, true);
  assert.equal(validateMessage({ name: 'Sana', contact: 'nope', message: 'court' }).ok, false);
});

test('pricing comes only from settings; unpriced items are refused', () => {
  const s = { ...DEFAULT_SETTINGS, prices: { underarm: 35, intimate: 0 }, deliveryFee: 7, freeDeliveryFrom: 100 };
  const o = computeOrder([{ id: 'underarm', qty: 2, unit: 1 }, { id: 'intimate', qty: 1 }], s);
  assert.equal(o.subtotal, 70); assert.equal(o.ship, 7); assert.equal(o.total, 77);
  assert.deepEqual(o.errors, ['price:intimate']);
  const free = computeOrder([{ id: 'underarm', qty: 3 }], s);
  assert.equal(free.ship, 0);
  assert.equal(computeOrder([{ id: 'underarm', qty: 999 }], s).lines[0].qty, 10);
  assert.equal(fmtDT(35, 'fr'), '35 DT'); assert.equal(fmtDT(7.5, 'fr'), '7,5 DT');
});

test('defaults keep the shop closed until the owner confirms everything', () => {
  assert.deepEqual(checkoutBlockers({ ...DEFAULT_SETTINGS, _db: false }), ['database', 'prices', 'delivery', 'payment', 'closed']);
  assert.deepEqual(checkoutBlockers({ ...DEFAULT_SETTINGS, _db: true, prices: { underarm: 30, intimate: 0 }, deliveryFee: 0, cod: true, ordersOpen: true }), []);
  assert.throws(() => sanitizeSettings({ instagram: 'http://x' }));
  assert.equal(sanitizeSettings({ prices: { underarm: '39.5' } }).prices.underarm, 39.5);
});

test('exactly two products, no forbidden claims anywhere in copy', () => {
  assert.equal(PRODUCTS.length, 2);
  const all = JSON.stringify([PRODUCTS, DICT]).toLowerCase().replace('pas de promesse « 100 % naturel »', '').replace('لا وعود «طبيعي 100٪»', '');
  for (const bad of ['100 % naturel', '100% natural', 'antibact', 'dermatolog', 'hypoallerg', '99,9', 'longue durée', 'long-lasting', 'gynéco', 'flore vaginale', 'ph vaginal', 'bio ', 'organic']) {
    assert.ok(!all.includes(bad), `forbidden claim found: ${bad}`);
  }
  // intimate copy must never suggest internal use, and must state external-only
  const intimate = JSON.stringify(PRODUCTS[1]).toLowerCase();
  assert.ok(intimate.includes('externe') && intimate.includes('ne pas appliquer à l’intérieur du vagin'));
});

test('French and Arabic dictionaries have the same keys', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]));
  assert.deepEqual(keys(DICT.ar).sort(), keys(DICT.fr).sort());
});

test('test mode: random prices are within range and open the shop', async () => {
  const { randomTestSettings } = await import('../lib/settings.js');
  for (let i = 0; i < 50; i++) {
    const r = randomTestSettings();
    assert.ok(r.prices.underarm >= 29 && r.prices.underarm <= 49 && r.prices.intimate >= 35 && r.prices.intimate <= 59 && r.deliveryFee >= 6 && r.deliveryFee <= 9);
    assert.deepEqual(checkoutBlockers({ ...DEFAULT_SETTINGS, ...r, _db: true }), []);
    assert.equal(r.testPrices, true);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStats, groupCustomers, ordersCsv } from '../lib/adminStats.js';

const now = new Date('2026-12-16T12:00:00Z');
const o = (status, phone, total, daysAgo, lines, gov = 'tunis') => ({ _id: phone + status + daysAgo, ref: 'R' + daysAgo, status, phone, name: 'N' + phone, total, governorate: gov, city: 'C', address: 'A; "x"', createdAt: new Date(+now - daysAgo * 864e5), lines });
const orders = [
  o('new', '22111222', 48, 0, [{ id: 'underarm', name: 'U', qty: 1, unit: 42, total: 42 }]),
  o('confirmed', '22111222', 83, 1, [{ id: 'underarm', name: 'U', qty: 1, unit: 42, total: 42 }, { id: 'intimate', name: 'I', qty: 1, unit: 35, total: 35 }], 'sfax'),
  o('delivered', '55333444', 41, 3, [{ id: 'intimate', name: 'I', qty: 1, unit: 35, total: 35 }]),
  o('cancelled', '98555666', 76, 2, [{ id: 'intimate', name: 'I', qty: 2, unit: 35, total: 70 }]),
];

test('dashboard figures count only real sales', () => {
  const s = computeStats(orders, now);
  assert.equal(s.total, 4);
  assert.equal(s.revenue, 124);            // confirmed 83 + delivered 41
  assert.equal(s.delivered, 41);
  assert.equal(s.pending, 48);             // the "new" order
  assert.equal(s.avgBasket, 62);
  assert.equal(s.confirmRate, 67);         // 2 kept out of 3 decided
  assert.equal(s.customers, 3);
  assert.equal(s.repeatCustomers, 1);
  const u = s.products.find((p) => p.id === 'underarm'), i = s.products.find((p) => p.id === 'intimate');
  assert.equal(u.units, 1); assert.equal(i.units, 2); // cancelled order not counted
  assert.equal(s.days.length, 14);
  assert.equal(s.days.at(-1).orders, 1);
  assert.equal(s.governorates[0].id, 'sfax');
});

test('clients are grouped by phone with their spend', () => {
  const c = groupCustomers(orders);
  const a = c.find((x) => x.phone === '22111222');
  assert.equal(a.orders, 2);
  assert.equal(a.spent, 83);
  assert.deepEqual(a.units, { underarm: 1, intimate: 1 });
  assert.equal(c.find((x) => x.phone === '98555666').spent, 0);
});

test('CSV export escapes separators and quotes', () => {
  const csv = ordersCsv(orders);
  assert.ok(csv.startsWith('﻿Référence;'));
  assert.ok(csv.includes('"A; ""x"""'));
  assert.equal(csv.split('\r\n').length, 5);
});

import { computeOrder } from '../lib/pricing.js';
test('Duo discount applies once, only with both creams', () => {
  const s = { prices: { underarm: 40, intimate: 45 }, available: {}, deliveryFee: 7, freeDeliveryFrom: 0, maxQty: 10, duoDiscount: 8 };
  const both = computeOrder([{ id: 'underarm', qty: 2 }, { id: 'intimate', qty: 1 }], s);
  assert.equal(both.gross, 125); assert.equal(both.discount, 8); assert.equal(both.subtotal, 117); assert.equal(both.total, 124);
  const one = computeOrder([{ id: 'underarm', qty: 2 }], s);
  assert.equal(one.discount, 0); assert.equal(one.total, 87);
  assert.equal(computeOrder([{ id: 'underarm', qty: 1 }, { id: 'intimate', qty: 1 }], { ...s, duoDiscount: 0 }).discount, 0);
});

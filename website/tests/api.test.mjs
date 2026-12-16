import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeDb } from './fakedb.mjs';

let db, order, contact;
const req = (body) => new Request('http://x/api', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '1.2.3.4' }, body: JSON.stringify(body) });
const customer = { name: 'Amel Ben Ali', phone: '+216 22 123 456', governorate: 'tunis', city: 'La Marsa', address: '12 rue des Jasmins' };

before(async () => {
  db = installFakeDb();
  delete process.env.TELEGRAM_BOT_TOKEN;
  process.env.ADMIN_PASSWORD = 'test-pw'; // real shop mode: no automatic test prices
  ({ POST: order } = await import('../app/api/order/route.js'));
  ({ POST: contact } = await import('../app/api/contact/route.js'));
});

test('orders are refused while the owner has not configured the shop', async () => {
  const r = await order(req({ ...customer, items: [{ id: 'underarm', qty: 1 }] }));
  assert.equal(r.status, 403);
  const j = await r.json();
  assert.deepEqual(j.blockers, ['prices', 'delivery', 'payment', 'closed']);
  assert.equal(await db.collection('orders').countDocuments({}), 0);
});

test('a valid order is stored with server-side prices', async () => {
  await db.collection('settings').updateOne({ _id: 'site' }, { $set: { ordersOpen: true, cod: true, deliveryFee: 8, prices: { underarm: 39, intimate: 45 } } }, { upsert: true });
  const r = await order(req({ ...customer, items: [{ id: 'underarm', qty: 2, unit: 0.001 }, { id: 'intimate', qty: 1 }], lang: 'ar' }));
  const j = await r.json();
  assert.equal(r.status, 200, JSON.stringify(j));
  assert.match(j.ref, /^LU-\d{6}-[0-9A-F]{6}$/);
  assert.equal(j.total, 39 * 2 + 45 + 8);
  const saved = await db.collection('orders').findOne({ ref: j.ref });
  assert.equal(saved.phone, '22123456'); assert.equal(saved.lang, 'ar'); assert.equal(saved.status, 'new');
});

test('double click returns the same order, invalid data is rejected', async () => {
  const again = await (await order(req({ ...customer, items: [{ id: 'underarm', qty: 2 }, { id: 'intimate', qty: 1 }] }))).json();
  assert.equal(again.duplicate, true);
  assert.equal(await db.collection('orders').countDocuments({}), 1);
  const bad = await order(req({ ...customer, phone: '123', items: [{ id: 'underarm', qty: 1 }] }));
  assert.equal(bad.status, 400); assert.equal((await bad.json()).fields.phone, 'phone');
  const none = await order(req({ ...customer, items: [{ id: 'fake', qty: 1 }] }));
  assert.equal(none.status, 400);
  const bot = await order(req({ ...customer, website: 'spam', items: [{ id: 'underarm', qty: 1 }] }));
  assert.equal(bot.status, 400);
});

test('contact messages are stored; never a fake success without storage', async () => {
  const r = await contact(req({ name: 'Sana', contact: 'sana@example.com', message: 'Bonjour, est-ce disponible à Sfax ?' }));
  assert.equal(r.status, 200);
  assert.equal(await db.collection('messages').countDocuments({}), 1);
  globalThis._lumaClient = Promise.reject(new Error('down')); globalThis._lumaClient.catch(() => {});
  const r2 = await contact(req({ name: 'Sana', contact: 'sana@example.com', message: 'Bonjour, est-ce disponible ?' }));
  assert.equal(r2.status, 503); assert.equal((await r2.json()).error, 'not-connected');
});

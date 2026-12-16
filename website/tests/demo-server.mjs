// TEST ONLY: preload for `next start` that swaps MongoDB for the in-memory fake,
// with demo prices so the cart/checkout can be clicked through. Never used in production.
import { installFakeDb } from './fakedb.mjs';
const db = installFakeDb();
await db.collection('settings').updateOne({ _id: 'site' }, { $set: { ordersOpen: true, cod: true, deliveryFee: 8, prices: { underarm: 39, intimate: 45 }, deliveryText: { fr: '[DÉMO] Livraison test', ar: '[تجربة] توصيل' } } }, { upsert: true });
process.env.ADMIN_PASSWORD ||= 'demo-luma'; // TEST ONLY
// real WhatsApp worker in the same process, sharing the in-memory database (shows a real QR code)
if (process.env.WA_DEMO !== '0') { process.env.WA_TEST_FAKEDB = '1'; await import('../whatsapp/worker.mjs'); }
// demo order with a known link: http://localhost:3457/fr/order/demo-token-preview-00001?a=confirm
{
  const { hashToken } = await import('../lib/whatsapp.js');
  const now = new Date();
  await db.collection('orders').insertOne({ ref: 'LU-261216-DEMO01', name: 'Démo', phone: '22000000', governorate: 'tunis', city: 'Tunis', address: 'Démo', lines: [{ id: 'intimate', name: 'LUMA Intimate Freshness Cream', qty: 2, unit: 45 }], subtotal: 90, ship: 8, total: 98, lang: 'fr', status: 'new', createdAt: now, updatedAt: now, history: [{ status: 'new', at: now }], wa: { status: 'sent', sentAt: now, tokenHash: hashToken('demo-token-preview-00001') } });
}

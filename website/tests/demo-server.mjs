// TEST ONLY: preload for `next start` that swaps MongoDB for the in-memory fake,
// with demo prices so the cart/checkout can be clicked through. Never used in production.
import { installFakeDb } from './fakedb.mjs';
const db = installFakeDb();
await db.collection('settings').updateOne({ _id: 'site' }, { $set: { ordersOpen: true, cod: true, deliveryFee: 8, prices: { underarm: 39, intimate: 45 }, deliveryText: { fr: '[DÉMO] Livraison test', ar: '[تجربة] توصيل' } } }, { upsert: true });
globalThis.__lumaFakeDb = db;

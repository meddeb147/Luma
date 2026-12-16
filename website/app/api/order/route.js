import { getDb } from '@/lib/db';
import { getSettings, checkoutBlockers } from '@/lib/settings';
import { computeOrder } from '@/lib/pricing';
import { validateCustomer, clean } from '@/lib/validate';
import { newRef, hashIp } from '@/lib/orders';
import { notifyTelegram, orderMessage } from '@/lib/notify';

export const dynamic = 'force-dynamic';
const json = (data, status = 200) => Response.json(data, { status });

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return json({ ok: false, error: 'bad-json' }, 400); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'bad-json' }, 400);
  if (body.website) return json({ ok: false, error: 'rejected' }, 400); // honeypot: never fake a success

  const s = await getSettings();
  const blockers = checkoutBlockers(s);
  if (blockers.length) return json({ ok: false, error: 'closed', blockers }, 403);

  const v = validateCustomer(body);
  if (!v.ok) return json({ ok: false, error: 'invalid', fields: v.errors }, 400);
  const o = computeOrder(body.items, s);
  if (!o.lines.length || o.errors.length || o.total === null) return json({ ok: false, error: 'items', details: o.errors }, 400);

  let db;
  try { db = await getDb(); } catch (e) { console.error('db:', e.message); return json({ ok: false, error: 'db' }, 503); }
  const orders = db.collection('orders');
  const now = new Date();
  const ip = hashIp((req.headers.get('x-forwarded-for') || '').split(',')[0].trim());

  const lastHour = await orders.countDocuments({ ip, createdAt: { $gt: new Date(now - 36e5) } });
  if (lastHour >= 8) return json({ ok: false, error: 'rate' }, 429);

  // same phone + same total within 3 minutes = double click → same order
  const dup = await orders.findOne({ phone: v.data.phone, total: o.total, status: 'new', createdAt: { $gt: new Date(now - 18e4) } });
  if (dup) return json({ ok: true, ref: dup.ref, total: dup.total, duplicate: true });

  const doc = {
    ref: newRef(now), ...v.data, lines: o.lines, ...(o.discount ? { gross: o.gross, discount: o.discount } : {}), subtotal: o.subtotal, ship: o.ship, total: o.total, payment: 'cod',
    lang: body.lang === 'ar' ? 'ar' : 'fr', status: 'new', adminNote: '', ip, createdAt: now, updatedAt: now, history: [{ status: 'new', at: now }],
    source: clean(req.headers.get('referer'), 200),
  };
  try { await orders.insertOne(doc); } catch (e) { console.error('insert:', e.message); return json({ ok: false, error: 'db' }, 503); }
  await notifyTelegram(orderMessage(doc));
  return json({ ok: true, ref: doc.ref, total: doc.total });
}

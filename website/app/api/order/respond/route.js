import { getDb } from '@/lib/db';
import { hashToken, applyAnswer } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
const json = (d, s = 200) => Response.json(d, { status: s });

// Customer taps "Confirmer" / "Annuler" on /[lang]/order/[token]. POST only, so link previews can't trigger it.
export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const action = body.action;
  if (!['confirm', 'cancel'].includes(action) || typeof body.token !== 'string' || body.token.length < 20) return json({ ok: false, error: 'bad' }, 400);
  let db;
  try { db = await getDb(); } catch { return json({ ok: false, error: 'db' }, 503); }
  const order = await db.collection('orders').findOne({ 'wa.tokenHash': hashToken(body.token) });
  if (!order) return json({ ok: false, error: 'not-found' }, 404);
  if (order.status !== 'new') return json({ ok: true, status: order.status, already: true });
  const status = await applyAnswer(db, order, action, 'link');
  return json({ ok: !!status, status: status || order.status });
}

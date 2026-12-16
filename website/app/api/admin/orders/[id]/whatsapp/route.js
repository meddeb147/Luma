import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { toId } from '@/lib/orders';
import { WA_STATE_ID, WORKER_TIMEOUT_MS, jidFor, newToken, hashToken, confirmText } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
const json = (d, s = 200) => Response.json(d, { status: s });

// Queues the WhatsApp confirmation message for one order; the worker sends it.
export async function POST(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const _id = toId((await params).id);
  if (!_id) return json({ ok: false, error: 'id' }, 400);
  let body = {};
  try { body = await req.json(); } catch {}
  const db = await getDb();
  const order = await db.collection('orders').findOne({ _id });
  if (!order) return json({ ok: false, error: 'not-found' }, 404);
  if (order.status !== 'new') return json({ ok: false, error: 'not-new' }, 409);
  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

  // Mode "link" (works on Vercel alone): the admin's own WhatsApp opens with the message ready to send.
  if (body.mode === 'link') {
    const token = newToken();
    const text = confirmText(order, site, token);
    const now = new Date();
    await db.collection('orders').updateOne({ _id }, { $set: { 'wa.status': 'sent', 'wa.manual': true, 'wa.sentAt': now, 'wa.tokenHash': hashToken(token), 'wa.error': null, 'wa.sends': (order.wa?.sends || 0) + 1 } });
    return json({ ok: true, url: `https://wa.me/216${order.phone}?text=${encodeURIComponent(text)}` });
  }

  // Mode "auto": the WhatsApp worker (npm run whatsapp, QR code) sends it by itself.
  const st = await db.collection('wa_state').findOne({ _id: WA_STATE_ID });
  const online = st?.heartbeat && Date.now() - new Date(st.heartbeat).getTime() < WORKER_TIMEOUT_MS;
  if (!online) return json({ ok: false, error: 'worker-offline' }, 409);
  if (st.status !== 'connected') return json({ ok: false, error: 'not-connected' }, 409);
  if (order.wa?.status === 'queued' && Date.now() - new Date(order.wa.queuedAt).getTime() < 120000) return json({ ok: false, error: 'already-queued' }, 409);

  const token = newToken(); // a new link each time; only the latest one works
  const text = confirmText(order, site, token);
  const now = new Date();
  await db.collection('wa_outbox').updateMany({ orderId: order._id, status: 'pending' }, { $set: { status: 'replaced' } });
  await db.collection('wa_outbox').insertOne({ orderId: order._id, ref: order.ref, phone: order.phone, jid: jidFor(order.phone), text, status: 'pending', createdAt: now });
  await db.collection('orders').updateOne({ _id }, { $set: { 'wa.status': 'queued', 'wa.queuedAt': now, 'wa.tokenHash': hashToken(token), 'wa.error': null, 'wa.sends': (order.wa?.sends || 0) + 1 } });
  return json({ ok: true, preview: text });
}

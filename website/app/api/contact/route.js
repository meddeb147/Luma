import { getDb } from '@/lib/db';
import { validateMessage } from '@/lib/validate';
import { hashIp } from '@/lib/orders';
import { notifyTelegram, messageText } from '@/lib/notify';

export const dynamic = 'force-dynamic';
const json = (data, status = 200) => Response.json(data, { status });

// A message counts as sent only if it is stored in the database or delivered to Telegram.
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return json({ ok: false, error: 'bad-json' }, 400); }
  if (body?.website) return json({ ok: false, error: 'rejected' }, 400);
  const v = validateMessage(body || {});
  if (!v.ok) return json({ ok: false, error: 'invalid', fields: v.errors }, 400);
  const now = new Date();
  const msg = { ...v.data, status: 'new', createdAt: now, ip: hashIp((req.headers.get('x-forwarded-for') || '').split(',')[0].trim()) };
  let stored = false;
  if (process.env.MONGODB_URI) {
    try {
      const col = (await getDb()).collection('messages');
      if ((await col.countDocuments({ ip: msg.ip, createdAt: { $gt: new Date(now - 36e5) } })) >= 6) return json({ ok: false, error: 'rate' }, 429);
      await col.insertOne(msg); stored = true;
    } catch (e) { console.error('contact db:', e.message); }
  }
  const sent = await notifyTelegram(messageText(msg));
  if (!stored && !sent) return json({ ok: false, error: 'not-connected' }, 503);
  return json({ ok: true });
}

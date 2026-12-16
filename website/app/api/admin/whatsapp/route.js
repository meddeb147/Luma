import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { WA_STATE_ID, WORKER_TIMEOUT_MS } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
const json = (d, s = 200) => Response.json(d, { status: s });

async function readState(db) {
  const st = (await db.collection('wa_state').findOne({ _id: WA_STATE_ID })) || {};
  const workerOnline = !!st.heartbeat && Date.now() - new Date(st.heartbeat).getTime() < WORKER_TIMEOUT_MS;
  const queued = await db.collection('wa_outbox').countDocuments({ status: { $in: ['pending', 'sending'] } });
  return { workerOnline, status: workerOnline ? st.status || 'disconnected' : 'offline', qr: workerOnline && st.status === 'qr' ? st.qr : null, me: st.me || null, name: st.name || '', error: st.error || null, command: st.command || null, queued, connectedAt: st.connectedAt || null };
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try { return json({ ok: true, ...(await readState(await getDb())) }); } catch { return json({ ok: false, error: 'db' }, 503); }
}

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  let body = {};
  try { body = await req.json(); } catch {}
  if (!['connect', 'logout'].includes(body.action)) return json({ ok: false, error: 'action' }, 400);
  try {
    const db = await getDb();
    await db.collection('wa_state').updateOne({ _id: WA_STATE_ID }, { $set: { command: body.action, error: null, updatedAt: new Date() } }, { upsert: true });
    return json({ ok: true, ...(await readState(db)) });
  } catch { return json({ ok: false, error: 'db' }, 503); }
}

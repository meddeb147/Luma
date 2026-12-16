import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { STATUS_IDS } from '@/lib/catalog';
import { toId, publicDoc } from '@/lib/orders';
import { clean } from '@/lib/validate';

export const dynamic = 'force-dynamic';
export async function PATCH(req, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const _id = toId((await params).id);
  if (!_id) return Response.json({ ok: false, error: 'id' }, { status: 400 });
  let body = {};
  try { body = await req.json(); } catch {}
  const db = await getDb();
  const cur = await db.collection('orders').findOne({ _id });
  if (!cur) return Response.json({ ok: false, error: 'not-found' }, { status: 404 });
  const set = { updatedAt: new Date() };
  const update = { $set: set };
  if (body.status !== undefined) {
    if (!STATUS_IDS.includes(body.status)) return Response.json({ ok: false, error: 'status' }, { status: 400 });
    if (body.status !== cur.status) { set.status = body.status; update.$push = { history: { status: body.status, at: new Date() } }; }
  }
  if (body.adminNote !== undefined) set.adminNote = clean(body.adminNote, 500);
  const res = await db.collection('orders').findOneAndUpdate({ _id }, update, { returnDocument: 'after', projection: { ip: 0 } });
  return Response.json({ ok: true, order: publicDoc(res) });
}

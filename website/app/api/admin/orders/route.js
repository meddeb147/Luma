import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { publicDoc, buildFilter } from '@/lib/orders';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const limit = 30;
  const db = await getDb();
  const filter = buildFilter(sp);
  const [items, total] = await Promise.all([
    db.collection('orders').find(filter, { projection: { ip: 0 } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection('orders').countDocuments(filter),
  ]);
  return Response.json({ ok: true, items: items.map(publicDoc), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

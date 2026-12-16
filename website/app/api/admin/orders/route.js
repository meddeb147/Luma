import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { publicDoc, buildFilter } from '@/lib/orders';
import { STATUS_IDS } from '@/lib/catalog';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '30', 10) || 30));
  try {
    const db = await getDb();
    const orders = db.collection('orders');
    const filter = buildFilter(sp);
    const base = buildFilter(new URLSearchParams({ q: sp.get('q') || '' })); // same search, any status: for the tab counts
    const [items, total, ...counts] = await Promise.all([
      orders.find(filter, { projection: { ip: 0 } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      orders.countDocuments(filter),
      orders.countDocuments(base),
      ...STATUS_IDS.map((s) => orders.countDocuments({ ...base, status: s })),
    ]);
    return Response.json({ ok: true, items: items.map(publicDoc), total, page, pages: Math.max(1, Math.ceil(total / limit)), counts: Object.fromEntries([['all', counts[0]], ...STATUS_IDS.map((s, i) => [s, counts[i + 1]])]) });
  } catch {
    return Response.json({ ok: false, error: 'db' }, { status: 503 });
  }
}

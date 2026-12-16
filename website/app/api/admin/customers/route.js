import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { groupCustomers } from '@/lib/adminStats';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const q = (new URL(req.url).searchParams.get('q') || '').trim().toLowerCase().slice(0, 60);
  try {
    const orders = await (await getDb()).collection('orders')
      .find({}, { projection: { ip: 0, wa: 0, history: 0, source: 0 } }).sort({ createdAt: -1 }).limit(5000).toArray();
    let items = groupCustomers(orders);
    if (q) { const dq = q.replace(/\D/g, ''); items = items.filter((c) => c.name?.toLowerCase().includes(q) || c.city?.toLowerCase().includes(q) || (dq.length >= 3 && c.phone.includes(dq))); }
    return Response.json({ ok: true, items, total: items.length });
  } catch {
    return Response.json({ ok: false, error: 'db' }, { status: 503 });
  }
}

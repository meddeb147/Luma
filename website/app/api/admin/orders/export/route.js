import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { buildFilter } from '@/lib/orders';
import { ordersCsv } from '@/lib/adminStats';
import { GOVERNORATES } from '@/lib/catalog';

export const dynamic = 'force-dynamic';
export async function GET(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const orders = await (await getDb()).collection('orders').find(buildFilter(new URL(req.url).searchParams), { projection: { ip: 0 } }).sort({ createdAt: -1 }).limit(10000).toArray();
  const csv = ordersCsv(orders, (g) => GOVERNORATES.find((x) => x.id === g)?.fr || g);
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="luma-commandes-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' } });
}

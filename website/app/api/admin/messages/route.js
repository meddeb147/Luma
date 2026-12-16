import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { publicDoc } from '@/lib/orders';

export const dynamic = 'force-dynamic';
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const items = await (await getDb()).collection('messages').find({}, { projection: { ip: 0 } }).sort({ createdAt: -1 }).limit(100).toArray();
  return Response.json({ ok: true, items: items.map(publicDoc) });
}

import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { computeStats } from '@/lib/adminStats';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';
const FIELDS = { status: 1, total: 1, lines: 1, governorate: 1, phone: 1, createdAt: 1 };
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const db = await getDb();
    const [orders, messages, s] = await Promise.all([
      db.collection('orders').find({}, { projection: FIELDS }).sort({ createdAt: -1 }).limit(5000).toArray(),
      db.collection('messages').countDocuments({}),
      getSettings(),
    ]);
    return Response.json({ ok: true, stats: computeStats(orders), messages, prices: s.prices, available: s.available, testPrices: !!s.testPrices });
  } catch (e) {
    return Response.json({ ok: false, error: 'db' }, { status: 503 });
  }
}

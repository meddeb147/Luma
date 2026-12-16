import { getSettings, checkoutBlockers } from '@/lib/settings';
export const dynamic = 'force-dynamic';
export async function GET() {
  const s = await getSettings();
  return Response.json({ ok: true, db: s._db, telegram: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID), checkoutBlockers: checkoutBlockers(s) });
}

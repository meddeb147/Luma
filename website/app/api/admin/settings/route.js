import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { getSettings, saveSettings, checkoutBlockers } from '@/lib/settings';

export const dynamic = 'force-dynamic';
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const s = await getSettings();
  return Response.json({ ok: true, settings: s, blockers: checkoutBlockers(s) });
}
export async function PUT(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  let body = {};
  try { body = await req.json(); } catch {}
  try {
    const s = await saveSettings(body);
    revalidatePath('/', 'layout');
    return Response.json({ ok: true, settings: s, blockers: checkoutBlockers(s) });
  } catch (e) { return Response.json({ ok: false, error: e.message }, { status: 400 }); }
}

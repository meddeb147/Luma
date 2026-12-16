import { redirect } from 'next/navigation';
import { isAdmin, adminOpen } from '@/lib/auth';
import AdminApp from './AdminApp';
export const dynamic = 'force-dynamic';
export default async function AdminPage() {
  let ok = false;
  try { ok = await isAdmin(); } catch {}
  if (!ok) redirect('/admin/login');
  return <AdminApp open={adminOpen()} />;
}

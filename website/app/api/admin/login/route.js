import { checkPassword, makeToken, COOKIE, cookieOptions } from '@/lib/auth';

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  if (!process.env.ADMIN_PASSWORD) return Response.json({ ok: false, error: 'not-configured' }, { status: 500 });
  if (!checkPassword(body.password)) {
    await new Promise((r) => setTimeout(r, 700)); // freine les essais en boucle
    return Response.json({ ok: false, error: 'wrong' }, { status: 401 });
  }
  const res = Response.json({ ok: true });
  const o = cookieOptions;
  res.headers.append('Set-Cookie', `${COOKIE}=${makeToken()}; Path=${o.path}; Max-Age=${o.maxAge}; HttpOnly; SameSite=Lax${o.secure ? '; Secure' : ''}`);
  return res;
}

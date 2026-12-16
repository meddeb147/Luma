import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'luma_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

function secret() {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error('ADMIN_PASSWORD missing (see .env.example)');
  return s;
}
const sign = (v) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');

export function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  try {
    const a = Buffer.from(sig), b = Buffer.from(sign(payload));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch { return false; }
}

export function checkPassword(pw) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = crypto.createHash('sha256').update(String(pw ?? '')).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE };

// TEST MODE: while ADMIN_PASSWORD is not set, /admin is open to anyone (a red banner says so).
// Set ADMIN_PASSWORD (+ ADMIN_SECRET) before real customers use the shop.
export const adminOpen = () => !process.env.ADMIN_PASSWORD;

export async function isAdmin() {
  if (adminOpen()) return true;
  const jar = await cookies();
  return verifyToken(jar.get(COOKIE)?.value);
}

// Pour les routes API : renvoie une réponse 401 si pas connecté, sinon null.
export async function requireAdmin() {
  if (await isAdmin()) return null;
  return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
}

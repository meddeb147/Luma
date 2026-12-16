import crypto from 'node:crypto';
import { ObjectId } from 'mongodb';
import { STATUS_IDS } from './catalog';

export function newRef(now = new Date()) {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  return `LU-${d}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}
export const hashIp = (ip) => crypto.createHash('sha256').update(String(ip || '') + (process.env.ADMIN_SECRET || 'luma')).digest('hex').slice(0, 16);
export function toId(id) { try { return new ObjectId(String(id)); } catch { return null; } }
export const publicDoc = (o) => {
  const d = { ...o, _id: String(o._id) };
  if (d.wa) { const { tokenHash, ...wa } = d.wa; d.wa = wa; }
  return d;
};
export const fmtPhone = (p) => (p || '').replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3');

export function buildFilter(sp) {
  const f = {};
  const status = sp.get('status');
  if (status && STATUS_IDS.includes(status)) f.status = status;
  const q = (sp.get('q') || '').trim().slice(0, 60);
  if (q) {
    const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const digits = q.replace(/\D/g, '');
    f.$or = [{ name: rx }, { ref: rx }, { city: rx }, { address: rx }];
    if (digits.length >= 3) f.$or.push({ phone: { $regex: digits } });
  }
  return f;
}

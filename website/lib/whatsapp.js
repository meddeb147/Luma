// WhatsApp helpers shared by the Next.js routes and the worker (whatsapp/worker.mjs).
// No "@/..." imports here: the worker runs in plain Node.
import crypto from 'node:crypto';

export const WA_STATE_ID = 'main';
export const WORKER_TIMEOUT_MS = 20000; // worker counts as offline when no heartbeat for 20 s
export const REPLY_WINDOW_MS = 7 * 24 * 3600 * 1000; // replies accepted for 7 days after sending

export const jidFor = (phone8) => `216${phone8}@s.whatsapp.net`;

/** WhatsApp number (any format / jid) → Tunisian 8-digit phone, or null. */
export function phoneFromJid(jid) {
  if (!jid || !String(jid).endsWith('@s.whatsapp.net')) return null;
  const d = String(jid).split('@')[0].split(':')[0].replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('216')) return d.slice(3);
  return null;
}

export const newToken = () => crypto.randomBytes(16).toString('hex'); // hex: WhatsApp never cuts it off in links
export const hashToken = (t) => crypto.createHash('sha256').update(String(t || '')).digest('hex');

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u0655\u0670\u0640]/g, '')
  .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[إأآ]/g, 'ا').replace(/[.!?,;:،؟*_~"'()\s]+/g, ' ').trim();

const YES = ['1', 'confirmer', 'confirme', 'confirm', 'confirmation', 'oui', 'ok', 'yes', 'نعم', 'تاكيد', 'اكد', 'مؤكد', 'ايه', 'اي', 'باهي', 'wah', 'ey'];
const NO = ['0', 'annuler', 'annule', 'annulation', 'cancel', 'non', 'no', 'الغاء', 'لا', 'لغي', 'نلغي'];

/** Customer reply → 'confirm' | 'cancel' | null. Only short, unambiguous answers count. */
export function parseReply(text) {
  const t = norm(text);
  if (!t || t.length > 30) return null;
  const all = t.replace(/ /g, '');
  const words = t.split(' ');
  const yes = YES.includes(all) || words.some((w) => YES.includes(w));
  const no = NO.includes(all) || words.some((w) => NO.includes(w));
  if (yes && !no) return 'confirm';
  if (no && !yes) return 'cancel';
  return null;
}

const dt = (n) => `${String(n).replace('.', ',')} DT`;

/** The confirmation message sent from the admin panel. */
export function confirmText(o, siteUrl, token) {
  const base = String(siteUrl || '').replace(/\/$/, '');
  const link = (a) => (base ? `${base}/${o.lang === 'ar' ? 'ar' : 'fr'}/order/${token}?a=${a}` : null);
  const lines = (o.lines || []).map((l) => `• ${l.qty} × ${l.name}`).join('\n');
  if (o.lang === 'ar') {
    return [
      `مرحبا ${o.name} 🌸`,
      `شكرًا على طلبكِ من LUMA.`,
      ``,
      `رقم الطلب: ${o.ref}`,
      lines,
      `المجموع (الدفع عند الاستلام): ${dt(o.total)}`,
      ``,
      `للتأكيد أرسلي *1* أو «تأكيد»`,
      `للإلغاء أرسلي *0* أو «إلغاء»`,
      ...(base ? [``, `✅ تأكيد: ${link('confirm')}`, `❌ إلغاء: ${link('cancel')}`] : []),
    ].join('\n');
  }
  return [
    `Bonjour ${o.name} 🌸`,
    `Merci pour votre commande LUMA.`,
    ``,
    `Commande : ${o.ref}`,
    lines,
    `Total à payer à la livraison : ${dt(o.total)}`,
    ``,
    `Pour confirmer, répondez *1* ou « Confirmer »`,
    `Pour annuler, répondez *0* ou « Annuler »`,
    ...(base ? [``, `✅ Confirmer : ${link('confirm')}`, `❌ Annuler : ${link('cancel')}`] : []),
  ].join('\n');
}

/** Short answer after the customer replied. */
export function ackText(lang, action, ref) {
  if (lang === 'ar') return action === 'confirm' ? `✅ تمّ تأكيد طلبكِ ${ref}. سنعلمكِ عند الإرسال. شكرًا 🌸` : `تمّ إلغاء طلبكِ ${ref}. يمكنكِ الطلب من جديد متى شئتِ.`;
  return action === 'confirm' ? `✅ Votre commande ${ref} est confirmée. Nous vous préviendrons à l’expédition. Merci 🌸` : `Votre commande ${ref} a été annulée. Vous pouvez commander à nouveau quand vous le souhaitez.`;
}

/** Applies a confirm/cancel answer to an order still waiting for it. Returns the new status or null. */
export async function applyAnswer(db, order, action, by) {
  if (!order || order.status !== 'new' || !['confirm', 'cancel'].includes(action)) return null;
  const status = action === 'confirm' ? 'confirmed' : 'cancelled';
  const now = new Date();
  const res = await db.collection('orders').findOneAndUpdate(
    { _id: order._id, status: 'new' },
    { $set: { status, updatedAt: now, 'wa.answer': action, 'wa.answeredAt': now, 'wa.answeredBy': by }, $push: { history: { status, at: now, by } } },
    { returnDocument: 'after' },
  );
  return res ? status : null;
}

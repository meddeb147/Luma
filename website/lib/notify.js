import { fmtPhone } from './orders';
import { GOVERNORATES } from './catalog';

// Optional Telegram notification. Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (never in code).
export async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(6000),
    });
    const j = await r.json().catch(() => ({}));
    return r.ok && j.ok === true;
  } catch { return false; }
}

const when = (d) => d.toLocaleString('fr-TN', { timeZone: 'Africa/Tunis' });
const gov = (id) => GOVERNORATES.find((g) => g.id === id)?.fr || id;

export const orderMessage = (o) => [
  `🌸 Nouvelle commande LUMA · ${o.ref}`, '',
  `👤 ${o.name}`, `📞 ${fmtPhone(o.phone)} (+216${o.phone})`,
  `📍 ${gov(o.governorate)} · ${o.city} · ${o.address}`,
  o.note ? `📝 ${o.note}` : null, '',
  ...o.lines.map((l) => `• ${l.qty} × ${l.name} (${l.unit} DT)`),
  `🚚 Livraison : ${o.ship ? o.ship + ' DT' : 'offerte'}`,
  `💰 Total : ${o.total} DT · paiement à la livraison`, '',
  `🕒 ${when(o.createdAt)}`,
].filter((l) => l !== null).join('\n');

export const messageText = (m) => [`✉️ Message LUMA (contact)`, '', `👤 ${m.name}`, `📞/✉️ ${m.contact}`, '', m.message, '', `🕒 ${when(m.createdAt)}`].join('\n');

import { GOV_IDS } from './catalog';

export const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// Tunisian mobile/landline: 8 digits starting 2–9; accepts +216 / 00216 / spaces / dashes.
export function normPhone(v) {
  let d = String(v ?? '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('216')) d = d.slice(3);
  if (d.length === 13 && d.startsWith('00216')) d = d.slice(5);
  return /^[2-9]\d{7}$/.test(d) ? d : null;
}

// Error codes are translated on the client (see lib/i18n.js → errors).
export function validateCustomer(body) {
  const errors = {};
  const name = clean(body.name, 80);
  const phone = normPhone(body.phone);
  const governorate = clean(body.governorate, 20);
  const city = clean(body.city, 80);
  const address = clean(body.address, 300);
  const note = clean(body.note, 300);
  if (name.length < 3) errors.name = 'name';
  if (!phone) errors.phone = 'phone';
  if (!GOV_IDS.includes(governorate)) errors.governorate = 'governorate';
  if (city.length < 2) errors.city = 'city';
  if (address.length < 5) errors.address = 'address';
  return { ok: Object.keys(errors).length === 0, errors, data: { name, phone, governorate, city, address, note } };
}

export function validateMessage(body) {
  const errors = {};
  const name = clean(body.name, 80);
  const contact = clean(body.contact, 120);
  const message = String(body.message ?? '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim().slice(0, 2000);
  if (name.length < 2) errors.name = 'name';
  const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  if (!isMail && !normPhone(contact)) errors.contact = 'contact';
  if (message.length < 10) errors.message = 'message';
  return { ok: Object.keys(errors).length === 0, errors, data: { name, contact, message } };
}

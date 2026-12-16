import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeDb } from './fakedb.mjs';
import { parseReply, confirmText, ackText, phoneFromJid, jidFor, newToken, hashToken } from '../lib/whatsapp.js';
import { publicDoc } from '../lib/orders.js';

test('customer replies are understood (1/0, Confirmer/Annuler, Arabic, darija)', () => {
  for (const y of ['1', ' 1 ', '1️⃣'.slice(0, 1), 'Confirmer', 'confirmer!', 'CONFIRMÉ', 'oui', 'Ok', 'نعم', 'تأكيد', 'أكّد', '١', 'Confirmer ma commande', 'Confirmer la commande']) assert.equal(parseReply(y), 'confirm', y);
  for (const n of ['0', 'Annuler', 'annulé', 'non', 'إلغاء', 'الغاء', 'لا', '٠', 'cancel']) assert.equal(parseReply(n), 'cancel', n);
  for (const x of ['bonjour', 'quand est-ce que ça arrive ?', '10', 'oui non', '', 'Je voudrais changer l’adresse de livraison svp merci beaucoup']) assert.equal(parseReply(x), null, x);
});

test('phone numbers ↔ WhatsApp ids', () => {
  assert.equal(jidFor('22123456'), '21622123456@s.whatsapp.net');
  assert.equal(phoneFromJid('21622123456@s.whatsapp.net'), '22123456');
  assert.equal(phoneFromJid('21622123456:12@s.whatsapp.net'), '22123456');
  assert.equal(phoneFromJid('33612345678@s.whatsapp.net'), null);
  assert.equal(phoneFromJid('123456789@lid'), null);
});

test('confirmation message: language, total, both answers and links', () => {
  const o = { ref: 'LU-261216-ABC123', name: 'Amel', lang: 'fr', total: 47.5, lines: [{ qty: 1, name: 'LUMA Underarm Cream' }] };
  const fr = confirmText(o, 'https://luma.tn/', 'TOKEN123456789012345678');
  assert.match(fr, /LU-261216-ABC123/); assert.match(fr, /47,5 DT/); assert.match(fr, /\*1\*/); assert.match(fr, /\*0\*/);
  assert.match(fr, /https:\/\/luma\.tn\/fr\/order\/TOKEN123456789012345678\?a=confirm/);
  const ar = confirmText({ ...o, lang: 'ar' }, '', 'x');
  assert.match(ar, /تأكيد/); assert.ok(!ar.includes('http'), 'no link without a site URL');
  assert.match(ackText('fr', 'confirm', o.ref), /confirmée/);
});

let db, respond;
before(async () => { db = installFakeDb(); ({ POST: respond } = await import('../app/api/order/respond/route.js')); });
const post = (b) => respond(new Request('http://x/api/order/respond', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }));

test('confirmation link: works once, only for the latest token, never for a processed order', async () => {
  const token = newToken();
  await db.collection('orders').insertOne({ ref: 'LU-261216-AAAAAA', status: 'new', phone: '22123456', history: [], wa: { status: 'sent', tokenHash: hashToken(token) } });
  assert.equal((await post({ token: 'x'.repeat(24), action: 'confirm' })).status, 404);
  assert.equal((await post({ token, action: 'delete' })).status, 400);
  const r = await (await post({ token, action: 'confirm' })).json();
  assert.equal(r.status, 'confirmed');
  const o = await db.collection('orders').findOne({ ref: 'LU-261216-AAAAAA' });
  assert.equal(o.wa.answer, 'confirm'); assert.equal(o.wa.answeredBy, 'link'); assert.equal(o.history.at(-1).status, 'confirmed');
  const again = await (await post({ token, action: 'cancel' })).json();
  assert.equal(again.already, true); assert.equal(again.status, 'confirmed');
  assert.equal(publicDoc(o).wa.tokenHash, undefined, 'token hash never sent to the browser');
});

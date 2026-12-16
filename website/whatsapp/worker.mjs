// LUMA WhatsApp worker — keeps the WhatsApp connection open, shows the QR code in /admin,
// sends the order confirmation messages and reads the customers' replies (1 / 0 / Confirmer / Annuler).
//
// Run it on a machine that stays on (VPS, Railway/Render worker, or your PC):   npm run whatsapp
// It talks to the website only through MongoDB, so the website itself can stay on Vercel.
//
// Uses Baileys (WhatsApp Web "linked device", not the official Business API): use a dedicated
// business number, write only to customers who ordered, and keep the sending pace slow.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import QRCode from 'qrcode';
import pino from 'pino';
import makeWASocket, { Browsers, BufferJSON, DisconnectReason, fetchLatestBaileysVersion, initAuthCreds, makeCacheableSignalKeyStore, proto } from 'baileys';
import { WA_STATE_ID, REPLY_WINDOW_MS, jidFor, phoneFromJid, parseReply, ackText, applyAnswer } from '../lib/whatsapp.js';

let quitClient = null;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// whatsapp/.env.whatsapp (written by LANCER-WHATSAPP.bat) wins: it points at the same database as the live site.
// Read by hand so pasted quotes or spaces around the value don't break it.
const own = path.join(ROOT, 'whatsapp', '.env.whatsapp');
if (fs.existsSync(own)) for (const line of fs.readFileSync(own, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=(.*)$/);
  const v = m && m[2].trim().replace(/^["'\s]+|["'\s]+$/g, '');
  if (v) process.env[m[1]] = v;
}
for (const f of ['.env.local', '.env']) { const p = path.join(ROOT, f); if (fs.existsSync(p)) try { process.loadEnvFile(p); } catch {} }

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), '[wa]', ...a);
const logger = pino({ level: process.env.WA_LOG_LEVEL || 'silent' });
const SEND_GAP_MS = Number(process.env.WA_SEND_GAP_MS || 4000); // pause between two sent messages
const MAX_QR = 6; // ~2–3 minutes of QR codes, then stop until the admin clicks "Connecter" again

// WA_TEST_FAKEDB=1 → in-memory database from tests/ (local testing only, nothing is saved)
const client = process.env.WA_TEST_FAKEDB ? { close: async () => {} } : null;
let db;
if (client) db = (await import('../tests/fakedb.mjs')).installFakeDb();
else {
  if (!process.env.MONGODB_URI) { console.error('MONGODB_URI missing: run LANCER-WHATSAPP.bat (or delete whatsapp/.env.whatsapp and paste the address again)'); process.exit(1); }
  const real = await new MongoClient(process.env.MONGODB_URI).connect();
  db = real.db(process.env.MONGODB_DB || 'luma');
  try { const u = new URL(process.env.MONGODB_URI); log(`database: ${u.host} / ${db.databaseName}`); } catch {}
  quitClient = real;
}
const stateCol = db.collection('wa_state');
const authCol = db.collection('wa_auth');
const outbox = db.collection('wa_outbox');
const orders = db.collection('orders');
await outbox.createIndex({ status: 1, createdAt: 1 }).catch(() => {});

const setState = (s) => stateCol.updateOne({ _id: WA_STATE_ID }, { $set: { ...s, updatedAt: new Date() } }, { upsert: true });

// ---------- auth state stored in MongoDB (survives restarts / redeploys) ----------
const enc = (v) => JSON.parse(JSON.stringify(v, BufferJSON.replacer));
const dec = (v) => JSON.parse(JSON.stringify(v), BufferJSON.reviver);
async function mongoAuthState() {
  const credsDoc = await authCol.findOne({ _id: 'creds' });
  const creds = credsDoc ? dec(credsDoc.v) : initAuthCreds();
  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const docs = await authCol.find({ _id: { $in: ids.map((id) => `${type}-${id}`) } }).toArray();
          const out = {};
          for (const d of docs) {
            let v = dec(d.v);
            if (type === 'app-state-sync-key' && v) v = proto.Message.AppStateSyncKeyData.fromObject(v);
            out[d._id.slice(type.length + 1)] = v;
          }
          return out;
        },
        set: async (data) => {
          const ops = [];
          for (const type in data) for (const id in data[type]) {
            const v = data[type][id];
            ops.push(v ? { replaceOne: { filter: { _id: `${type}-${id}` }, replacement: { v: enc(v) }, upsert: true } } : { deleteOne: { filter: { _id: `${type}-${id}` } } });
          }
          if (ops.length) await authCol.bulkWrite(ops, { ordered: false });
        },
      },
    },
    saveCreds: () => authCol.replaceOne({ _id: 'creds' }, { v: enc(creds) }, { upsert: true }),
  };
}

// ---------- connection ----------
let sock = null, connected = false, qrCount = 0, stopping = false, version;

async function start() {
  if (sock) return;
  stopping = false; qrCount = 0;
  const { state, saveCreds } = await mongoAuthState();
  if (!version) version = await fetchLatestBaileysVersion().then((r) => r.version).catch(() => undefined);
  await setState({ status: 'connecting', qr: null, error: null });
  log('connecting…');
  sock = makeWASocket({ version, logger, auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) }, browser: Browsers.windows('LUMA Admin'), markOnlineOnConnect: false, syncFullHistory: false });
  const me = sock;
  me.ev.on('creds.update', saveCreds);
  me.ev.on('connection.update', async (u) => {
    if (me !== sock) return;
    if (u.qr) {
      qrCount++;
      if (process.env.WA_TEST_FAKEDB) log('QR', u.qr.slice(0, 40) + '…');
      if (qrCount > MAX_QR) { log('QR not scanned, stopping'); await stop('qr-expired'); return; }
      await setState({ status: 'qr', qr: await QRCode.toDataURL(u.qr, { margin: 1, width: 320, color: { dark: '#302B2D', light: '#FFFFFF' } }) });
      log('new QR code shown in /admin — or scan it here: WhatsApp > Appareils connectés > Connecter un appareil');
      if (!process.env.WA_TEST_FAKEDB) console.log(await QRCode.toString(u.qr, { type: 'terminal', small: true }));
    }
    if (u.connection === 'open') {
      connected = true; qrCount = 0;
      const number = (me.user?.id || '').split(':')[0].split('@')[0];
      await setState({ status: 'connected', qr: null, me: number, name: me.user?.name || '', connectedAt: new Date(), command: null, error: null });
      log('connected as', number);
    }
    if (u.connection === 'close') {
      connected = false; sock = null;
      const code = u.lastDisconnect?.error?.output?.statusCode;
      log('closed', code ?? '', u.lastDisconnect?.error?.message || '');
      if (code === DisconnectReason.loggedOut || code === 401) { await clearAuth(); await setState({ status: 'disconnected', qr: null, me: null, error: 'logged-out' }); return; }
      if (stopping) return;
      setTimeout(() => start().catch((e) => log('restart failed', e.message)), 3000);
    }
  });
  me.ev.on('messages.upsert', ({ messages, type }) => { if (type === 'notify') for (const m of messages) onMessage(me, m).catch((e) => log('reply error', e.message)); });
}

async function stop(error = null) {
  stopping = true; connected = false;
  const s = sock; sock = null;
  try { s?.end(undefined); } catch {}
  await setState({ status: 'disconnected', qr: null, error, command: null });
}
async function clearAuth() { await authCol.deleteMany({}); }
async function logout() {
  stopping = true;
  const s = sock; sock = null; connected = false;
  try { await s?.logout(); } catch {}
  await clearAuth();
  await setState({ status: 'disconnected', qr: null, me: null, error: null, command: null });
  log('logged out');
}

// ---------- incoming replies ----------
const textOf = (m) => m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.buttonsResponseMessage?.selectedDisplayText || m.message?.templateButtonReplyMessage?.selectedDisplayText || '';

async function phoneOf(s, key) {
  for (const j of [key.remoteJid, key.remoteJidAlt, key.senderPn]) { const p = phoneFromJid(j); if (p) return p; }
  const lid = [key.remoteJid, key.remoteJidAlt].find((j) => String(j || '').endsWith('@lid'));
  if (lid) { try { return phoneFromJid(await s.signalRepository?.lidMapping?.getPNForLID(lid)); } catch {} }
  return null;
}

async function onMessage(s, m) {
  if (!m.message || m.key.fromMe) return;
  const jid = m.key.remoteJid || '';
  if (jid.endsWith('@g.us') || jid === 'status@broadcast' || jid.endsWith('@newsletter')) return;
  const text = textOf(m).trim();
  if (!text) return;
  const phone = await phoneOf(s, m.key);
  const since = new Date(Date.now() - REPLY_WINDOW_MS);
  const or = [{ 'wa.jid': jid }, { 'wa.lid': jid }];
  if (phone) or.push({ phone });
  const order = (await orders.find({ $or: or, 'wa.status': 'sent', 'wa.sentAt': { $gt: since } }).sort({ 'wa.sentAt': -1 }).limit(1).toArray())[0];
  if (!order) return;
  await orders.updateOne({ _id: order._id }, { $set: { 'wa.lastIncoming': text.slice(0, 300), 'wa.lastIncomingAt': new Date() } });
  if (order.status !== 'new') return;
  const action = parseReply(text);
  if (!action) return; // free text: left for the admin to read in the order card
  const status = await applyAnswer(db, order, action, 'whatsapp');
  if (status) {
    log(order.ref, '→', status, `("${text}")`);
    await s.sendMessage(jid, { text: ackText(order.lang, action, order.ref) }).catch(() => {});
  }
}

// ---------- outbox (messages queued from /admin) ----------
let sending = false;
async function processOutbox() {
  if (!connected || !sock || sending) return;
  sending = true;
  try {
    const job = await outbox.findOneAndUpdate({ status: 'pending' }, { $set: { status: 'sending', startedAt: new Date() } }, { sort: { createdAt: 1 }, returnDocument: 'after' });
    if (!job) return;
    const fail = async (error) => {
      await outbox.updateOne({ _id: job._id }, { $set: { status: 'failed', error, doneAt: new Date() } });
      await orders.updateOne({ _id: job.orderId }, { $set: { 'wa.status': 'failed', 'wa.error': error } });
      log(job.ref, 'failed:', error);
    };
    try {
      const [res] = (await sock.onWhatsApp(job.phone ? `216${job.phone}` : job.jid)) || [];
      if (!res?.exists) return await fail('not-on-whatsapp');
      const to = res.jid || job.jid;
      const sent = await sock.sendMessage(to, { text: job.text });
      let lid = null;
      try { lid = await sock.signalRepository?.lidMapping?.getLIDForPN(to); } catch {}
      await outbox.updateOne({ _id: job._id }, { $set: { status: 'sent', doneAt: new Date(), msgId: sent?.key?.id } });
      await orders.updateOne({ _id: job.orderId }, { $set: { 'wa.status': 'sent', 'wa.sentAt': new Date(), 'wa.jid': to, 'wa.lid': lid || null, 'wa.msgId': sent?.key?.id, 'wa.error': null } });
      log(job.ref, 'sent to', to);
      await new Promise((r) => setTimeout(r, SEND_GAP_MS));
    } catch (e) { await fail(String(e.message || e).slice(0, 120)); }
  } finally { sending = false; }
}

// ---------- main loop: heartbeat + admin commands ----------
await outbox.updateMany({ status: 'sending' }, { $set: { status: 'pending' } }); // retry jobs cut by a restart
const hasSession = !!(await authCol.findOne({ _id: 'creds', 'v.me': { $exists: true } }));
await setState({ status: 'disconnected', qr: null, command: hasSession || process.env.WA_AUTOCONNECT === '1' || process.env.WA_TEST_FAKEDB === 'auto' ? 'connect' : null, workerStartedAt: new Date() });
log(hasSession ? 'saved session found, reconnecting' : 'ready — click "Connecter WhatsApp" in /admin');

async function tick() {
  const st = await stateCol.findOne({ _id: WA_STATE_ID });
  await stateCol.updateOne({ _id: WA_STATE_ID }, { $set: { heartbeat: new Date() } });
  if (st?.command === 'logout') await logout();
  else if (st?.command === 'connect' && !sock) { await stateCol.updateOne({ _id: WA_STATE_ID }, { $set: { command: null } }); await start(); }
  await processOutbox();
}
const loop = async () => { try { await tick(); } catch (e) { log('loop error', e.message); } setTimeout(loop, 2000); };
loop();

const quit = async () => { log('stopping'); stopping = true; try { sock?.end(undefined); } catch {} await setState({ status: 'disconnected', qr: null }).catch(() => {}); await quitClient?.close(); process.exit(0); };
if (!process.env.WA_TEST_FAKEDB) { process.on('SIGINT', quit); process.on('SIGTERM', quit); }

'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { STATUSES, GOVERNORATES } from '@/lib/catalog';

const WHY = { database: 'Base de données (MONGODB_URI) non connectée', prices: 'Aucun prix renseigné', delivery: 'Frais de livraison non renseignés', payment: 'Paiement à la livraison non confirmé', closed: 'Commandes fermées (case « Ouvrir les commandes »)' };
const gov = (id) => GOVERNORATES.find((g) => g.id === id)?.fr || id;
const api = (u, o = {}) => fetch(u, { ...o, headers: { 'Content-Type': 'application/json' } }).then(async (r) => { if (r.status === 401) location.href = '/admin/login'; return r.json(); });

export default function AdminApp({ open }) {
  const [tab, setTab] = useState('orders');
  return (<>
    <header><b>LUMA</b><nav>{[['orders', 'Commandes'], ['whatsapp', 'WhatsApp'], ['messages', 'Messages'], ['settings', 'Réglages']].map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</nav>
      {!open && <button style={{ marginLeft: 'auto', background: 'none', color: '#fff', border: 0, cursor: 'pointer' }} onClick={async () => { await fetch('/api/admin/logout', { method: 'POST' }); location.href = '/admin/login'; }}>Déconnexion</button>}</header>
    {open && <div className="testbar">⚠️ Mode test : l’admin n’a pas de mot de passe — tout le monde peut l’ouvrir. Ajoutez ADMIN_PASSWORD et ADMIN_SECRET (Vercel → Settings → Environment Variables) avant de vrais clients.</div>}
    <main>{tab === 'orders' ? <Orders goWa={() => setTab('whatsapp')} /> : tab === 'whatsapp' ? <WhatsApp /> : tab === 'messages' ? <Messages /> : <Settings />}</main>
  </>);
}

function beep() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1175].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.15, a.currentTime + i * 0.18); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + i * 0.18 + 0.25); o.connect(g).connect(a.destination); o.start(a.currentTime + i * 0.18); o.stop(a.currentTime + i * 0.18 + 0.3); });
  } catch {}
}

function Orders({ goWa }) {
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [data, setData] = useState(null);
  const [wa, setWa] = useState(null); const [fresh, setFresh] = useState([]); const [live, setLive] = useState(true);
  const seen = useRef(null);
  const load = useCallback(async () => {
    const [j, w] = await Promise.all([api(`/api/admin/orders?q=${encodeURIComponent(q)}&status=${status}`), api('/api/admin/whatsapp').catch(() => null)]);
    setLive(!!j?.ok); setWa(w);
    if (j?.ok) {
      const ids = j.items.map((o) => o._id);
      if (seen.current) {
        const added = ids.filter((id) => !seen.current.has(id));
        if (added.length) { setFresh((f) => [...f, ...added]); beep(); document.title = `(${added.length}) Nouvelle commande · LUMA`; }
      }
      seen.current = new Set([...(seen.current || []), ...ids]);
    }
    setData(j);
  }, [q, status]);
  useEffect(() => { seen.current = null; load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, [load]);
  useEffect(() => { const f = () => { document.title = 'LUMA · Admin'; }; window.addEventListener('focus', f); return () => window.removeEventListener('focus', f); }, []);
  const patch = async (id, body) => { await api(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }); load(); };
  const auto = wa?.ok && wa.status === 'connected';
  return (<>
    <div className="row" style={{ marginBottom: 14 }}><h2>Commandes {data?.total != null && <span className="muted">({data.total})</span>} <span className={live ? 'live' : 'live off'}>{live ? '● en direct' : '● hors ligne'}</span></h2>
      <div style={{ display: 'flex', gap: 8 }}><input placeholder="Nom, téléphone, réf…" value={q} onChange={(e) => setQ(e.target.value)} /><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tous</option>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></div></div>
    <p className="muted" style={{ marginTop: -6 }}>WhatsApp : {auto ? <b>envoi automatique (+{wa.me})</b> : <>envoi via votre application WhatsApp (bouton vert) — pour l’envoi automatique, <button type="button" className="link" onClick={goWa}>connectez le QR code</button></>}. Mise à jour toutes les 3 s.</p>
    {data && !data.ok && <div className="warn">Impossible de charger les commandes (base de données ?).</div>}
    {data?.items?.length === 0 && <p className="muted">Aucune commande pour l’instant. Passez une commande sur le site : elle apparaîtra ici toute seule.</p>}
    {data?.items?.map((o) => { const st = STATUSES.find((s) => s.id === o.status); const isNew = fresh.includes(o._id); return (
      <div className={isNew ? 'card fresh' : 'card'} key={o._id} onMouseEnter={() => isNew && setFresh((f) => f.filter((x) => x !== o._id))}>
        <div className="row"><div>{isNew && <span className="pill" style={{ background: '#b42318' }}>NOUVEAU</span>} <b>{o.ref}</b> · {new Date(o.createdAt).toLocaleString('fr-TN')} <span className="pill" style={{ background: st?.color }}>{st?.label}</span></div><b>{o.total} DT</b></div>
        <p style={{ margin: '8px 0' }}>{o.name} · <a href={`tel:+216${o.phone}`}>{o.phone}</a> · {gov(o.governorate)}, {o.city} — {o.address}{o.note ? ` · 📝 ${o.note}` : ''}</p>
        <p className="muted" style={{ margin: 0 }}>{o.lines.map((l) => `${l.qty} × ${l.name} (${l.unit} DT)`).join(' · ')} · livraison {o.ship} DT · {o.lang?.toUpperCase()}</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <WaButton o={o} reload={load} goWa={goWa} auto={auto} />
          {o.status === 'new' && <><button type="button" onClick={() => patch(o._id, { status: 'confirmed' })}>✓ Confirmée</button><button type="button" onClick={() => patch(o._id, { status: 'cancelled' })}>✕ Annulée</button></>}
          <select value={o.status} onChange={(e) => patch(o._id, { status: e.target.value })} style={{ width: 'auto' }}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          <input defaultValue={o.adminNote} placeholder="Note interne" onBlur={(e) => e.target.value !== o.adminNote && patch(o._id, { adminNote: e.target.value })} style={{ flex: 1, minWidth: 200 }} />
        </div>
        <WaInfo wa={o.wa} />
      </div>); })}
  </>);
}

const WA_ERR = { 'worker-offline': 'Le service WhatsApp ne tourne pas : double-cliquez sur website\\whatsapp\\LANCER-WHATSAPP.bat sur le PC.', 'not-connected': 'WhatsApp n’est pas connecté : onglet WhatsApp → scanner le QR code.', 'not-new': 'Seules les commandes « Nouvelle » peuvent être confirmées.', 'already-queued': 'Message déjà en cours d’envoi.', 'not-on-whatsapp': 'Ce numéro n’a pas WhatsApp.', db: 'Base de données indisponible.' };

function WaButton({ o, reload, goWa, auto }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  if (o.status !== 'new') return null;
  const sent = o.wa?.status === 'sent';
  async function send() {
    if (sent && !confirm('Un message a déjà été envoyé. Renvoyer un nouveau message ? (l’ancien lien ne marchera plus)')) return;
    setErr('');
    if (!auto) {
      const w = window.open('about:blank', '_blank'); // opened now, before the await, so the browser doesn't block it
      setBusy(true);
      const j = await api(`/api/admin/orders/${o._id}/whatsapp`, { method: 'POST', body: JSON.stringify({ mode: 'link' }) });
      setBusy(false);
      if (j.ok) { if (w) w.location.href = j.url; else location.href = j.url; reload(); } else { w?.close(); setErr(j.error); }
      return;
    }
    setBusy(true);
    const j = await api(`/api/admin/orders/${o._id}/whatsapp`, { method: 'POST', body: JSON.stringify({ mode: 'auto' }) });
    setBusy(false);
    if (!j.ok) setErr(j.error); else reload();
  }
  return (<span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
    <button type="button" className="wa" disabled={busy || o.wa?.status === 'queued'} onClick={send}>{busy ? 'Envoi…' : sent ? '↻ Renvoyer WhatsApp' : auto ? '📲 Envoyer confirmation WhatsApp' : '📲 Confirmer via WhatsApp'}</button>
    {err && <span className="err">{WA_ERR[err] || err} {['worker-offline', 'not-connected'].includes(err) && <button type="button" className="link" onClick={goWa}>Ouvrir l’onglet WhatsApp</button>}</span>}
  </span>);
}

function WaInfo({ wa }) {
  if (!wa?.status) return null;
  const t = (d) => (d ? new Date(d).toLocaleString('fr-TN', { dateStyle: 'short', timeStyle: 'short' }) : '');
  const label = wa.answer === 'confirm' ? `✅ Confirmée par le client (${wa.answeredBy === 'link' ? 'lien' : 'WhatsApp'}) · ${t(wa.answeredAt)}`
    : wa.answer === 'cancel' ? `❌ Annulée par le client (${wa.answeredBy === 'link' ? 'lien' : 'WhatsApp'}) · ${t(wa.answeredAt)}`
    : wa.status === 'queued' ? '⏳ Message WhatsApp en file d’envoi…'
    : wa.status === 'sent' && wa.manual ? `✓ WhatsApp ouvert avec le message · ${t(wa.sentAt)} · le client confirme par le lien (automatique) — s’il répond 1 ou 0, cliquez ✓ Confirmée / ✕ Annulée`
    : wa.status === 'sent' ? `✓ Message WhatsApp envoyé · ${t(wa.sentAt)} · en attente de réponse`
    : wa.status === 'failed' ? `⚠️ Échec WhatsApp : ${WA_ERR[wa.error] || wa.error}` : '';
  return (<div className="wainfo">{label}{wa.lastIncoming && <div>💬 Dernier message du client : « {wa.lastIncoming} »</div>}</div>);
}

function WhatsApp() {
  const [st, setSt] = useState(null); const [busy, setBusy] = useState(false);
  const load = useCallback(() => api('/api/admin/whatsapp').then(setSt), []);
  useEffect(() => { load(); const t = setInterval(load, 2500); return () => clearInterval(t); }, [load]);
  const act = async (action) => { if (action === 'logout' && !confirm('Déconnecter ce numéro WhatsApp du panneau ?')) return; setBusy(true); await api('/api/admin/whatsapp', { method: 'POST', body: JSON.stringify({ action }) }); setBusy(false); load(); };
  if (!st) return <p>Chargement…</p>;
  if (!st.ok) return <div className="warn">Base de données non connectée : WhatsApp a besoin de MONGODB_URI.</div>;
  return (<>
    <h2>WhatsApp</h2>
    <div className="card">
      {st.status === 'offline' && <><div className="ok"><b>Sans rien installer :</b> dans « Commandes », le bouton vert <b>📲 Confirmer via WhatsApp</b> ouvre votre WhatsApp avec le message prêt. Vous appuyez sur Envoyer, et quand la cliente touche le lien de confirmation, la commande passe en « Confirmée » ici, en direct.</div>
        <div className="warn"><b>Envoi 100 % automatique (QR code) :</b> le service WhatsApp n’est pas lancé. Vercel ne peut pas le faire tourner, il tourne sur votre PC :
          <ol style={{ margin: '8px 0 0', paddingInlineStart: 20, lineHeight: 1.7 }}>
            <li>Sur le PC, ouvrez le dossier du projet <code>Luma\website\whatsapp</code>.</li>
            <li>Double-cliquez sur <b>LANCER-WHATSAPP.bat</b>.</li>
            <li>La première fois, collez la valeur <code>MONGODB_URI</code> de Vercel (Settings → Environment Variables). Pour un test en local, appuyez juste sur Entrée.</li>
            <li>Le QR code apparaît ici, sur cette page, en quelques secondes. Scannez-le : WhatsApp → Appareils connectés → Connecter un appareil.</li>
          </ol>
          <p style={{ margin: '8px 0 0' }}>Laissez la fenêtre noire ouverte : l’envoi automatique marche tant que le PC est allumé.</p></div></>}
      {st.status === 'disconnected' && <><p>Aucun numéro connecté.{st.error === 'qr-expired' && ' Le QR code a expiré.'}{st.error === 'logged-out' && ' La session a été fermée depuis le téléphone.'}</p>
        <button className="p" disabled={busy || st.command === 'connect'} onClick={() => act('connect')}>{st.command === 'connect' ? 'Préparation du QR code…' : 'Connecter WhatsApp'}</button></>}
      {st.status === 'connecting' && <p>Connexion en cours…</p>}
      {st.status === 'qr' && <div className="qrbox">
        {st.qr && <img src={st.qr} alt="QR code WhatsApp" width="280" height="280" />}
        <ol><li>Ouvrez <b>WhatsApp</b> (ou WhatsApp Business) sur le téléphone de la boutique.</li><li>Menu ⋮ / Réglages → <b>Appareils connectés</b> → <b>Connecter un appareil</b>.</li><li>Scannez ce QR code. Il se renouvelle tout seul.</li></ol>
      </div>}
      {st.status === 'connected' && <><div className="ok">✓ Connecté : <b>+{st.me}</b>{st.name ? ` (${st.name})` : ''}</div>
        <p className="muted">Dans « Commandes », cliquez sur <b>📲 Envoyer confirmation WhatsApp</b>. Le client répond <b>1</b> / « Confirmer » ou <b>0</b> / « Annuler », ou touche le lien : la commande passe automatiquement en « Confirmée » ou « Annulée ».{st.queued ? ` · ${st.queued} message(s) en file.` : ''}</p>
        <button disabled={busy} onClick={() => act('logout')}>Déconnecter WhatsApp</button></>}
    </div>
    <p className="muted">Conseils : utilisez un numéro dédié à la boutique, n’écrivez qu’aux clientes qui ont commandé, et évitez les envois en masse (risque de blocage du numéro par WhatsApp).</p>
  </>);
}

function Messages() {
  const [data, setData] = useState(null);
  useEffect(() => { api('/api/admin/messages').then(setData); }, []);
  return (<><h2>Messages</h2>
    {data && !data.ok && <div className="warn">Impossible de charger les messages.</div>}
    {data?.items?.length === 0 && <p className="muted">Aucun message.</p>}
    {data?.items?.map((m) => <div className="card" key={m._id}><div className="row"><b>{m.name} · {m.contact}</b><span className="muted">{new Date(m.createdAt).toLocaleString('fr-TN')}</span></div><p style={{ whiteSpace: 'pre-wrap', margin: '8px 0 0' }}>{m.message}</p></div>)}
  </>);
}

function Settings() {
  const [s, setS] = useState(null); const [blockers, setBlockers] = useState([]); const [msg, setMsg] = useState('');
  useEffect(() => { api('/api/admin/settings').then((j) => { if (j.ok) { setS(j.settings); setBlockers(j.blockers); } else setMsg('Erreur de chargement'); }); }, []);
  if (!s) return <p>{msg || 'Chargement…'}</p>;
  const set = (k, v) => setS({ ...s, [k]: v });
  const sub = (k, sk, v) => setS({ ...s, [k]: { ...s[k], [sk]: v } });
  async function save(e) {
    e.preventDefault(); setMsg('');
    const j = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(s) });
    if (j.ok) { setS(j.settings); setBlockers(j.blockers); setMsg('Enregistré ✓'); } else setMsg('Erreur : ' + j.error);
  }
  const loc = (k, label) => <div className="grid">{['fr', 'ar'].map((l) => <label key={l}>{label} ({l.toUpperCase()})<textarea rows={2} dir={l === 'ar' ? 'rtl' : 'ltr'} value={s[k]?.[l] || ''} onChange={(e) => sub(k, l, e.target.value)} /></label>)}</div>;
  return (<form onSubmit={save}>
    <h2>Réglages de la boutique</h2>
    {blockers.length ? <div className="warn"><b>La boutique n’accepte pas encore de commandes :</b><ul style={{ margin: '6px 0 0' }}>{blockers.map((b) => <li key={b}>{WHY[b]}</li>)}</ul></div> : <div className="ok">✓ La boutique accepte les commandes.</div>}
    <div className="card" style={{ background: s.testPrices ? '#fff4e5' : undefined }}><h3>Prix de test</h3>
      <p className="muted" style={{ marginTop: 0 }}>{s.testPrices ? 'Les prix actuels sont des prix de TEST tirés au hasard (un bandeau l’indique sur le site). Remplacez-les par vos vrais prix et décochez la case avant de vendre.' : 'Pour tester les commandes sans vrais prix, tirez des prix au hasard.'}</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={() => { const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); setS({ ...s, testPrices: true, ordersOpen: true, cod: true, prices: { underarm: r(29, 49), intimate: r(35, 59) }, deliveryFee: r(6, 9) }); setMsg('Nouveaux prix tirés — cliquez « Enregistrer »'); }}>🎲 Prix de test aléatoires</button>
        <label className="chk"><input type="checkbox" checked={!!s.testPrices} onChange={(e) => set('testPrices', e.target.checked)} />Prix de test (fictifs)</label>
      </div></div>
    <div className="card"><h3>Commandes & prix (DT)</h3><div className="grid">
      <label className="chk"><input type="checkbox" checked={s.ordersOpen} onChange={(e) => set('ordersOpen', e.target.checked)} />Ouvrir les commandes</label>
      <label>Prix Underarm Cream (0 = non confirmé)<input type="number" min="0" step="0.1" value={s.prices.underarm} onChange={(e) => sub('prices', 'underarm', e.target.value)} /></label>
      <label>Prix Intimate Freshness Cream<input type="number" min="0" step="0.1" value={s.prices.intimate} onChange={(e) => sub('prices', 'intimate', e.target.value)} /></label>
      <label className="chk"><input type="checkbox" checked={s.available.underarm} onChange={(e) => sub('available', 'underarm', e.target.checked)} />Underarm disponible</label>
      <label className="chk"><input type="checkbox" checked={s.available.intimate} onChange={(e) => sub('available', 'intimate', e.target.checked)} />Intimate disponible</label>
      <label>Quantité max par produit<input type="number" min="1" max="50" value={s.maxQty} onChange={(e) => set('maxQty', e.target.value)} /></label>
    </div></div>
    <div className="card"><h3>Livraison & paiement</h3><div className="grid">
      <label>Frais de livraison DT (-1 = non confirmé, 0 = offerte)<input type="number" min="-1" step="0.1" value={s.deliveryFee} onChange={(e) => set('deliveryFee', e.target.value)} /></label>
      <label>Livraison offerte dès (DT, 0 = jamais)<input type="number" min="0" step="0.1" value={s.freeDeliveryFrom} onChange={(e) => set('freeDeliveryFrom', e.target.value)} /></label>
      <label className="chk"><input type="checkbox" checked={s.cod} onChange={(e) => set('cod', e.target.checked)} />Paiement à la livraison confirmé</label>
    </div>{loc('deliveryText', 'Texte livraison : transporteur, zones, délais')}</div>
    <div className="card"><h3>Bandeau d’annonce (uniquement une vraie offre)</h3>{loc('announcement', 'Annonce')}</div>
    <div className="card"><h3>Contact & réseaux</h3><div className="grid">
      {[['phone', 'Téléphone'], ['whatsapp', 'WhatsApp'], ['email', 'E-mail'], ['instagram', 'Instagram (https://…)'], ['facebook', 'Facebook (https://…)'], ['tiktok', 'TikTok (https://…)']].map(([k, l]) => <label key={k}>{l}<input value={s[k]} onChange={(e) => set(k, e.target.value)} /></label>)}
    </div>{loc('hours', 'Horaires')}</div>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><button className="p">Enregistrer</button><span>{msg}</span></div>
  </form>);
}

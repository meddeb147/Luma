'use client';
/* eslint-disable @next/next/no-img-element */
import { Fragment, useEffect, useState, useCallback, useRef } from 'react';
import { STATUSES, GOVERNORATES, PRODUCTS } from '@/lib/catalog';
import { Icon } from '@/components/Icon';

const WHY = { database: 'Base de données (MONGODB_URI) non connectée', prices: 'Aucun prix renseigné', delivery: 'Frais de livraison non renseignés', payment: 'Paiement à la livraison non confirmé', closed: 'Commandes fermées (case « Ouvrir les commandes »)' };
const gov = (id) => GOVERNORATES.find((g) => g.id === id)?.fr || id || '—';
const api = (u, o = {}) => fetch(u, { ...o, headers: { 'Content-Type': 'application/json' } }).then(async (r) => { if (r.status === 401) location.href = '/admin/login'; return r.json(); }).catch(() => ({ ok: false, error: 'network' }));
const ST = Object.fromEntries(STATUSES.map((s) => [s.id, s]));
const PROD = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const DT = (n) => (n == null ? '—' : `${Number(n).toLocaleString('fr-TN', { maximumFractionDigits: 2 })} DT`);
const phoneFmt = (p) => (p || '').replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3');
const when = (d, opt = { dateStyle: 'short', timeStyle: 'short' }) => (d ? new Date(d).toLocaleString('fr-TN', opt) : '');
const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'à l’instant'; if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`; if (s < 7 * 86400) return `il y a ${Math.floor(s / 86400)} j`;
  return when(d, { dateStyle: 'medium' });
};
const copy = async (t, set) => { try { await navigator.clipboard.writeText(t); set?.('Copié ✓'); setTimeout(() => set?.(''), 1500); } catch {} };
const mapsUrl = (o) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([o.address, o.city, gov(o.governorate), 'Tunisie'].filter(Boolean).join(', '))}`;

const SearchIc = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>;
function Pill({ s }) { const x = ST[s]; return x ? <span className="pill" style={{ color: x.color, background: x.color + '18' }}>{x.label}</span> : null; }
function Thumbs({ lines }) {
  return <span className="thumbs">{(lines || []).map((l) => <span key={l.id} title={`${l.qty} × ${l.name}`}><img src={PROD[l.id]?.images[0].src} alt="" />{<em>{l.qty}</em>}</span>)}</span>;
}

function beep() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1175].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.15, a.currentTime + i * 0.18); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + i * 0.18 + 0.25); o.connect(g).connect(a.destination); o.start(a.currentTime + i * 0.18); o.stop(a.currentTime + i * 0.18 + 0.3); });
  } catch {}
}

const NAV = [['dash', 'Tableau de bord', 'layers'], ['orders', 'Commandes', 'cart'], ['clients', 'Clientes', 'heart'], ['products', 'Produits', 'tube'], ['whatsapp', 'WhatsApp', 'chat'], ['messages', 'Messages', 'mail'], ['settings', 'Réglages', 'flask']];

export default function AdminApp({ open }) {
  const [tab, setTab] = useState('dash');
  const [pulse, setPulse] = useState(null); // latest orders page 1 + counts, polled for the whole panel
  const [tick, setTick] = useState(0);
  const [fresh, setFresh] = useState([]);
  const [toast, setToast] = useState(null);
  const [drawer, setDrawer] = useState(null); // order shown in the side panel
  const [wa, setWa] = useState(null);
  const seen = useRef(null);

  const poll = useCallback(async () => {
    const [j, w] = await Promise.all([api('/api/admin/orders?limit=20'), api('/api/admin/whatsapp')]);
    setWa(w?.ok ? w : null);
    if (!j?.ok) { setPulse((p) => (p ? { ...p, ok: false } : { ok: false })); return; }
    const ids = j.items.map((o) => o._id);
    if (seen.current) {
      const added = j.items.filter((o) => !seen.current.has(o._id));
      if (added.length) {
        setFresh((f) => [...f, ...added.map((o) => o._id)]); beep();
        setToast(added[0]); document.title = `(${added.length}) Nouvelle commande · LUMA`;
        setTick((t) => t + 1);
      }
      const changed = j.items.some((o) => pulse?.items?.find((x) => x._id === o._id && (x.status !== o.status || x.wa?.status !== o.wa?.status || x.wa?.answer !== o.wa?.answer)));
      if (changed) setTick((t) => t + 1);
    }
    seen.current = new Set([...(seen.current || []), ...ids]);
    setPulse(j);
  }, [pulse]);
  const pollRef = useRef(poll); pollRef.current = poll;
  useEffect(() => { pollRef.current(); const t = setInterval(() => pollRef.current(), 4000); return () => clearInterval(t); }, []);
  useEffect(() => { const f = () => { document.title = 'LUMA · Admin'; }; window.addEventListener('focus', f); return () => window.removeEventListener('focus', f); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 9000); return () => clearTimeout(t); }, [toast]);

  const openOrder = (o) => { setDrawer(o); setFresh((f) => f.filter((x) => x !== o._id)); };
  const refresh = () => { setTick((t) => t + 1); pollRef.current(); };
  const counts = pulse?.counts || {};
  const ctx = { tick, refresh, openOrder, fresh, wa, counts, live: !!pulse?.ok, go: setTab };

  return (<>
    {open && <div className="testbar">⚠️ Mode test : l’admin n’a pas de mot de passe. Ajoutez ADMIN_PASSWORD et ADMIN_SECRET (Vercel → Settings → Environment Variables) avant de vrais clients.</div>}
    <div className="shell">
      <aside className="side">
        <div className="brand">LUMA <small>ADMIN</small></div>
        {NAV.map(([k, l, ic]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><Icon name={ic} /><span className="lbl">{l}</span>
          {k === 'orders' && counts.new > 0 && <span className="cnt">{counts.new}</span>}</button>)}
        <div className="foot">
          <span className={pulse?.ok ? 'live' : 'live off'} style={{ color: pulse?.ok ? '#9be3b0' : '#ffb4a8' }}>{pulse?.ok ? 'En direct' : 'Hors ligne'}</span>
          <a href="/fr" target="_blank" rel="noreferrer">Voir la boutique ↗</a>
          {!open && <button style={{ padding: 0, fontSize: 12, opacity: .85 }} onClick={async () => { await fetch('/api/admin/logout', { method: 'POST' }); location.href = '/admin/login'; }}>Déconnexion</button>}
        </div>
      </aside>
      <div className="content">
        {tab === 'dash' && <Dashboard {...ctx} recent={pulse?.items} />}
        {tab === 'orders' && <Orders {...ctx} />}
        {tab === 'clients' && <Clients {...ctx} />}
        {tab === 'products' && <Products {...ctx} />}
        {tab === 'whatsapp' && <WhatsApp />}
        {tab === 'messages' && <Messages />}
        {tab === 'settings' && <Settings />}
      </div>
    </div>
    {drawer && <OrderDrawer key={drawer._id} order={drawer} close={() => setDrawer(null)} wa={wa} onChange={(o) => { setDrawer(o); refresh(); }} go={(t) => { setDrawer(null); setTab(t); }} />}
    {toast && <div className="toast" role="status" onClick={() => { openOrder(toast); setToast(null); }}><Icon name="cart" /><div><b>Nouvelle commande · {DT(toast.total)}</b><span>{toast.name} · {toast.city} — cliquez pour ouvrir</span></div></div>}
  </>);
}

function Top({ title, sub, children }) {
  return <div className="topbar"><div><h2>{title}</h2>{sub && <div className="muted" style={{ marginTop: 4 }}>{sub}</div>}</div><div className="sp">{children}</div></div>;
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ tick, openOrder, recent, go, live }) {
  const [d, setD] = useState(null);
  useEffect(() => { api('/api/admin/stats').then(setD); }, [tick]);
  if (!d) return <><Top title="Tableau de bord" /><div className="page"><p className="muted">Chargement…</p></div></>;
  if (!d.ok) return <><Top title="Tableau de bord" /><div className="page"><div className="warn">Impossible de lire la base de données (MONGODB_URI).</div></div></>;
  const s = d.stats; const max = Math.max(1, ...s.days.map((x) => x.orders));
  const totalSt = Math.max(1, s.total);
  return (<>
    <Top title="Bonjour 👋" sub={`${new Date().toLocaleDateString('fr-TN', { weekday: 'long', day: 'numeric', month: 'long' })} · ${live ? 'mise à jour en direct' : 'hors ligne'}`}>
      <button className="btn" onClick={() => go('orders')}><Icon name="cart" />Toutes les commandes</button>
    </Top>
    <div className="page">
      {d.testPrices && <div className="warn"><b>Prix de test actifs.</b> Les montants ci-dessous viennent de commandes de test. Mettez vos vrais prix dans Réglages avant de vendre.</div>}
      <div className="kpis">
        <button className="kpi hl" onClick={() => go('orders')}><div className="l">À confirmer</div><div className="v">{s.byStatus.new}</div><div className="s">{DT(s.pending)} en attente</div></button>
        <div className="kpi"><div className="l">Aujourd’hui</div><div className="v">{s.today}</div><div className="s">{s.week} sur 7 jours · {s.month} sur 30 j</div></div>
        <div className="kpi rose"><div className="l">Ventes</div><div className="v">{DT(s.revenue)}</div><div className="s">confirmées, expédiées, livrées · {DT(s.delivered)} livrées</div></div>
        <div className="kpi"><div className="l">Panier moyen</div><div className="v">{DT(s.avgBasket)}</div><div className="s">sur les ventes</div></div>
        <div className="kpi lav"><div className="l">Taux de confirmation</div><div className="v">{s.confirmRate == null ? '—' : `${s.confirmRate} %`}</div><div className="s">commandes traitées non annulées</div></div>
        <button className="kpi" onClick={() => go('clients')}><div className="l">Clientes</div><div className="v">{s.customers}</div><div className="s">{s.repeatCustomers} ont recommandé</div></button>
      </div>
      <div className="cols">
        <div className="card">
          <div className="row"><h3>Commandes · 14 derniers jours</h3><span className="muted">{s.days.reduce((a, x) => a + x.orders, 0)} commandes</span></div>
          <div className="bars">{s.days.map((x) => <div key={x.day} title={`${x.day} : ${x.orders} commande(s), ${DT(x.revenue)}`}><b>{x.orders || ''}</b><i className={x.orders ? '' : 'z'} style={{ height: `${(x.orders / max) * 100}%` }} /><span>{new Date(x.day).getDate()}</span></div>)}</div>
        </div>
        <div className="card">
          <h3>Statuts</h3>
          <div className="stack">{STATUSES.map((x) => s.byStatus[x.id] ? <i key={x.id} style={{ width: `${(s.byStatus[x.id] / totalSt) * 100}%`, background: x.color }} /> : null)}</div>
          <div className="legend">{STATUSES.map((x) => <span key={x.id}><i style={{ background: x.color }} />{x.label} <b>{s.byStatus[x.id]}</b></span>)}</div>
          <h3 style={{ marginTop: 18 }}>Top gouvernorats</h3>
          {s.governorates.length ? <div style={{ display: 'grid', gap: 6 }}>{s.governorates.map((g) => <div key={g.id} className="row" style={{ fontSize: 14 }}><span>{gov(g.id)}</span><span className="muted">{g.orders} · <b style={{ color: 'var(--ink)' }}>{DT(g.revenue)}</b></span></div>)}</div> : <p className="muted">Pas encore de ventes.</p>}
        </div>
      </div>
      <div className="grid" style={{ marginTop: 16 }}>
        {s.products.map((p) => <div key={p.id} className="card" style={{ margin: 0 }}><div className={`prod ${p.id === 'underarm' ? 'u' : 'i'}`}><img src={PROD[p.id].images[0].src} alt="" /><div>
          <b style={{ fontSize: 15 }}>{p.name}</b><div className="muted">{d.prices?.[p.id] ? `Prix ${DT(d.prices[p.id])}` : 'Prix non renseigné'} · {d.available?.[p.id] === false ? 'indisponible' : 'disponible'}</div>
          <div className="mini"><div><b>{p.units}</b><span>unités vendues</span></div><div><b>{DT(p.revenue)}</b><span>chiffre</span></div><div><b>{p.orders}</b><span>commandes</span></div></div></div></div></div>)}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="row" style={{ marginBottom: 6 }}><h3>Dernières commandes</h3><button className="btn s q" onClick={() => go('orders')}>Tout voir →</button></div>
        {recent?.length ? <OrderTable items={recent.slice(0, 6)} openOrder={openOrder} fresh={[]} compact /> : <div className="empty"><b>Aucune commande</b>Passez une commande sur le site : elle apparaîtra ici toute seule, avec un son.</div>}
      </div>
    </div>
  </>);
}

/* ---------------- Orders ---------------- */
function OrderTable({ items, openOrder, fresh, compact }) {
  return (<table className="tbl"><thead><tr><th>Commande</th><th>Cliente</th>{!compact && <th className="hide-m">Livraison</th>}<th>Produits</th><th>Statut</th><th style={{ textAlign: 'end' }}>Total</th></tr></thead>
    <tbody>{items.map((o) => (
      <tr key={o._id} className={fresh.includes(o._id) ? 'fresh' : ''} onClick={() => openOrder(o)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && openOrder(o)}>
        <td><div className="who">{fresh.includes(o._id) && <span className="new">NOUVEAU</span>}<b>{o.ref}</b><span>{ago(o.createdAt)}</span></div></td>
        <td><div className="who"><b>{o.name}</b><span dir="ltr">{phoneFmt(o.phone)}</span></div></td>
        {!compact && <td className="hide-m"><div className="who"><b>{o.city}</b><span>{gov(o.governorate)}</span></div></td>}
        <td><Thumbs lines={o.lines} /></td>
        <td><Pill s={o.status} />{o.wa?.answer && <div className="muted" style={{ marginTop: 4 }}>{o.wa.answer === 'confirm' ? '✅ cliente a confirmé' : '❌ cliente a annulé'}</div>}{!o.wa?.answer && o.wa?.status === 'sent' && <div className="muted" style={{ marginTop: 4 }}>WhatsApp envoyé</div>}</td>
        <td className="num">{DT(o.total)}</td>
      </tr>))}</tbody></table>);
}

function Orders({ tick, openOrder, fresh, wa, live, go }) {
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const [data, setData] = useState(null); const [items, setItems] = useState([]);
  const load = useCallback(async (p = 1) => {
    const j = await api(`/api/admin/orders?q=${encodeURIComponent(q)}&status=${status}&page=${p}&limit=30`);
    setData(j); if (j?.ok) setItems((cur) => (p === 1 ? j.items : [...cur, ...j.items])); setPage(p);
  }, [q, status]);
  useEffect(() => { const t = setTimeout(() => load(1), 250); return () => clearTimeout(t); }, [load, tick]);
  const c = data?.counts || {};
  const auto = wa?.status === 'connected';
  return (<>
    <Top title="Commandes" sub={<><span className={live ? 'live' : 'live off'}>{live ? 'En direct' : 'Hors ligne'}</span> · WhatsApp : {auto ? <b>envoi automatique (+{wa.me})</b> : <>via votre téléphone (<button className="link" onClick={() => go('whatsapp')}>connecter le QR</button>)</>}</>}>
      <div className="search"><SearchIc /><input placeholder="Nom, téléphone, réf, ville…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" /></div>
      <a className="btn" href={`/api/admin/orders/export?q=${encodeURIComponent(q)}&status=${status}`}><Icon name="layers" />Export Excel (CSV)</a>
    </Top>
    <div className="page">
      <div className="tabs">
        <button aria-pressed={status === ''} onClick={() => setStatus('')}>Toutes <em>{c.all ?? '…'}</em></button>
        {STATUSES.map((s) => <button key={s.id} aria-pressed={status === s.id} onClick={() => setStatus(s.id)}>{s.label} <em>{c[s.id] ?? 0}</em></button>)}
      </div>
      {data && !data.ok && <div className="warn">Impossible de charger les commandes (base de données ?).</div>}
      {data?.ok && !items.length && <div className="card empty"><b>{q || status ? 'Aucun résultat' : 'Aucune commande pour l’instant'}</b>{q || status ? 'Essayez un autre filtre.' : 'Elles apparaîtront ici toutes seules, avec un son.'}</div>}
      {items.length > 0 && <OrderTable items={items} openOrder={openOrder} fresh={fresh} />}
      {data?.ok && page < data.pages && <div className="more"><button className="btn" onClick={() => load(page + 1)}>Afficher plus ({data.total - items.length})</button></div>}
    </div>
  </>);
}

const FLOW = ['new', 'confirmed', 'shipped', 'delivered'];
const NEXT = { new: ['confirmed', '✓ Confirmer'], confirmed: ['shipped', '🚚 Marquer expédiée'], shipped: ['delivered', '📦 Marquer livrée'] };

function OrderDrawer({ order, close, wa, onChange, go }) {
  const [o, setO] = useState(order);
  const [note, setNote] = useState(order.adminNote || '');
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [client, setClient] = useState(null);
  useEffect(() => { setO(order); }, [order]);
  useEffect(() => { api(`/api/admin/customers?q=${o.phone}`).then((j) => setClient(j?.items?.find((c) => c.phone === o.phone) || null)); }, [o.phone]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && close(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [close]);
  const patch = async (body) => {
    setBusy(true); const j = await api(`/api/admin/orders/${o._id}`, { method: 'PATCH', body: JSON.stringify(body) }); setBusy(false);
    if (j.ok) { setO(j.order); onChange(j.order); setMsg('Enregistré ✓'); setTimeout(() => setMsg(''), 1500); }
  };
  const setStatus = (s) => { if (['cancelled', 'returned'].includes(s) && !confirm(`Passer la commande en « ${ST[s].label} » ?`)) return; patch({ status: s }); };
  const step = FLOW.indexOf(o.status);
  const other = client && client.orders > 1 ? client.orders - 1 : 0;
  return (<>
    <div className="scrim" onClick={close} />
    <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Commande ${o.ref}`}>
      <div className="dh"><div><h3 style={{ margin: 0 }}>{o.ref}</h3><div className="muted">{when(o.createdAt, { dateStyle: 'full', timeStyle: 'short' })}</div></div><Pill s={o.status} /><button className="x" onClick={close} aria-label="Fermer"><Icon name="close" /></button></div>
      <div className="db">
        <div className="card">
          {step >= 0 ? <div className="steps">{FLOW.map((s, i) => <div key={s} className={i <= step ? 'on' : ''}>{ST[s].label}</div>)}</div>
            : <div className="warn" style={{ marginBottom: 10 }}>Commande <b>{ST[o.status]?.label.toLowerCase()}</b>.</div>}
          <div className="acts" style={{ marginTop: 0 }}>
            {NEXT[o.status] && <button className="btn p" disabled={busy} onClick={() => setStatus(NEXT[o.status][0])}>{NEXT[o.status][1]}</button>}
            {['new', 'confirmed'].includes(o.status) && <button className="btn r" disabled={busy} onClick={() => setStatus('cancelled')}>✕ Annuler</button>}
            {['shipped', 'delivered'].includes(o.status) && <button className="btn r" disabled={busy} onClick={() => setStatus('returned')}>↩ Retour</button>}
            <select value={o.status} onChange={(e) => setStatus(e.target.value)} style={{ width: 'auto', marginInlineStart: 'auto' }} aria-label="Changer le statut">{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          </div>
          {msg && <div className="muted" style={{ marginTop: 8, color: 'var(--ok)' }}>{msg}</div>}
        </div>

        {o.status === 'new' && <div className="card"><h3>Confirmation WhatsApp</h3><WaButton o={o} reload={async () => { const j = await api(`/api/admin/orders?q=${o.ref}`); const n = j?.items?.[0]; if (n) { setO(n); onChange(n); } }} goWa={() => go('whatsapp')} auto={wa?.status === 'connected'} /><WaInfo wa={o.wa} /></div>}
        {o.status !== 'new' && o.wa?.status && <div className="card"><h3>WhatsApp</h3><WaInfo wa={o.wa} /></div>}

        <div className="card">
          <div className="row"><h3 style={{ margin: 0 }}>Cliente</h3>{other > 0 ? <span className="badge-loyal">♥ {other} autre{other > 1 ? 's' : ''} commande{other > 1 ? 's' : ''} · {DT(client.spent)}</span> : <span className="muted">Première commande</span>}</div>
          <dl className="kv" style={{ marginTop: 12 }}>
            <dt>Nom</dt><dd>{o.name}</dd>
            <dt>Téléphone</dt><dd dir="ltr" style={{ textAlign: 'start' }}>+216 {phoneFmt(o.phone)}</dd>
            <dt>Gouvernorat</dt><dd>{gov(o.governorate)}</dd>
            <dt>Ville</dt><dd>{o.city}</dd>
            <dt>Adresse</dt><dd>{o.address}</dd>
            <dt>Langue</dt><dd>{o.lang === 'ar' ? 'Arabe' : 'Français'}</dd>
            {o.note && <><dt>Sa note</dt><dd style={{ background: '#fff8e6', padding: '6px 10px', borderRadius: 10 }}>📝 {o.note}</dd></>}
          </dl>
          <div className="acts">
            <a className="btn s" href={`tel:+216${o.phone}`}><Icon name="phone" />Appeler</a>
            <a className="btn s g" href={`https://wa.me/216${o.phone}`} target="_blank" rel="noreferrer"><Icon name="chat" />Discuter</a>
            <a className="btn s" href={mapsUrl(o)} target="_blank" rel="noreferrer"><Icon name="globe" />Carte</a>
            <button className="btn s q" onClick={() => copy(`${o.name}\n+216 ${phoneFmt(o.phone)}\n${o.address}\n${o.city}, ${gov(o.governorate)}`, setMsg)}>Copier l’adresse de livraison</button>
          </div>
        </div>

        <div className="card">
          <h3>Produits</h3>
          {o.lines.map((l) => <div className="line" key={l.id}><img src={PROD[l.id]?.images[0].src} alt="" style={{ background: l.id === 'underarm' ? 'var(--rose)' : 'var(--lav)' }} /><div><b>{l.name}</b><div className="muted">{l.qty} × {DT(l.unit)}</div></div><b>{DT(l.total)}</b></div>)}
          <div className="totals">{o.discount > 0 && <div><span className="muted">Offre Duo</span><span>−{DT(o.discount)}</span></div>}<div><span className="muted">Sous-total</span><span>{DT(o.subtotal)}</span></div><div><span className="muted">Livraison</span><span>{o.ship === 0 ? 'Offerte' : DT(o.ship)}</span></div><div className="t"><span>Total à encaisser</span><span>{DT(o.total)}</span></div></div>
          <p className="muted" style={{ margin: '8px 0 0' }}>💵 Paiement à la livraison</p>
        </div>

        <div className="card">
          <h3>Note interne</h3>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : appeler après 18 h, livreur, n° de suivi…" />
          <div className="acts"><button className="btn s p" disabled={busy || note === (o.adminNote || '')} onClick={() => patch({ adminNote: note })}>Enregistrer la note</button></div>
        </div>

        <div className="card">
          <h3>Historique</h3>
          <ul className="tl">
            {[...(o.history || []).map((h) => ({ at: h.at, t: `Statut : ${ST[h.status]?.label || h.status}` })),
              ...(o.wa?.sentAt ? [{ at: o.wa.sentAt, t: o.wa.manual ? 'WhatsApp ouvert avec le message' : 'Message WhatsApp envoyé' }] : []),
              ...(o.wa?.answeredAt ? [{ at: o.wa.answeredAt, t: o.wa.answer === 'confirm' ? `Cliente a confirmé (${o.wa.answeredBy === 'link' ? 'lien' : 'WhatsApp'})` : `Cliente a annulé (${o.wa.answeredBy === 'link' ? 'lien' : 'WhatsApp'})` }] : [])]
              .sort((a, b) => new Date(b.at) - new Date(a.at)).map((h, i) => <li key={i}>{h.t}<span>{when(h.at)}</span></li>)}
          </ul>
        </div>
      </div>
    </aside>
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
  return (<div style={{ display: 'grid', gap: 8 }}>
    <p className="muted" style={{ margin: 0 }}>{auto ? 'Le message part automatiquement depuis le numéro connecté.' : 'Ouvre votre WhatsApp avec le message prêt : appuyez sur Envoyer.'} La cliente répond 1 / 0 ou touche le lien, et la commande se met à jour ici.</p>
    <div><button type="button" className="wa" disabled={busy || o.wa?.status === 'queued'} onClick={send}>{busy ? 'Envoi…' : sent ? '↻ Renvoyer le WhatsApp' : auto ? '📲 Envoyer la confirmation WhatsApp' : '📲 Confirmer via WhatsApp'}</button></div>
    {err && <span className="err">{WA_ERR[err] || err} {['worker-offline', 'not-connected'].includes(err) && <button type="button" className="link" onClick={goWa}>Ouvrir l’onglet WhatsApp</button>}</span>}
  </div>);
}

function WaInfo({ wa }) {
  if (!wa?.status) return null;
  const by = wa.answeredBy === 'link' ? 'lien' : 'WhatsApp';
  const label = wa.answer === 'confirm' ? `✅ Confirmée par la cliente (${by}) · ${when(wa.answeredAt)}`
    : wa.answer === 'cancel' ? `❌ Annulée par la cliente (${by}) · ${when(wa.answeredAt)}`
    : wa.status === 'queued' ? '⏳ Message WhatsApp en file d’envoi…'
    : wa.status === 'sent' && wa.manual ? `✓ WhatsApp ouvert avec le message · ${when(wa.sentAt)} · si la cliente répond 1 ou 0 au lieu du lien, confirmez ou annulez à la main`
    : wa.status === 'sent' ? `✓ Message WhatsApp envoyé · ${when(wa.sentAt)} · en attente de réponse`
    : wa.status === 'failed' ? `⚠️ Échec WhatsApp : ${WA_ERR[wa.error] || wa.error}` : '';
  return (<div className="wainfo">{label}{wa.lastIncoming && <div>💬 Dernier message de la cliente : « {wa.lastIncoming} »</div>}</div>);
}

/* ---------------- Clients ---------------- */
function Clients({ tick, openOrder }) {
  const [q, setQ] = useState(''); const [d, setD] = useState(null); const [openRow, setOpenRow] = useState(null); const [sort, setSort] = useState('last');
  useEffect(() => { const t = setTimeout(() => api(`/api/admin/customers?q=${encodeURIComponent(q)}`).then(setD), 250); return () => clearTimeout(t); }, [q, tick]);
  const items = [...(d?.items || [])].sort((a, b) => sort === 'spent' ? b.spent - a.spent : sort === 'orders' ? b.orders - a.orders : new Date(b.last) - new Date(a.last));
  const show = async (ref) => { const j = await api(`/api/admin/orders?q=${encodeURIComponent(ref)}`); if (j?.items?.[0]) openOrder(j.items[0]); };
  return (<>
    <Top title="Clientes" sub={d?.ok ? `${d.total} cliente(s), regroupées par numéro de téléphone` : ''}>
      <div className="search"><SearchIc /><input placeholder="Nom, téléphone, ville…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher une cliente" /></div>
      <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ width: 'auto' }} aria-label="Trier"><option value="last">Plus récentes</option><option value="spent">Plus gros montants</option><option value="orders">Plus de commandes</option></select>
    </Top>
    <div className="page">
      {d && !d.ok && <div className="warn">Impossible de charger les clientes.</div>}
      {d?.ok && !items.length && <div className="card empty"><b>Aucune cliente</b>Elles apparaissent ici dès leur première commande.</div>}
      {items.length > 0 && <table className="tbl"><thead><tr><th>Cliente</th><th className="hide-m">Ville</th><th>Commandes</th><th className="hide-m">Produits achetés</th><th className="hide-m">Dernière</th><th style={{ textAlign: 'end' }}>Achats</th></tr></thead>
        <tbody>{items.map((c) => (<Fragment key={c.phone}>
          <tr onClick={() => setOpenRow(openRow === c.phone ? null : c.phone)}>
            <td><div className="who"><b>{c.name} {c.orders > 1 && <span className="badge-loyal" style={{ marginInlineStart: 4 }}>♥ fidèle</span>}</b><span dir="ltr">+216 {phoneFmt(c.phone)}</span></div></td>
            <td className="hide-m"><div className="who"><b>{c.city}</b><span>{gov(c.governorate)}</span></div></td>
            <td><b>{c.orders}</b> <span className="muted">{Object.entries(c.statuses).map(([s, n]) => `${n} ${ST[s]?.label.toLowerCase()}`).join(', ')}</span></td>
            <td className="hide-m"><span className="thumbs">{Object.entries(c.units).map(([id, n]) => <span key={id}><img src={PROD[id]?.images[0].src} alt={PROD[id]?.name.fr} /><em>{n}</em></span>)}{!Object.keys(c.units).length && <span className="muted">—</span>}</span></td>
            <td className="hide-m">{ago(c.last)}</td>
            <td className="num">{DT(c.spent)}</td>
          </tr>
          {openRow === c.phone && <tr style={{ cursor: 'default', background: '#fcf8f5' }}><td colSpan={6}>
            <div className="acts" style={{ marginTop: 0 }}>
              <a className="btn s" href={`tel:+216${c.phone}`}><Icon name="phone" />Appeler</a>
              <a className="btn s g" href={`https://wa.me/216${c.phone}`} target="_blank" rel="noreferrer"><Icon name="chat" />WhatsApp</a>
              <span className="muted" style={{ alignSelf: 'center' }}>{c.address}, {c.city} · cliente depuis {when(c.first, { dateStyle: 'medium' })}</span>
            </div>
            <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>{c.refs.map((r) => <button key={r._id} className="btn q" style={{ justifyContent: 'space-between', borderRadius: 12 }} onClick={() => show(r.ref)}><span>{r.ref} · {when(r.createdAt, { dateStyle: 'medium' })}</span><span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}><Pill s={r.status} /><b>{DT(r.total)}</b></span></button>)}</div>
          </td></tr>}
        </Fragment>))}</tbody></table>}
    </div>
  </>);
}

/* ---------------- Products ---------------- */
function Products({ tick }) {
  const [st, setSt] = useState(null); const [s, setS] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { api('/api/admin/stats').then(setSt); api('/api/admin/settings').then((j) => j.ok && setS(j.settings)); }, [tick]);
  const save = async () => { const j = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(s) }); setMsg(j.ok ? 'Enregistré ✓ (visible sur le site d’ici une minute)' : 'Erreur : ' + j.error); if (j.ok) setS(j.settings); };
  return (<>
    <Top title="Produits" sub="Prix, disponibilité et ventes de chaque crème" />
    <div className="page">
      {!s && <p className="muted">Chargement…</p>}
      {s && <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>{PRODUCTS.map((p) => { const x = st?.stats?.products.find((y) => y.id === p.id); return (
        <div className="card" key={p.id} style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
          <div style={{ background: p.id === 'underarm' ? 'var(--rose)' : 'var(--lav)', height: 220, display: 'flex', justifyContent: 'center' }}><img src={p.images[0].src} alt="" style={{ height: '100%', width: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} /></div>
          <div style={{ padding: 18, display: 'grid', gap: 12 }}>
            <div className="row"><h3 style={{ margin: 0 }}>{p.name.fr}</h3><a className="btn s q" href={`/fr/products/${p.slug}`} target="_blank" rel="noreferrer">Voir ↗</a></div>
            <div className="muted">{p.useArea.fr}</div>
            <div className="mini"><div><b>{x?.units ?? 0}</b><span>unités vendues</span></div><div><b>{DT(x?.revenue ?? 0)}</b><span>chiffre</span></div><div><b>{x?.orders ?? 0}</b><span>commandes</span></div></div>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <label>Prix (DT)<input type="number" min="0" step="0.1" value={s.prices[p.id]} onChange={(e) => setS({ ...s, prices: { ...s.prices, [p.id]: e.target.value } })} /></label>
              <label className="chk" style={{ alignSelf: 'end', paddingBottom: 10 }}><input type="checkbox" checked={s.available[p.id] !== false} onChange={(e) => setS({ ...s, available: { ...s.available, [p.id]: e.target.checked } })} />En vente</label>
            </div>
          </div>
        </div>); })}</div>}
      {s && <div className="card" style={{ marginTop: 16 }}><h3>Offre Duo 💗</h3><p className="muted" style={{ marginTop: 0 }}>Remise en DT quand la cliente achète les deux crèmes dans la même commande (0 = pas d’offre). Le site affiche alors « Le Duo » avec l’économie.</p>
        <label style={{ maxWidth: 260 }}>Remise Duo (DT)<input type="number" min="0" step="0.5" value={s.duoDiscount ?? 0} onChange={(e) => setS({ ...s, duoDiscount: e.target.value })} /></label></div>}
      {s && <div className="row" style={{ marginTop: 16, justifyContent: 'flex-start' }}><button className="btn p" onClick={save}>Enregistrer les prix</button><span className="muted">{msg}</span></div>}
    </div>
  </>);
}

/* ---------------- WhatsApp ---------------- */
function WhatsApp() {
  const [st, setSt] = useState(null); const [busy, setBusy] = useState(false);
  const load = useCallback(() => api('/api/admin/whatsapp').then(setSt), []);
  useEffect(() => { load(); const t = setInterval(load, 2500); return () => clearInterval(t); }, [load]);
  const act = async (action) => { if (action === 'logout' && !confirm('Déconnecter ce numéro WhatsApp du panneau ?')) return; setBusy(true); await api('/api/admin/whatsapp', { method: 'POST', body: JSON.stringify({ action }) }); setBusy(false); load(); };
  return (<>
    <Top title="WhatsApp" sub="Confirmation des commandes par message" />
    <div className="page">
      {!st && <p className="muted">Chargement…</p>}
      {st && !st.ok && <div className="warn">Base de données non connectée : WhatsApp a besoin de MONGODB_URI.</div>}
      {st?.ok && <div className="card">
        {st.status === 'offline' && <><div className="ok"><b>Sans rien installer :</b> dans une commande, le bouton vert <b>📲 Confirmer via WhatsApp</b> ouvre votre WhatsApp avec le message prêt. Vous appuyez sur Envoyer ; quand la cliente touche le lien, la commande passe en « Confirmée » ici, en direct.</div>
          <div className="warn" style={{ marginBottom: 0 }}><b>Envoi 100 % automatique (QR code) :</b> le service WhatsApp n’est pas lancé. Vercel ne peut pas le faire tourner, il tourne sur votre PC :
            <ol style={{ margin: '8px 0 0', paddingInlineStart: 20, lineHeight: 1.7 }}>
              <li>Sur le PC, ouvrez le dossier du projet <code>Luma\website\whatsapp</code>.</li>
              <li>Double-cliquez sur <b>LANCER-WHATSAPP.bat</b>.</li>
              <li>La première fois, collez la valeur <code>MONGODB_URI</code> de Vercel (Settings → Environment Variables), sans guillemets. Pour un test en local, appuyez juste sur Entrée.</li>
              <li>Le QR code apparaît ici en quelques secondes. Scannez-le : WhatsApp → Appareils connectés → Connecter un appareil.</li>
            </ol>
            <p style={{ margin: '8px 0 0' }}>Laissez la fenêtre noire ouverte : l’envoi automatique marche tant que le PC est allumé.</p></div></>}
        {st.status === 'disconnected' && <><p style={{ marginTop: 0 }}>Aucun numéro connecté.{st.error === 'qr-expired' && ' Le QR code a expiré.'}{st.error === 'logged-out' && ' La session a été fermée depuis le téléphone.'}</p>
          <button className="btn p" disabled={busy || st.command === 'connect'} onClick={() => act('connect')}>{st.command === 'connect' ? 'Préparation du QR code…' : 'Afficher le QR code'}</button></>}
        {st.status === 'connecting' && <p style={{ margin: 0 }}>Connexion en cours…</p>}
        {st.status === 'qr' && <div className="qrbox">
          {st.qr && <img src={st.qr} alt="QR code WhatsApp" width="280" height="280" />}
          <ol><li>Ouvrez <b>WhatsApp</b> (ou WhatsApp Business) sur le téléphone de la boutique.</li><li>Menu ⋮ / Réglages → <b>Appareils connectés</b> → <b>Connecter un appareil</b>.</li><li>Scannez ce QR code. Il se renouvelle tout seul.</li></ol>
        </div>}
        {st.status === 'connected' && <><div className="ok">✓ Connecté : <b>+{st.me}</b>{st.name ? ` (${st.name})` : ''}{st.queued ? ` · ${st.queued} message(s) en file` : ''}</div>
          <p className="muted">Dans une commande « Nouvelle », cliquez <b>📲 Envoyer la confirmation WhatsApp</b>. La cliente répond <b>1</b> / « Confirmer » ou <b>0</b> / « Annuler », ou touche le lien : la commande se met à jour toute seule.</p>
          <button className="btn r" disabled={busy} onClick={() => act('logout')}>Déconnecter WhatsApp</button></>}
      </div>}
      <p className="muted" style={{ marginTop: 14 }}>Conseils : utilisez un numéro dédié à la boutique, n’écrivez qu’aux clientes qui ont commandé, et évitez les envois en masse (risque de blocage du numéro par WhatsApp).</p>
    </div>
  </>);
}

/* ---------------- Messages ---------------- */
function Messages() {
  const [data, setData] = useState(null);
  useEffect(() => { api('/api/admin/messages').then(setData); }, []);
  const reply = (c) => { const d = (c || '').replace(/\D/g, ''); if (c?.includes('@')) return `mailto:${c}`; if (d.length === 8) return `https://wa.me/216${d}`; if (d.length === 11 && d.startsWith('216')) return `https://wa.me/${d}`; return null; };
  return (<>
    <Top title="Messages" sub="Formulaire de contact du site" />
    <div className="page">
      {data && !data.ok && <div className="warn">Impossible de charger les messages.</div>}
      {data?.items?.length === 0 && <div className="card empty"><b>Aucun message</b>Les messages du formulaire de contact arrivent ici.</div>}
      {data?.items?.map((m) => { const r = reply(m.contact); return <div className="card" key={m._id}>
        <div className="row"><div><b>{m.name}</b> <span className="muted">· {m.contact}</span></div><span className="muted">{ago(m.createdAt)}</span></div>
        <p style={{ whiteSpace: 'pre-wrap', margin: '10px 0 0' }}>{m.message}</p>
        {r && <div className="acts"><a className={r.startsWith('mailto') ? 'btn s' : 'btn s g'} href={r} target="_blank" rel="noreferrer"><Icon name={r.startsWith('mailto') ? 'mail' : 'chat'} />Répondre</a></div>}
      </div>; })}
    </div>
  </>);
}

/* ---------------- Settings ---------------- */
function Settings() {
  const [s, setS] = useState(null); const [blockers, setBlockers] = useState([]); const [msg, setMsg] = useState('');
  useEffect(() => { api('/api/admin/settings').then((j) => { if (j.ok) { setS(j.settings); setBlockers(j.blockers); } else setMsg('Erreur de chargement'); }); }, []);
  if (!s) return <><Top title="Réglages" /><div className="page"><p className="muted">{msg || 'Chargement…'}</p></div></>;
  const set = (k, v) => setS({ ...s, [k]: v });
  const sub = (k, sk, v) => setS({ ...s, [k]: { ...s[k], [sk]: v } });
  async function save(e) {
    e.preventDefault(); setMsg('');
    const j = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(s) });
    if (j.ok) { setS(j.settings); setBlockers(j.blockers); setMsg('Enregistré ✓'); } else setMsg('Erreur : ' + j.error);
  }
  const loc = (k, label) => <div className="grid" style={{ marginTop: 12 }}>{['fr', 'ar'].map((l) => <label key={l}>{label} ({l.toUpperCase()})<textarea rows={2} dir={l === 'ar' ? 'rtl' : 'ltr'} value={s[k]?.[l] || ''} onChange={(e) => sub(k, l, e.target.value)} /></label>)}</div>;
  return (<form onSubmit={save}>
    <Top title="Réglages" sub="Boutique, livraison, contact"><button className="btn p">Enregistrer</button><span className="muted">{msg}</span></Top>
    <div className="page">
      {blockers.length ? <div className="warn"><b>La boutique n’accepte pas encore de commandes :</b><ul style={{ margin: '6px 0 0' }}>{blockers.map((b) => <li key={b}>{WHY[b]}</li>)}</ul></div> : <div className="ok">✓ La boutique accepte les commandes.</div>}
      <div className="card" style={{ background: s.testPrices ? '#fff4e5' : undefined }}><h3>Prix de test</h3>
        <p className="muted" style={{ marginTop: 0 }}>{s.testPrices ? 'Les prix actuels sont des prix de TEST tirés au hasard (un bandeau l’indique sur le site). Remplacez-les par vos vrais prix et décochez la case avant de vendre.' : 'Pour tester les commandes sans vrais prix, tirez des prix au hasard.'}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn" onClick={() => { const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); setS({ ...s, testPrices: true, ordersOpen: true, cod: true, prices: { underarm: r(29, 49), intimate: r(35, 59) }, deliveryFee: r(6, 9), duoDiscount: r(5, 9) }); setMsg('Nouveaux prix tirés — cliquez « Enregistrer »'); }}>🎲 Prix de test aléatoires</button>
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
        {[['phone', 'Téléphone'], ['whatsapp', 'WhatsApp (affiche le bouton de contact sur le site)'], ['email', 'E-mail'], ['instagram', 'Instagram (https://…)'], ['facebook', 'Facebook (https://…)'], ['tiktok', 'TikTok (https://…)']].map(([k, l]) => <label key={k}>{l}<input value={s[k]} onChange={(e) => set(k, e.target.value)} /></label>)}
      </div>{loc('hours', 'Horaires')}</div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16 }}><button className="btn p">Enregistrer</button><span className="muted">{msg}</span></div>
    </div>
  </form>);
}

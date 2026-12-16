'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from './CartProvider';
import { useTotals, Summary } from './CartView';
import { Icon } from './Icon';
import Trust from './Trust';
import Image from 'next/image';
import { fmtDT } from '@/lib/pricing';

const normPhone = (v) => {
  let x = String(v || '').replace(/\D/g, '');
  if (x.length === 11 && x.startsWith('216')) x = x.slice(3);
  if (x.length === 13 && x.startsWith('00216')) x = x.slice(5);
  return /^[2-9]\d{7}$/.test(x) ? x : null;
};

export default function CheckoutForm({ lang, d, products, cfg, governorates, deliveryText }) {
  const router = useRouter();
  const { items, ready, clear } = useCart();
  const t = useTotals(products, cfg);
  const [f, setF] = useState({ name: '', phone: '', governorate: '', city: '', address: '', note: '', website: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState('');
  if (!ready) return <p className="muted">…</p>;
  if (!t.lines.length) return <div className="box center"><p>{d.cart.empty}</p><Link className="btn" href={`/${lang}/shop`}>{d.common.explore}</Link></div>;

  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const check = () => {
    const e = {};
    if (f.name.trim().length < 3) e.name = 'name';
    if (!normPhone(f.phone)) e.phone = 'phone';
    if (!f.governorate) e.governorate = 'governorate';
    if (f.city.trim().length < 2) e.city = 'city';
    if (f.address.trim().length < 5) e.address = 'address';
    return e;
  };
  async function submit(ev) {
    ev.preventDefault();
    setFail('');
    const e = check();
    setErrors(e);
    if (Object.keys(e).length) { document.getElementById(`f-${Object.keys(e)[0]}`)?.focus(); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, items, lang }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok && j.ref) { clear(); router.push(`/${lang}/thank-you?ref=${encodeURIComponent(j.ref)}`); return; }
      if (j.fields) setErrors(j.fields);
      setFail(d.checkout.fail);
    } catch { setFail(d.checkout.fail); }
    setBusy(false);
  }
  const field = (k, label, props = {}) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}</label>
      {props.as === 'select' ? (
        <select id={`f-${k}`} value={f[k]} onChange={on(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} required>
          <option value="">{d.checkout.choose}</option>
          {governorates.map((g) => <option key={g.id} value={g.id}>{g[lang]}</option>)}
        </select>
      ) : props.as === 'textarea' ? (
        <textarea id={`f-${k}`} value={f[k]} onChange={on(k)} maxLength={300} />
      ) : props.prefix ? (
        <div className="tel" dir="ltr"><span>{props.prefix}</span><input id={`f-${k}`} value={f[k]} onChange={on(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} prefix={undefined} /></div>
      ) : (
        <input id={`f-${k}`} value={f[k]} onChange={on(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      )}
      {errors[k] && <span className="err" id={`e-${k}`}>{d.errors[errors[k]] || d.errors[k]}</span>}
    </div>
  );
  return (
    <form className="cart-grid" onSubmit={submit} noValidate>
      <div className="form">
        <div className="mrecap">{t.lines.map((l) => <Image key={l.id} src={l.p.img} alt="" width={80} height={96} />)}<span>{t.lines.reduce((a, l) => a + l.qty, 0)} {d.ux.items}</span><b>{t.priced && t.total !== null ? fmtDT(t.total, lang) : ''}</b></div>
        <h2 style={{ fontSize: '1.6rem' }}>{d.checkout.you}</h2>
        {field('name', d.checkout.name, { autoComplete: 'name', maxLength: 80, required: true })}
        {field('phone', d.checkout.phone, { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '2X XXX XXX', dir: 'ltr', maxLength: 20, required: true, prefix: '+216' })}
        <div className="row2">
          {field('governorate', d.checkout.governorate, { as: 'select' })}
          {field('city', d.checkout.city, { autoComplete: 'address-level2', maxLength: 80, required: true })}
        </div>
        {field('address', d.checkout.address, { autoComplete: 'street-address', maxLength: 300, required: true })}
        {field('note', d.checkout.note, { as: 'textarea' })}
        <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={on('website')} /></label></div>
        <h2 style={{ fontSize: '1.6rem', marginTop: 10 }}>{d.checkout.payment}</h2>
        <div className="radio"><Icon name="cash" /><span>{d.checkout.cod}</span><span className="chip" style={{ marginInlineStart: 'auto', background: 'var(--blush-soft)', color: 'var(--berry)' }}>✓</span></div>
        {deliveryText && <p className="note"><Icon name="truck" />{deliveryText}</p>}
        <p className="note"><Icon name="info" />{d.checkout.privacy}</p>
      </div>
      <aside className="box co-sum">
        <div className="row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><h2 style={{ fontSize: '1.6rem' }}>{d.checkout.summary}</h2><Link href={`/${lang}/cart`} className="link small">{d.ux.viewCart}</Link></div>
        <ul className="osum">
          {t.lines.map((l) => <li key={l.id}><Image src={l.p.img} alt="" width={112} height={132} style={{ background: l.p.accent === 'lavender' ? 'var(--lav-soft)' : undefined }} /><div><b>{l.p.name}</b><small>{d.common.qty} : {l.qty}</small></div><span className="price" style={{ fontSize: '1rem' }}>{cfg.prices[l.id] ? fmtDT(cfg.prices[l.id] * l.qty, lang) : ''}</span></li>)}
        </ul>
        <Summary lang={lang} d={d} t={t} />
        {fail && <p className="msg err" role="alert" style={{ marginTop: 14 }}>{fail}</p>}
        <button className="btn" style={{ width: '100%', marginTop: 18 }} disabled={busy || !t.priced || t.total === null}>{busy ? d.checkout.sending : d.checkout.confirm}</button>
        <p className="note" style={{ justifyContent: 'center', marginTop: 12 }}><Icon name="cash" />{d.ux.secure}</p>
        <div style={{ marginTop: 12 }}><Trust d={d} compact /></div>
      </aside>
    </form>
  );
}

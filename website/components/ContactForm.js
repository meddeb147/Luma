'use client';
import { useState } from 'react';

export default function ContactForm({ d }) {
  const [f, setF] = useState({ name: '', contact: '', message: '', website: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('');
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setState('busy');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { setState('ok'); setF({ name: '', contact: '', message: '', website: '' }); setErrors({}); return; }
      if (j.fields) { setErrors(j.fields); setState(''); return; }
      setState(j.error === 'not-connected' ? 'nc' : 'fail');
    } catch { setState('fail'); }
  }
  const err = (k) => errors[k] && <span className="err" id={`ce-${k}`}>{d.errors[errors[k]]}</span>;
  return (
    <form className="form box" onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="c-name">{d.contact.name}</label><input id="c-name" value={f.name} onChange={on('name')} autoComplete="name" aria-invalid={!!errors.name} maxLength={80} />{err('name')}</div>
      <div className="field"><label htmlFor="c-contact">{d.contact.contact}</label><input id="c-contact" value={f.contact} onChange={on('contact')} dir="ltr" aria-invalid={!!errors.contact} maxLength={120} />{err('contact')}</div>
      <div className="field"><label htmlFor="c-msg">{d.contact.message}</label><textarea id="c-msg" value={f.message} onChange={on('message')} aria-invalid={!!errors.message} maxLength={2000} />{err('message')}</div>
      <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={on('website')} /></label></div>
      <div aria-live="polite">
        {state === 'ok' && <p className="msg ok">{d.contact.ok}</p>}
        {state === 'nc' && <p className="msg err">{d.contact.notConnected}</p>}
        {state === 'fail' && <p className="msg err">{d.contact.fail}</p>}
      </div>
      <button className="btn" disabled={state === 'busy'}>{state === 'busy' ? d.contact.sending : d.contact.send}</button>
    </form>
  );
}

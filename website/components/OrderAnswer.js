'use client';
import { useState } from 'react';

export default function OrderAnswer({ token, status: initial, hint, text }) {
  const [status, setStatus] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  async function answer(action) {
    if (action === 'cancel' && !window.confirm(text.cancelSure)) return;
    setBusy(true); setErr(false);
    try {
      const r = await fetch('/api/order/respond', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, action }) });
      const j = await r.json();
      if (j.status) setStatus(j.status); else setErr(true);
    } catch { setErr(true); }
    setBusy(false);
  }
  if (status === 'confirmed') return <div className="alert ok" role="status">{text.confirmed}</div>;
  if (status === 'cancelled') return <div className="alert" role="status">{text.cancelled}</div>;
  if (status !== 'new') return <p className="lead" style={{ marginInline: 'auto' }}>{text.other}</p>;
  return (<>
    <p>{text.intro}</p>
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
      <button className="btn" disabled={busy} onClick={() => answer('confirm')} style={hint === 'cancel' ? { opacity: 0.85 } : undefined}>✓ {text.confirm}</button>
      <button className="btn ghost" disabled={busy} onClick={() => answer('cancel')}>✕ {text.cancel}</button>
    </div>
    {err && <p role="alert" style={{ color: '#b42318', marginTop: 12 }}>{text.error}</p>}
  </>);
}

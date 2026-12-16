'use client';
import { useState, useEffect } from 'react';
export default function Login() {
  useEffect(() => { fetch('/api/admin/orders?limit=1').then((r) => { if (r.ok) location.href = '/admin'; }); }, []);
  const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  async function go(e) {
    e.preventDefault(); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (r.ok) location.href = '/admin'; else setErr(r.status === 500 ? 'ADMIN_PASSWORD non configuré (voir .env.example).' : 'Mot de passe incorrect.');
  }
  return <main style={{ maxWidth: 380, marginTop: 80 }}><form className="card" onSubmit={go} style={{ display: 'grid', gap: 12 }}>
    <h2>LUMA · Admin</h2><label>Mot de passe<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></label>
    {err && <p style={{ color: '#a3324d', margin: 0 }}>{err}</p>}<button className="p">Entrer</button></form></main>;
}

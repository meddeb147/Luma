import Link from 'next/link';
import { t } from '@/lib/i18n';
import { getDb } from '@/lib/db';
import { fmtDT } from '@/lib/pricing';
import { hashToken } from '@/lib/whatsapp';
import { Art } from '@/components/Icon';
import OrderAnswer from '@/components/OrderAnswer';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' };

// Opened from the WhatsApp message. Showing the page changes nothing: the customer must tap a button
// (WhatsApp link previews fetch the URL, so a GET must never confirm or cancel).
async function findOrder(token) {
  if (!process.env.MONGODB_URI || !/^[\w-]{20,40}$/.test(token || '')) return null;
  try { return await (await getDb()).collection('orders').findOne({ 'wa.tokenHash': hashToken(token) }, { projection: { ref: 1, total: 1, name: 1, lines: 1, status: 1 } }); } catch { return null; }
}

export default async function OrderPage({ params, searchParams }) {
  const { lang, token } = await params;
  const { a } = await searchParams;
  const d = t(lang); const c = d.orderConfirm;
  const o = await findOrder(token);
  return (
    <section className="section"><div className="wrap center" style={{ maxWidth: 620 }}>
      <div style={{ width: 80, margin: '0 auto 14px', color: 'var(--plum)' }}><Art name="emblem" /></div>
      {!o ? <p className="lead" style={{ marginInline: 'auto' }}>{c.invalid}</p> : (<>
        <h1 style={{ fontSize: '2.2rem' }}>{c.title} <span dir="ltr" style={{ whiteSpace: 'nowrap' }}>{o.ref}</span></h1>
        <div className="box" style={{ margin: '18px 0', textAlign: 'start' }}>
          <p style={{ margin: '0 0 6px' }}><strong>{c.items}</strong></p>
          <ul style={{ margin: 0, paddingInlineStart: 20 }}>{o.lines.map((l, i) => <li key={i}>{l.qty} × {l.name}</li>)}</ul>
          <p style={{ margin: '10px 0 0' }}>{c.total} : <strong>{fmtDT(o.total, lang)}</strong></p>
        </div>
        <OrderAnswer token={token} lang={lang} status={o.status} hint={a === 'cancel' ? 'cancel' : a === 'confirm' ? 'confirm' : null} text={c} />
      </>)}
      <p style={{ marginTop: 24 }}><Link className="btn ghost" href={`/${lang}`}>{d.common.back}</Link></p>
    </div></section>
  );
}

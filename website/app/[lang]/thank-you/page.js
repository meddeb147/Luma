import Link from 'next/link';
import { t } from '@/lib/i18n';
import { getDb } from '@/lib/db';
import { fmtDT } from '@/lib/pricing';
import { Art } from '@/components/Icon';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };

// Shown only for an order that really exists in the database.
async function findOrder(ref) {
  if (!process.env.MONGODB_URI || !/^LU-\d{6}-[0-9A-F]{6}$/.test(ref || '')) return null;
  try { return await (await getDb()).collection('orders').findOne({ ref }, { projection: { ref: 1, total: 1, name: 1 } }); } catch { return null; }
}

export default async function Thanks({ params, searchParams }) {
  const { lang } = await params;
  const { ref } = await searchParams;
  const d = t(lang);
  const o = await findOrder(ref);
  return (
    <section className="section"><div className="wrap center" style={{ maxWidth: 640 }}>
      <div style={{ width: 90, margin: '0 auto 16px', color: 'var(--plum)' }}><Art name="emblem" /></div>
      {o ? (<>
        <h1 style={{ fontSize: '2.4rem' }}>{d.thanks.title}</h1>
        <p className="lead" style={{ marginInline: 'auto' }}>{d.thanks.text}</p>
        <div className="box" style={{ marginTop: 20 }}>
          <p style={{ margin: 0 }}>{d.thanks.ref} : <strong dir="ltr">{o.ref}</strong></p>
          <p style={{ margin: '8px 0 0' }}>{d.thanks.total} : <strong>{fmtDT(o.total, lang)}</strong></p>
        </div>
      </>) : <p className="lead" style={{ marginInline: 'auto' }}>{d.thanks.notFound}</p>}
      <p style={{ marginTop: 24 }}><Link className="btn ghost" href={`/${lang}`}>{d.common.back}</Link></p>
    </div></section>
  );
}

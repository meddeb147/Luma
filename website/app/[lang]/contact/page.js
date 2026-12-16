import { t } from '@/lib/i18n';
import { getSettings } from '@/lib/settings';
import ContactForm from '@/components/ContactForm';
import { Icon } from '@/components/Icon';

export const revalidate = 60;
export async function generateMetadata({ params }) { const { lang } = await params; const d = t(lang); return { title: d.contact.title, alternates: { canonical: `/${lang}/contact` } }; }

export default async function Contact({ params }) {
  const { lang } = await params;
  const d = t(lang);
  const s = await getSettings();
  const wa = s.whatsapp.replace(/\D/g, '');
  const ch = [
    s.phone && ['phone', `tel:${s.phone}`, s.phone],
    wa && ['chat', `https://wa.me/${wa.length === 8 ? '216' + wa : wa}`, 'WhatsApp'],
    s.email && ['mail', `mailto:${s.email}`, s.email],
    s.instagram && ['instagram', s.instagram, 'Instagram'], s.facebook && ['facebook', s.facebook, 'Facebook'], s.tiktok && ['tiktok', s.tiktok, 'TikTok'],
  ].filter(Boolean);
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{d.contact.title}</h1><p className="lead">{d.contact.lead}</p></div></div>
      <section className="section"><div className="wrap cart-grid">
        <ContactForm d={d} />
        <aside className="box">
          <h2 style={{ fontSize: '1.5rem' }}>{d.contact.channels}</h2>
          {ch.length ? <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
            {ch.map(([ic, href, label]) => <li key={href}><a className="link" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }} dir="ltr"><Icon name={ic} />{label}</a></li>)}
          </ul> : <p className="muted">{d.contact.noChannels}</p>}
          {s.hours?.[lang] && <p><strong>{d.contact.hours} :</strong> {s.hours[lang]}</p>}
        </aside>
      </div></section>
    </>
  );
}

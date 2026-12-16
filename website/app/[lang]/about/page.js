import Image from 'next/image';
import { t } from '@/lib/i18n';

export async function generateMetadata({ params }) { const { lang } = await params; const d = t(lang); return { title: d.about.title, description: d.about.lead, alternates: { canonical: `/${lang}/about` } }; }

export default async function About({ params }) {
  const { lang } = await params;
  const a = t(lang).about;
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{a.title}</h1><p className="lead">{a.lead}</p></div></div>
      <section className="section"><div className="wrap split">
        <div className="img"><Image src="/img/duo-closed.webp" alt={lang === 'ar' ? 'أنبوبا LUMA مغلقان جنبًا إلى جنب' : 'Les deux tubes LUMA fermés, côte à côte'} width={1000} height={1250} sizes="(min-width:860px) 50vw, 100vw" /></div>
        <div className="prose">{a.body.map((x) => <p key={x}>{x}</p>)}</div>
      </div></section>
      <section className="section band"><div className="wrap split rev">
        <div className="img"><Image src="/img/paperboard.webp" alt={lang === 'ar' ? 'صورة مفاهيمية: حافة أنبوب كرتوني' : 'Visuel de concept : bord d’un tube en carton'} width={800} height={1000} sizes="(min-width:860px) 50vw, 100vw" /></div>
        <div className="prose"><h2>{a.devTitle}</h2><p>{a.dev}</p><h2>{a.packTitle}</h2><p>{a.pack}</p></div>
      </div></section>
    </>
  );
}

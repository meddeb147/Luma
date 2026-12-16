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
        <div className="img arch" data-reveal><Image src="/images/lifestyle-portrait.webp" alt={lang === 'ar' ? 'امرأة مسترخية ومبتسمة' : 'Femme détendue et souriante'} width={900} height={1598} sizes="(min-width:860px) 45vw, 100vw" style={{ objectPosition: '50% 20%' }} /></div>
        <div className="prose" data-reveal data-d="1"><p className="eyebrow">LUMA</p>{a.body.map((x) => <p key={x}>{x}</p>)}</div>
      </div></section>
      <section className="section band"><div className="wrap split rev">
        <div className="img" data-reveal><Image src="/images/hero-mobile.webp" alt={lang === 'ar' ? 'أنبوبا LUMA الكرتونيان، الوردي والبنفسجي' : 'Les deux tubes LUMA en carton, rose et lavande'} width={1200} height={985} sizes="(min-width:860px) 45vw, 100vw" /></div>
        <div className="prose"><h2>{a.devTitle}</h2><p>{a.dev}</p><h2>{a.packTitle}</h2><p>{a.pack}</p></div>
      </div></section>
    </>
  );
}

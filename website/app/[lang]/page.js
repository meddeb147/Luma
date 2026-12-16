import Link from 'next/link';
import Image from 'next/image';
import { t } from '@/lib/i18n';
import { PRODUCTS } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';
import ProductCard from '@/components/ProductCard';
import Compare from '@/components/Compare';
import { Icon, Art } from '@/components/Icon';

export const revalidate = 60;

export default async function Home({ params }) {
  const { lang } = await params;
  const d = t(lang), h = d.home;
  const s = await getSettings();
  const L = (p) => `/${lang}${p}`;
  return (
    <>
      <section className="hero">
        <Art name="branchBlush" className="deco" style={{ width: 180, insetInlineEnd: -30, top: -40, transform: 'rotate(160deg)' }} />
        <div className="wrap">
          <div className="fade">
            <p className="eyebrow">{h.eyebrow}</p>
            <h1>{h.h1}</h1>
            <p className="lead">{h.lead}</p>
            <div className="ctas">
              <Link href={L('/shop')} className="btn">{d.common.discover}</Link>
              <a href="#collection" className="btn ghost">{d.common.explore}</a>
            </div>
            <p className="small muted" style={{ marginTop: 18, fontStyle: 'italic' }}>{d.tagline}</p>
          </div>
          <div className="hero-art">
            <Image src="/img/hero-duo.webp" alt={lang === 'ar' ? 'أنبوبا LUMA الكرتونيان: الوردي للإبطين والبنفسجي للعناية الحميمة الخارجية، مع غطاءيهما' : 'Les deux tubes LUMA en carton : rose pour les aisselles, lavande pour l’intime externe, capuchons posés à côté'} width={2000} height={1250} priority sizes="(min-width:960px) 55vw, 100vw" />
          </div>
        </div>
      </section>

      <section className="section" id="collection">
        <div className="wrap">
          <div className="center" style={{ marginBottom: 34 }}><h2>{h.duoTitle}</h2><p className="lead">{h.duoLead}</p></div>
          <div className="duo">{PRODUCTS.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} d={d} price={s.prices[p.id]} priority={i === 0} />)}</div>
          <p className="note" style={{ marginTop: 16, justifyContent: 'center' }}><Icon name="info" />{d.conceptNote}</p>
        </div>
      </section>

      <section className="section band">
        <div className="wrap">
          <h2 className="center">{h.valuesTitle}</h2>
          <div className="values" style={{ marginTop: 28 }}>
            {h.values.map(([ic, title, text]) => (
              <div className="value" key={title}><div className="ic"><Icon name={ic} /></div><h3>{title}</h3><p style={{ margin: 0 }}>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="center" style={{ marginBottom: 28 }}><h2>{h.diffTitle}</h2><p className="lead">{h.diffLead}</p></div>
          <Compare lang={lang} d={d} />
          <div className="alert lav" style={{ marginTop: 18 }}><Icon name="alert" /><span>{d.product.extBanner}</span></div>
        </div>
      </section>

      <section className="section band blush">
        <div className="wrap split">
          <div className="img"><Image src="/img/underarm-topdown.webp" alt={lang === 'ar' ? 'منظر علوي لأنبوب كرتوني مفتوح يظهر فيه الكريم الكثيف' : 'Tube en carton ouvert vu de dessus, crème épaisse à l’intérieur'} width={1000} height={1250} sizes="(min-width:860px) 50vw, 100vw" /></div>
          <div>
            <p className="eyebrow">{lang === 'ar' ? 'التغليف' : 'Emballage'}</p>
            <h2>{h.packTitle}</h2>
            <p>{h.packText}</p>
            <ul className="ticks">{h.packPoints.map((x) => <li key={x}><Icon name="check" />{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split rev">
          <div className="img"><Image src="/img/texture-swirl.webp" alt={lang === 'ar' ? 'صورة مفاهيمية لملمس كريم كثيف' : 'Visuel de concept : texture d’une crème épaisse'} width={1000} height={1250} sizes="(min-width:860px) 50vw, 100vw" /></div>
          <div>
            <p className="eyebrow">INCI</p>
            <h2>{h.ingTitle}</h2>
            <p>{h.ingText}</p>
            <Link href={L('/faq')} className="link">{d.common.readFaq} →</Link>
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="wrap">
          <h2 className="center">{h.faqTitle}</h2>
          <div className="faq" style={{ margin: '28px auto 0' }}>
            {d.faq.items.slice(0, 4).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
          <p className="center" style={{ marginTop: 22 }}><Link href={L('/faq')} className="btn ghost">{d.common.readFaq}</Link></p>
        </div>
      </section>

      <section className="section band plum">
        <div className="wrap center">
          <h2>{h.contactTitle}</h2>
          <p style={{ opacity: .9 }}>{h.contactText}</p>
          <Link href={L('/contact')} className="btn light">{d.common.contactUs}</Link>
        </div>
      </section>
    </>
  );
}

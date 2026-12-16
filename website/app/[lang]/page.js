import Link from 'next/link';
import Image from 'next/image';
import { t } from '@/lib/i18n';
import { PRODUCTS } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';
import ProductCard from '@/components/ProductCard';
import Compare from '@/components/Compare';
import DuoOffer from '@/components/DuoOffer';
import { clientProducts, clientCfg } from '@/lib/client-data';
import { Icon } from '@/components/Icon';

export const revalidate = 60;

const A = (lang, fr, ar) => (lang === 'ar' ? ar : fr);
const FEED = [1, 2, 3, 4, 5, 6];

export default async function Home({ params }) {
  const { lang } = await params;
  const d = t(lang), h = d.home;
  const s = await getSettings();
  const L = (p) => `/${lang}${p}`;
  const insta = s.instagram || null;
  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="wrap">
          <div>
            <p className="eyebrow fade">{h.eyebrow}</p>
            <h1 className="fade d1">{h.h1}<span className="script">{d.tagline}</span></h1>
            <p className="lead fade d2">{h.lead}</p>
            <div className="ctas fade d3">
              <Link href={L('/shop')} className="btn">{d.common.discover}<Icon name="arrow" className="flip" /></Link>
              <a href="#collection" className="btn ghost">{d.common.explore}</a>
            </div>
            <div className="hero-meta fade d3">
              {h.stats.map(([v, l]) => <div key={l}><b>{v}</b>{l}</div>)}
            </div>
          </div>
          <div style={{ position: 'relative' }} className="fade d1">
            <div className="hero-art">
              <Image className="only-desk" src="/products/duo-square.webp" alt={A(lang, 'Le pot rose LUMA Underarm Cream et le tube lavande LUMA Intimate Freshness Cream sur une pierre, entre fleurs de cerisier et lavande', 'علبة LUMA Underarm Cream الوردية وأنبوب LUMA Intimate Freshness Cream البنفسجي على حجر بين زهور الكرز والخزامى')} fill priority sizes="(min-width:960px) 52vw, 1px" />
              <Image className="only-mob" src="/products/duo-portrait.webp" alt={A(lang, 'Le pot rose et le tube lavande LUMA', 'علبة LUMA الوردية والأنبوب البنفسجي')} fill priority sizes="(max-width:959px) 100vw, 1px" />
            </div>
            <div className="float f1"><Image src="/images/botanical-pink-flowers.webp" alt="" fill sizes="200px" /></div>
            <div className="float f2"><Image src="/images/botanical-lavender-sprigs.webp" alt="" fill sizes="160px" /></div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true"><div className="track">{[...h.marquee, ...h.marquee, ...h.marquee].map((x, i) => <span key={i}>{x}</span>)}</div></div>

      {/* COLLECTION */}
      <section className="section" id="collection">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <div><p className="eyebrow">{A(lang, 'La collection', 'المجموعة')}</p><h2>{h.duoTitle}</h2></div>
            <p className="lead">{h.duoLead}</p>
          </div>
          <div className="duo">{PRODUCTS.map((p, i) => <div key={p.id} data-reveal data-d={i + 1}><ProductCard p={p} lang={lang} d={d} price={s.prices[p.id]} priority={i === 0} /></div>)}</div>
          <p className="note" style={{ marginTop: 18, justifyContent: 'center' }}><Icon name="info" />{d.conceptNote}</p>
        </div>
      </section>

      {/* DUO OFFER */}
      <section className="section tight" style={{ paddingTop: 0 }}><div className="wrap" data-reveal><DuoOffer lang={lang} d={d} products={clientProducts(lang)} cfg={clientCfg(s)} /></div></section>

      {/* HOW TO ORDER */}
      <section className="section band blush">
        <div className="wrap">
          <div className="center" data-reveal><p className="eyebrow">{A(lang, 'Simple et sans risque', 'بسيط ودون مخاطرة')}</p><h2>{d.sell.stepsTitle}</h2><p className="lead">{d.sell.stepsLead}</p></div>
          <ol className="osteps" data-reveal>{[...d.sell.steps, ...(s.cod ? [d.sell.codStep] : [])].map(([ti, tx], i) => <li key={ti}><b>{i + 1}</b><h3>{ti}</h3><p>{tx}</p></li>)}</ol>
          <p className="center" style={{ marginTop: 26 }}><Link href={L('/shop')} className="btn">{d.common.discover}<Icon name="arrow" className="flip" /></Link></p>
        </div>
      </section>

      {/* EDITORIAL LIFESTYLE */}
      <section className="section">
        <div className="wrap split">
          <div className="img arch" data-reveal><Image src="/products/jar-hand.webp" alt={A(lang, 'Une main tient le pot LUMA rose ouvert', 'يد تحمل علبة LUMA الوردية مفتوحة')} width={895} height={1120} sizes="(min-width:860px) 45vw, 100vw" /></div>
          <div data-reveal data-d="1">
            <p className="eyebrow">LUMA Underarm Cream</p>
            <h2>{h.lifeTitle}</h2>
            <p className="lead">{h.lifeText}</p>
            <ul className="ticks">{h.values.map(([, title, text]) => <li key={title}><Icon name="check" /><span><strong>{title}.</strong> {text}</span></li>)}</ul>
            <p style={{ marginTop: 26 }}><Link href={L('/products/underarm-cream')} className="btn">{d.common.view}<Icon name="arrow" className="flip" /></Link></p>
          </div>
        </div>
      </section>

      {/* DIFFERENCE */}
      <section className="section">
        <div className="wrap">
          <div className="center" style={{ marginBottom: 34 }} data-reveal><p className="eyebrow">{A(lang, 'Bien choisir', 'اختاري جيّدًا')}</p><h2>{h.diffTitle}</h2><p className="lead">{h.diffLead}</p></div>
          <div data-reveal><Compare lang={lang} d={d} /></div>
          <div className="alert lav" style={{ marginTop: 18 }} data-reveal><Icon name="alert" /><span>{d.product.extBanner}</span></div>
        </div>
      </section>

      {/* PACKAGING */}
      <section className="section band">
        <div className="wrap split rev">
          <div className="imgs" data-reveal>
            <div className="mosaic">
              <figure className="big"><Image src="/products/jar-open-top.webp" alt={A(lang, 'Le pot rose ouvert, crème blanche', 'العلبة الوردية مفتوحة، كريم أبيض')} fill sizes="(min-width:860px) 30vw, 100vw" /><figcaption>{h.packCaps[0]}</figcaption></figure>
              <figure className="sq"><Image src="/products/tube-packshot.webp" alt={A(lang, 'Le tube souple lavande', 'الأنبوب الليّن بلون الخزامى')} fill sizes="(min-width:860px) 22vw, 50vw" /><figcaption>{h.packCaps[1]}</figcaption></figure>
              <figure className="sq"><Image src="/products/tube-pouch.webp" alt={A(lang, 'Le tube dans une trousse', 'الأنبوب في حقيبة زينة')} fill sizes="(min-width:860px) 22vw, 50vw" /><figcaption>{h.packCaps[2]}</figcaption></figure>
            </div>
          </div>
          <div data-reveal data-d="1">
            <p className="eyebrow">{A(lang, 'Emballage', 'التغليف')}</p>
            <h2>{h.packTitle}</h2>
            <p>{h.packText}</p>
            <ul className="ticks">{h.packPoints.map((x) => <li key={x}><Icon name="check" />{x}</li>)}</ul>
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="section quote">
        <div className="wrap">
          <div className="pic" data-reveal><Image src="/images/botanical-pink-drop.webp" alt="" width={700} height={1128} sizes="25vw" /></div>
          <blockquote data-reveal data-d="1">{lang === 'ar' ? 'راحتكِ، بلمسةٍ طبيعيّة.' : <>Your comfort,<br />naturally.</>}<small>LUMA · {lang === 'ar' ? 'تونس' : 'Tunisie'}</small></blockquote>
          <div className="pic" data-reveal data-d="2"><Image src="/images/botanical-lavender.webp" alt="" width={700} height={1005} sizes="25vw" /></div>
        </div>
      </section>

      {/* INGREDIENTS / TRANSPARENCY */}
      <section className="section">
        <div className="wrap split">
          <div className="img arch" data-reveal><Image src="/products/tube-stone.webp" alt={A(lang, 'Le tube LUMA lavande sur une pierre', 'أنبوب LUMA البنفسجي على حجر')} width={864} height={864} sizes="(min-width:860px) 45vw, 100vw" /></div>
          <div data-reveal data-d="1">
            <p className="eyebrow">INCI</p>
            <h2>{h.ingTitle}</h2>
            <p className="lead">{h.ingText}</p>
            <div className="stats">{h.stats.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
            <p style={{ marginTop: 26 }}><Link href={L('/faq')} className="link">{d.common.readFaq} →</Link></p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section band lav">
        <div className="wrap">
          <div className="center" data-reveal><p className="eyebrow">FAQ</p><h2>{h.faqTitle}</h2></div>
          <div className="faq" style={{ margin: '30px auto 0' }} data-reveal>
            {d.faq.items.slice(0, 4).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
          <p className="center" style={{ marginTop: 26 }}><Link href={L('/faq')} className="btn ghost">{d.common.readFaq}</Link></p>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal><div><p className="eyebrow">Instagram</p><h2>{h.instaTitle}</h2></div><p className="lead">{h.instaLead}</p></div>
          <div className="igrid" data-reveal>
            {FEED.map((f) => {
              const img = <Image src={`/social/feed/luma-0${f}.webp`} alt="" width={540} height={675} sizes="(min-width:860px) 16vw, 33vw" />;
              return insta ? <a key={f} href={insta} target="_blank" rel="noopener noreferrer" aria-label="Instagram LUMA">{img}</a> : <div key={f}>{img}</div>;
            })}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta" data-reveal>
            <div className="txt">
              <p className="eyebrow" style={{ color: '#f3c9d3' }}>Contact</p>
              <h2>{h.contactTitle}</h2>
              <p style={{ opacity: .9, maxWidth: '40ch' }}>{h.contactText}</p>
              <Link href={L('/contact')} className="btn light">{d.common.contactUs}<Icon name="arrow" className="flip" /></Link>
            </div>
            <div className="pic" style={{ position: 'relative' }}><Image src="/products/duo-wide.webp" alt="" fill sizes="(min-width:860px) 45vw, 100vw" style={{ objectPosition: '72% 50%' }} /></div>
          </div>
        </div>
      </section>
    </>
  );
}

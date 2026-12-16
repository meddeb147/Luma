import Link from 'next/link';
import { notFound } from 'next/navigation';
import { t } from '@/lib/i18n';
import { PRODUCTS, productBySlug } from '@/lib/catalog';
import { getSettings, canCheckout } from '@/lib/settings';
import { fmtDT } from '@/lib/pricing';
import Trust from '@/components/Trust';
import DuoOffer from '@/components/DuoOffer';
import { clientProducts, clientCfg } from '@/lib/client-data';
import StickyBuy from '@/components/StickyBuy';
import Gallery from '@/components/Gallery';
import AddToCart from '@/components/AddToCart';
import ProductCard from '@/components/ProductCard';
import { Icon, Tbd } from '@/components/Icon';

export const revalidate = 60;
export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return { title: p.name[lang], description: p.card[lang], alternates: { canonical: `/${lang}/products/${slug}` }, openGraph: { images: [{ url: p.images[0].src }] } };
}

export default async function ProductPage({ params }) {
  const { lang, slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();
  const d = t(lang), P = d.product;
  const s = await getSettings();
  const price = s.prices[p.id];
  const other = PRODUCTS.find((x) => x.id !== p.id);
  const isInt = p.id === 'intimate';
  const fact = (v) => (v ? (typeof v === 'object' ? v[lang] : v) : <Tbd d={d} />);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name[lang], description: p.description[lang], brand: { '@type': 'Brand', name: 'LUMA' },
    image: p.images.map((i) => i.src),
    ...(price ? { offers: { '@type': 'Offer', priceCurrency: 'TND', price, availability: s.available[p.id] === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className={`wrap pp acc-${p.accent}`}>
        <div><Gallery images={p.images} lang={lang} /><p className="note" style={{ marginTop: 10 }}><Icon name="info" />{d.conceptNote}</p></div>
        <div className={`acc-${p.accent}`} style={{ display: 'grid', gap: 18 }}>
          <nav className="small muted" aria-label="breadcrumb"><Link href={`/${lang}/shop`}>{d.nav.shop}</Link> / {p.name[lang]}</nav>
          <span className="chip"><Icon name={isInt ? 'alert' : 'check'} />{p.useArea[lang]}</span>
          <div><h1 style={{ fontSize: 'clamp(2rem,4.5vw,3rem)', marginBottom: 6 }}>{p.name[lang]}</h1><p className="muted" style={{ margin: 0 }}>{p.kind[lang]}</p></div>
          <div className={`alert ${isInt ? 'lav' : 'blush'}`} role="note"><Icon name={isInt ? 'alert' : 'info'} /><span>{isInt ? P.extBanner : P.underBanner}</span></div>
          <p style={{ margin: 0 }}>{p.description[lang]}</p>
          <div>{price ? <span className="price" style={{ fontSize: '1.6rem' }}>{fmtDT(price, lang)}</span> : null}
            <div style={{ marginTop: 6 }}><span className="small muted">{P.net} : </span>{fact(p.facts.net)}</div></div>
          {s.available[p.id] === false ? <p className="price soon">{d.common.unavailable}</p> : <AddToCart id={p.id} lang={lang} d={d} enabled={!!price} max={s.maxQty} />}
          {price && !canCheckout(s) ? <p className="note"><Icon name="info" />{d.checkout.closed}</p> : null}
          <Trust d={d} cod={!!s.cod} />

          <div className="why">
            <h3>{d.sell.whyTitle}</h3>
            <ul>{d.sell.why[p.id].map(([ic, ti, tx]) => <li key={ti}><span><Icon name={ic} size={20} /></span><div><b>{ti}</b><small>{tx}</small></div></li>)}</ul>
          </div>
          <div className="gest">
            <h3>{d.sell.gestTitle}</h3>
            <ol>{d.sell.gest[p.id].map((g, i) => <li key={g}><b>{i + 1}</b><span>{g}</span></li>)}</ol>
          </div>

          <div className="facts">
            <details open><summary>{P.useArea}</summary><div className="in">
              <p><strong>{p.useArea[lang]}</strong></p>
              {isInt && <p>{P.approved} : {fact(p.approvedAreas)}</p>}
            </div></details>
            <details><summary>{P.directions}</summary><div className="in">
              <p>{d.howto.generic[p.id]}</p><p>{fact(p.facts.directions)}</p>
            </div></details>
            <details><summary>{P.ingredients}</summary><div className="in"><p>{fact(p.facts.inci)}</p></div></details>
            <details open={isInt}><summary>{P.warnings}</summary><div className="in">
              <ul>{p.baseWarnings[lang].map((w) => <li key={w}>{w}</li>)}</ul>
              <p style={{ marginTop: 10 }}>{fact(p.facts.warnings)}</p>
              {isInt && <p className="alert info" style={{ marginTop: 10 }}><Icon name="info" /><span>{P.medical}</span></p>}
            </div></details>
            <details><summary>{P.details}</summary><div className="in"><ul>
              <li>{P.net} : {fact(p.facts.net)}</li><li>{P.pao} : {fact(p.facts.pao)}</li>
              <li>{P.manufacturer} : {fact(p.facts.manufacturer)}</li><li>{P.origin} : {fact(p.facts.origin)}</li>
              <li>{P.packaging} : {P.packagingText[p.id]}</li>
            </ul></div></details>
            <details><summary>{P.delivery}</summary><div className="in">
              <p>{s.deliveryText?.[lang] || <Tbd d={d} />}</p>
              <p>{d.checkout.payment} : {s.cod ? d.checkout.cod : <Tbd d={d} />}</p>
              <Link className="link" href={`/${lang}/policies/shipping`}>{d.policies.shipping}</Link> · <Link className="link" href={`/${lang}/policies/returns`}>{d.policies.returns}</Link>
            </div></details>
            <details><summary>{P.reviews}</summary><div className="in"><p className="muted">{P.noReviews}</p></div></details>
          </div>
        </div>
      </div>
      {price && s.available[p.id] !== false ? <StickyBuy id={p.id} name={p.name[lang]} price={fmtDT(price, lang)} d={d} max={s.maxQty} /> : null}
      <section className="section tight"><div className="wrap"><DuoOffer lang={lang} d={d} products={clientProducts(lang)} cfg={clientCfg(s)} /></div></section>
      <section className="section band"><div className="wrap">
        <h2>{P.other}</h2>
        <div style={{ maxWidth: 520 }}><ProductCard p={other} lang={lang} d={d} price={s.prices[other.id]} /></div>
      </div></section>
    </>
  );
}

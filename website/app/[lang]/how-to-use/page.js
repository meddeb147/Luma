import Link from 'next/link';
import Image from 'next/image';
import { t } from '@/lib/i18n';
import { PRODUCTS } from '@/lib/catalog';
import { Icon, Tbd } from '@/components/Icon';

export async function generateMetadata({ params }) { const { lang } = await params; const d = t(lang); return { title: d.howto.title, description: d.howto.lead, alternates: { canonical: `/${lang}/how-to-use` } }; }

export default async function HowTo({ params }) {
  const { lang } = await params;
  const d = t(lang);
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{d.howto.title}</h1><p className="lead">{d.howto.lead}</p></div></div>
      {PRODUCTS.map((p, i) => (
        <section key={p.id} className={`section ${i ? 'band lav' : 'band blush'}`} id={p.id}>
          <div className={`wrap split ${i ? 'rev' : ''}`}>
            <div className={`img ${i ? '' : 'arch'}`} data-reveal>{i
              ? <Image src="/products/tube-lying.webp" alt={p.images[2].alt[lang]} width={864} height={864} sizes="(min-width:860px) 45vw, 100vw" />
              : <Image src="/products/jar-open-stone.webp" alt={p.images[2].alt[lang]} width={864} height={864} sizes="(min-width:860px) 45vw, 100vw" />}</div>
            <div className={`acc-${p.accent}`} style={{ display: 'grid', gap: 14 }} data-reveal data-d="1">
              <span className="chip">{p.useArea[lang]}</span>
              <h2 style={{ margin: 0 }}>{p.name[lang]}</h2>
              {p.id === 'intimate' && <div className="alert lav"><Icon name="alert" /><span>{d.product.extBanner}</span></div>}
              <ol className="steps">
                <li>{d.howto.generic[p.id]}</li>
                <li><span>{d.product.directions} : <Tbd d={d} /></span></li>
              </ol>
              <p className="small muted">{d.howto.tbdDirections}</p>
              <Link className="link" href={`/${lang}/products/${p.slug}`}>{d.common.view} →</Link>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}

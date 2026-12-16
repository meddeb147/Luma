import Link from 'next/link';
import Image from 'next/image';
import { Icon } from './Icon';
import { fmtDT } from '@/lib/pricing';

export default function ProductCard({ p, lang, d, price, priority }) {
  const img = p.images[0];
  return (
    <Link href={`/${lang}/products/${p.slug}`} className={`pcard acc-${p.accent}`}>
      <div className="ph">
        <Image src={img.src} alt={img.alt[lang]} fill sizes="(min-width:760px) 50vw, 100vw" priority={priority} />
        <span className="chip tag"><Icon name={p.id === 'intimate' ? 'alert' : 'check'} />{p.useArea[lang]}</span>
      </div>
      <div className="body">
        <h3>{p.name[lang]}</h3>
        <p className="muted small" style={{ margin: 0 }}>{p.kind[lang]}</p>
        <p style={{ margin: 0 }}>{p.card[lang]}</p>
        <div className="foot">
          {price ? <span className="price">{fmtDT(price, lang)}</span> : <span className="price soon">{d.common.soon}</span>}
          <span className="go" aria-hidden="true"><Icon name="arrow" /></span>
        </div>
      </div>
    </Link>
  );
}

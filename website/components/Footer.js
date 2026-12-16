import Link from 'next/link';
import { Art, Icon } from './Icon';

export default function Footer({ lang, d, s }) {
  const L = (p) => `/${lang}${p}`;
  const social = [['instagram', s.instagram], ['facebook', s.facebook], ['tiktok', s.tiktok]].filter(([, u]) => u);
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="cols">
          <div>
            <div style={{ width: 170, color: '#fff' }}><Art name="logo" /></div>
            <p style={{ marginTop: 16, maxWidth: '34ch' }}>{d.footer.about}</p>
            <p className="small" style={{ fontStyle: 'italic' }}>{d.tagline}</p>
            {social.length > 0 && <div className="social">{social.map(([k, u]) => <a key={k} href={u} target="_blank" rel="noopener noreferrer" aria-label={k}><Icon name={k} /></a>)}</div>}
          </div>
          <div><h4>{d.footer.shop}</h4><ul>
            <li><Link href={L('/products/underarm-cream')}>Underarm Cream</Link></li>
            <li><Link href={L('/products/intimate-freshness-cream')}>Intimate Freshness Cream</Link></li>
            <li><Link href={L('/shop')}>{d.nav.shop}</Link></li>
          </ul></div>
          <div><h4>{d.footer.help}</h4><ul>
            <li><Link href={L('/how-to-use')}>{d.nav.howto}</Link></li>
            <li><Link href={L('/faq')}>{d.nav.faq}</Link></li>
            <li><Link href={L('/contact')}>{d.nav.contact}</Link></li>
            <li><Link href={L('/about')}>{d.nav.story}</Link></li>
          </ul></div>
          <div><h4>{d.footer.legal}</h4><ul>
            {['shipping', 'returns', 'privacy', 'terms'].map((k) => <li key={k}><Link href={L(`/policies/${k}`)}>{d.policies[k]}</Link></li>)}
          </ul></div>
        </div>
        <div className="big" aria-hidden="true">LUMA</div>
        <div className="base"><span>© {new Date().getFullYear()} LUMA. {d.footer.rights}</span><span>{d.footer.note}</span></div>
      </div>
    </footer>
  );
}

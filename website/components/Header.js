'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon, Art } from './Icon';
import { useCart } from './CartProvider';

export default function Header({ lang, d, announcement }) {
  const path = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  const other = path.replace(/^\/(fr|ar)(?=\/|$)/, `/${d.other}`);
  const links = [['shop', '/shop'], ['story', '/about'], ['howto', '/how-to-use'], ['faq', '/faq'], ['contact', '/contact']];
  const cur = (href) => (path === `/${lang}${href}` || path.startsWith(`/${lang}${href}/`) ? 'page' : undefined);
  return (
    <>
      {announcement ? <div className="announce">{announcement}</div> : null}
      <header className="hdr">
        <div className="wrap">
          <Link href={`/${lang}`} className="logo" aria-label="LUMA — accueil" style={{ color: 'var(--plum)' }}><Art name="logo" /></Link>
          <nav className="nav" aria-label="Navigation principale">
            {links.map(([k, href]) => <Link key={k} href={`/${lang}${href}`} aria-current={cur(href)}>{d.nav[k]}</Link>)}
          </nav>
          <div className="hdr-tools">
            <Link href={other} className="ibtn lang" hrefLang={d.other} lang={d.other} prefetch={false}>{d.otherName}</Link>
            <Link href={`/${lang}/cart`} className="ibtn" aria-label={`${d.nav.cart} (${count})`}>
              <Icon name="cart" />{count > 0 && <span className="badge">{count}</span>}
            </Link>
            <button className="ibtn menu-btn" aria-label={d.nav.menu} aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>
          </div>
        </div>
      </header>
      {open && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label={d.nav.menu} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div>
            <button className="ibtn" style={{ alignSelf: 'flex-end' }} aria-label={d.nav.close} onClick={() => setOpen(false)} autoFocus><Icon name="close" /></button>
            {links.map(([k, href]) => <Link key={k} href={`/${lang}${href}`}>{d.nav[k]}</Link>)}
            <Link href={`/${lang}/cart`}>{d.nav.cart}{count ? ` (${count})` : ''}</Link>
          </div>
        </div>
      )}
    </>
  );
}

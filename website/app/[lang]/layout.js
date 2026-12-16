import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import '../globals.css';
import { LANGS, isLang, dir, t } from '@/lib/i18n';
import { getSettings } from '@/lib/settings';
import { CartProvider } from '@/components/CartProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppFab from '@/components/WhatsAppFab';
import { clientProducts, clientCfg } from '@/lib/client-data';

const serif = localFont({ variable: '--f-serif', display: 'swap', src: [
  { path: '../fonts/cormorant-garamond-latin-500-normal.woff2', weight: '500' },
  { path: '../fonts/cormorant-garamond-latin-600-normal.woff2', weight: '600' },
  { path: '../fonts/cormorant-garamond-latin-500-italic.woff2', weight: '500', style: 'italic' }] });
const sans = localFont({ variable: '--f-sans', display: 'swap', src: [
  { path: '../fonts/manrope-latin-400-normal.woff2', weight: '400' }, { path: '../fonts/manrope-latin-500-normal.woff2', weight: '500' },
  { path: '../fonts/manrope-latin-600-normal.woff2', weight: '600' }, { path: '../fonts/manrope-latin-700-normal.woff2', weight: '700' }] });
const ar = localFont({ variable: '--f-ar', display: 'swap', preload: false, src: [
  { path: '../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', weight: '400' }, { path: '../fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2', weight: '500' },
  { path: '../fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2', weight: '600' }] });
const arSerif = localFont({ variable: '--f-ar-serif', display: 'swap', preload: false, src: [
  { path: '../fonts/amiri-arabic-400-normal.woff2', weight: '400' }, { path: '../fonts/amiri-arabic-700-normal.woff2', weight: '700' }] });

import { SITE } from '@/lib/site';
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = t(lang);
  return {
    metadataBase: new URL(SITE),
    title: { default: d.home.title, template: '%s · LUMA' },
    description: d.home.lead,
    alternates: { languages: { fr: '/fr', ar: '/ar' } },
    openGraph: { type: 'website', siteName: 'LUMA', locale: lang === 'ar' ? 'ar_TN' : 'fr_TN', images: [{ url: '/images/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    icons: { icon: '/icon.svg' },
  };
}
export const viewport = { themeColor: '#FDE6EE', width: 'device-width', initialScale: 1 };

export default async function LangLayout({ children, params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  const s = await getSettings();
  return (
    <html lang={lang} dir={dir(lang)} className={`${serif.variable} ${sans.variable} ${ar.variable} ${arSerif.variable}`}>
      <body>
        <a href="#main" className="skip">{d.skip}</a>
        <CartProvider>
          <Header lang={lang} d={d} announcement={s.announcement?.[lang]} />
          <main id="main">{children}</main>
          <Footer lang={lang} d={d} s={s} />
          <CartDrawer lang={lang} d={d} products={clientProducts(lang)} cfg={clientCfg(s)} />
          <WhatsAppFab number={s.whatsapp} label={d.ux.fab} />
        </CartProvider>
      </body>
    </html>
  );
}

import localFont from 'next/font/local';
import './admin.css';

const serif = localFont({ variable: '--a-serif', display: 'swap', src: [
  { path: '../fonts/cormorant-garamond-latin-500-normal.woff2', weight: '500' },
  { path: '../fonts/cormorant-garamond-latin-600-normal.woff2', weight: '600' }] });
const sans = localFont({ variable: '--a-sans', display: 'swap', src: [
  { path: '../fonts/manrope-latin-400-normal.woff2', weight: '400' }, { path: '../fonts/manrope-latin-500-normal.woff2', weight: '500' },
  { path: '../fonts/manrope-latin-600-normal.woff2', weight: '600' }, { path: '../fonts/manrope-latin-700-normal.woff2', weight: '700' }] });

export const metadata = { title: 'LUMA · Admin', robots: { index: false, follow: false } };
export default function AdminLayout({ children }) {
  return <html lang="fr" className={`${serif.variable} ${sans.variable}`}><body className="adm">{children}</body></html>;
}

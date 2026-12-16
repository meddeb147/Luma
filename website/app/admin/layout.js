import './admin.css';
export const metadata = { title: 'LUMA · Admin', robots: { index: false, follow: false } };
export default function AdminLayout({ children }) {
  return <html lang="fr"><body className="adm">{children}</body></html>;
}

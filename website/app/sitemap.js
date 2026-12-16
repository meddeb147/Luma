import { PRODUCTS } from '@/lib/catalog';
import { POLICY_SLUGS } from '@/lib/policies';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://luma.tn';
export default function sitemap() {
  const paths = ['', '/shop', '/about', '/how-to-use', '/faq', '/contact', ...PRODUCTS.map((p) => `/products/${p.slug}`), ...POLICY_SLUGS.map((s) => `/policies/${s}`)];
  return paths.flatMap((p) => ['fr', 'ar'].map((l) => ({ url: `${SITE}/${l}${p}`, changeFrequency: 'weekly', priority: p === '' ? 1 : p.startsWith('/products') ? 0.9 : 0.6,
    alternates: { languages: { fr: `${SITE}/fr${p}`, ar: `${SITE}/ar${p}` } } })));
}

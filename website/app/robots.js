const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://luma.tn';
export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/fr/cart', '/ar/cart', '/fr/checkout', '/ar/checkout', '/fr/thank-you', '/ar/thank-you'] }], sitemap: `${SITE}/sitemap.xml` };
}

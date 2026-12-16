import { PRODUCTS, GOVERNORATES } from './catalog';

// Small, serialisable views passed to client components.
export const clientProducts = (lang) => PRODUCTS.map((p) => ({ id: p.id, slug: p.slug, accent: p.accent, name: p.name[lang], useArea: p.useArea[lang], img: p.images[0].src }));
export const clientCfg = (s) => ({ prices: s.prices, deliveryFee: s.deliveryFee, freeDeliveryFrom: s.freeDeliveryFrom, maxQty: s.maxQty, available: s.available, duoDiscount: s.duoDiscount || 0 });
export { GOVERNORATES };

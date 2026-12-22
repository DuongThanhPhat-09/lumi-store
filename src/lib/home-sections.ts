import { FEATURED_SLUGS } from '@/data/home';
import { products } from '@/data/products';
import type { Product } from '@/types';
import { discountPercent, getProductBySlug, isAvailable } from './catalog';
import { sortProducts } from './product-filters';

const available = products.filter(isAvailable);
const without = (list: Product[], ...others: Product[][]) => list.filter((product) => !others.some((other) => other.includes(product)));

const trending = FEATURED_SLUGS.flatMap((slug) => getProductBySlug(slug) ?? []);
const offers = sortProducts(available.filter((product) => discountPercent(product) > 0), 'discount').slice(0, 10);
const arrivals = without(sortProducts(available, 'newest'), trending).slice(0, 10);
const bestSellers = without(sortProducts(available.filter((product) => product.bestSeller), 'popular'), trending, offers, arrivals).slice(0, 10);

/** The product rows of the homepage. A product appears in one of them, so the page does not repeat itself. */
export const homeSections = { trending, arrivals, bestSellers, offers };

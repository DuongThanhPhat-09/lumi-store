import { HERO_SLIDES } from '@/data/home';
import { products } from '@/data/products';
import { defaultColor } from '@/lib/catalog';
import { CARD_SIZES, HERO_SIZES, heroImage, imageFor, PRODUCT_MAIN_SIZES, productImage } from '@/lib/images';
import { sortProducts } from '@/lib/product-filters';
import type { Product } from '@/types';

/** The photo a product shows for each finish that has one, with the one shown by default under an empty name. */
const photos = (product: Product): Record<string, string> => {
  const first = imageFor(product, defaultColor(product));
  if (!first) return {};
  return { '': first.id, ...Object.fromEntries(product.images.toReversed().flatMap((image) => (image.colorId ? [[image.colorId, image.id]] : []))) };
};

/**
 * What the page head may preload before the app starts. Read at build time by `build/route-hints.ts`,
 * so none of this ends up in the main bundle.
 */
export function routeHints() {
  const [popular] = sortProducts(products, 'popular');
  const image = (product: Product | undefined) => (product ? productImage(product, imageFor(product, defaultColor(product))).srcSet : '');
  return {
    /** Only the first slide. The carousel loads the others when it needs them. */
    hero: { srcSet: heroImage(HERO_SLIDES[0].slug).srcSet, sizes: HERO_SIZES },
    productSizes: PRODUCT_MAIN_SIZES,
    /** The first card on the unfiltered shop page. */
    shop: { srcSet: image(popular), sizes: CARD_SIZES.shop },
    /** Photo ids by slug and finish. */
    photos: Object.fromEntries(products.map((product) => [product.slug, photos(product)])),
  };
}
export type RouteHints = ReturnType<typeof routeHints>;

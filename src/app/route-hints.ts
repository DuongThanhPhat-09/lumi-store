import { products } from '@/data/products';
import { defaultColor } from '@/lib/catalog';
import { CARD_SIZES, PRODUCT_MAIN_SIZES, PRODUCT_WIDTHS } from '@/lib/images';
import { sortProducts } from '@/lib/product-filters';
import { HERO } from '@/lib/scenes';

/**
 * What the page head may preload before the app starts. Read at build time by `build/route-hints.ts`,
 * so none of this ends up in the main bundle.
 */
export function routeHints() {
  const [popular] = sortProducts(products, 'popular');
  return {
    hero: [
      { srcSet: HERO.wide.srcSet, sizes: HERO.sizes, media: HERO.wideQuery },
      { srcSet: HERO.tall.srcSet, sizes: HERO.sizes, media: HERO.tallQuery },
    ],
    productWidths: PRODUCT_WIDTHS,
    productSizes: PRODUCT_MAIN_SIZES,
    cardSizes: CARD_SIZES.shop,
    /** The first card on the unfiltered shop page. */
    shopSlug: popular?.slug ?? '',
    /** Colors by slug, with the one shown by default first. */
    colors: Object.fromEntries(
      products.map((product) => {
        const first = defaultColor(product).id;
        return [product.slug, [first, ...product.colors.map((color) => color.id).filter((id) => id !== first)]];
      }),
    ),
  };
}
export type RouteHints = ReturnType<typeof routeHints>;

import type { Product, ProductColor } from '@/types';

export const PRODUCT_WIDTHS = [240, 480, 900, 1400] as const;
/** Rendered width of the main image on a product page. Shared with the preload in the page head. */
export const PRODUCT_MAIN_SIZES = '(min-width: 1440px) 612px, (min-width: 1024px) 44vw, 92vw';

/** Rendered card widths, so the browser never downloads more than it needs. The shell stops growing at 90rem. */
export const CARD_SIZES = {
  full: '(min-width: 1440px) 317px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw',
  shop: '(min-width: 1440px) 328px, (min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 768px) 30vw, 46vw',
} as const;

export interface ResponsiveImage {
  src: string;
  srcSet: string;
}

export function productImage(slug: string, colorId: string, view = 0): ResponsiveImage {
  const url = (width: number) => `/images/products/${slug}/${colorId}-${view + 1}-${width}.webp`;
  return { src: url(900), srcSet: PRODUCT_WIDTHS.map((width) => `${url(width)} ${width}w`).join(', ') };
}

export function sceneImage(name: string, widths: readonly number[]): ResponsiveImage {
  const url = (width: number) => `/images/scenes/${name}-${width}.webp`;
  const fallback = widths[Math.min(1, widths.length - 1)] ?? 1200;
  return { src: url(fallback), srcSet: widths.map((width) => `${url(width)} ${width}w`).join(', ') };
}

export function productAlt(product: Product, color: ProductColor, view = 0): string {
  const description = product.views[view]?.description;
  return `${product.brand} ${product.name} in ${color.name}${description ? `, ${description}` : ''}`;
}

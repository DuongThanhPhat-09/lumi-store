import type { Product, ProductColor, ProductImage } from '@/types';

export const PRODUCT_WIDTHS = [240, 480, 900, 1400] as const;
/** Rendered width of the main image on a product page. Shared with the preload in the page head. */
export const PRODUCT_MAIN_SIZES = '(min-width: 1440px) 612px, (min-width: 1024px) 44vw, 92vw';

/** Rendered width of a hero slide. Shared with the preload in the page head. */
export const HERO_SIZES = '(min-width: 1312px) 640px, (min-width: 1024px) 49vw, (min-width: 768px) 44vw, 92vw';

/** Rendered card widths, so the browser never downloads more than it needs. The shell stops growing at 90rem. */
export const CARD_SIZES = {
  full: '(min-width: 1440px) 317px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw',
  shop: '(min-width: 1440px) 328px, (min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 768px) 30vw, 46vw',
} as const;

export interface ResponsiveImage {
  src: string;
  srcSet: string;
}

const responsive = (path: string): ResponsiveImage => {
  const url = (width: number) => `/images/${path}-${width}.webp`;
  return { src: url(900), srcSet: PRODUCT_WIDTHS.map((width) => `${url(width)} ${width}w`).join(', ') };
};

/** A product photo with its background removed, on the 3:2 canvas all hero slides share. Any shadow is the real one. */
export const heroImage = (slug: string): ResponsiveImage => responsive(`hero/${slug}`);

export const PLACEHOLDER: ResponsiveImage = { src: '/images/no-photo.svg', srcSet: '/images/no-photo.svg 900w' };

export const productImage = (product: Product, image: ProductImage | undefined): ResponsiveImage => (image ? responsive(`products/${product.slug}/${image.id}`) : PLACEHOLDER);

/** The photo of this finish if there is one, otherwise the first photo of the product. */
export const imageFor = (product: Product, color?: ProductColor): ProductImage | undefined => product.images.find((image) => color && image.colorId === color.id) ?? product.images[0];

export const variantImage = (product: Product, color?: ProductColor): ResponsiveImage => productImage(product, imageFor(product, color));

export const imageAlt = (product: Product, image: ProductImage | undefined): string => image?.alt ?? `No licensed photo of the ${product.brand} ${product.name} is available`;

export const variantAlt = (product: Product, color?: ProductColor): string => imageAlt(product, imageFor(product, color));

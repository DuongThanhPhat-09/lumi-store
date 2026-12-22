import { describe, expect, it } from 'vitest';
import { HERO_SLIDES } from '@/data/home';
import { products } from '@/data/products';
import { defaultColor } from '@/lib/catalog';
import { EMPTY_FILTERS, queryProducts } from '@/lib/product-filters';
import { imageFor } from '@/lib/images';
import { routeHints } from './route-hints';

describe('what the page head preloads', () => {
  const hints = routeHints();

  it('uses the photo each product page opens with', () => {
    for (const product of products) expect(hints.photos[product.slug]?.['']).toBe(imageFor(product, defaultColor(product))?.id);
  });

  it('knows the photo of every finish, so a shared link to a variant preloads that variant', () => {
    for (const product of products)
      for (const color of product.colors) {
        const photo = product.images.find((image) => image.colorId === color.id);
        expect(hints.photos[product.slug]?.[color.id]).toBe(photo?.id);
      }
  });

  it('names the first card of the unfiltered shop and the photo of the homepage', () => {
    expect(hints.shop.srcSet).toContain(`/${queryProducts(products, EMPTY_FILTERS)[0]?.slug ?? ''}/`);
    expect(hints.hero.srcSet).toContain(`/hero/${HERO_SLIDES[0].slug}-`);
  });
});

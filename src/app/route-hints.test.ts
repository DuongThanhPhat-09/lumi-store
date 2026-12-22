import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { defaultColor } from '@/lib/catalog';
import { EMPTY_FILTERS, queryProducts } from '@/lib/product-filters';
import { routeHints } from './route-hints';

describe('what the page head preloads', () => {
  const hints = routeHints();

  it('uses the color each product page opens with', () => {
    for (const product of products) expect(hints.colors[product.slug]?.[0]).toBe(defaultColor(product).id);
  });

  it('knows every color, so a shared link to a variant preloads that variant', () => {
    for (const product of products) expect(hints.colors[product.slug]?.toSorted()).toEqual(product.colors.map((color) => color.id).toSorted());
  });

  it('names the first card of the unfiltered shop', () => {
    expect(hints.shopSlug).toBe(queryProducts(products, EMPTY_FILTERS)[0]?.slug);
  });

  it('gives phones and desktops different hero images, never both', () => {
    expect(hints.hero).toHaveLength(2);
    expect(hints.hero.map((image) => image.media)).toEqual(['(min-width: 64rem)', '(max-width: 63.99rem)']);
  });
});

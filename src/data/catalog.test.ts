import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { productImage } from '@/lib/images';
import { HERO } from '@/lib/scenes';
import { categories } from './categories';
import { products } from './products';

const files = (image: { srcSet: string }) => image.srcSet.split(', ').map((entry) => `public${entry.split(' ')[0] ?? ''}`);

describe('catalog data', () => {
  it('has 30 to 40 products with unique ids and slugs', () => {
    expect(products.length).toBeGreaterThanOrEqual(30);
    expect(products.length).toBeLessThanOrEqual(40);
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length);
    expect(new Set(products.map((product) => product.slug)).size).toBe(products.length);
  });

  it('covers every category', () => {
    for (const category of categories) expect(products.some((product) => product.category === category.id)).toBe(true);
  });

  it('has sensible prices, ratings and stock', () => {
    for (const product of products) {
      expect(product.price).toBeGreaterThan(0);
      if (product.originalPrice !== undefined) expect(product.originalPrice).toBeGreaterThan(product.price);
      expect(product.rating).toBeGreaterThan(0);
      expect(product.rating).toBeLessThanOrEqual(5);
      expect(product.colors.every((color) => Number.isInteger(color.stock) && color.stock >= 0)).toBe(true);
    }
  });

  it('has every hero size', () => {
    expect([HERO.wide, HERO.tall].flatMap(files).filter((file) => !existsSync(file))).toEqual([]);
  });

  it('has an image file for every product, color, view and width', () => {
    const missing = products.flatMap((product) => product.colors.flatMap((color) => product.views.flatMap((_, view) => files(productImage(product.slug, color.id, view)).filter((file) => !existsSync(file)))));
    expect(missing).toEqual([]);
  });
});

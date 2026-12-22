import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { homeSections } from '@/lib/home-sections';
import { heroImage, productImage } from '@/lib/images';
import { categories } from './categories';
import { CAMPAIGNS, FEATURED_SLUGS, HERO_SLIDES } from './home';
import { imageCredits } from './image-credits';
import { products } from './products';

const files = (srcSet: string) => srcSet.split(', ').map((entry) => `public${entry.split(' ')[0] ?? ''}`);
const photos = products.flatMap((product) => product.images.map((image) => ({ product, image, key: `${product.slug}/${image.id}` })));

describe('catalog data', () => {
  it('has at least 80 products with unique ids and slugs', () => {
    expect(products.length).toBeGreaterThanOrEqual(80);
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length);
    expect(new Set(products.map((product) => product.slug)).size).toBe(products.length);
  });

  it('covers every category with a cover photo of its own', () => {
    for (const category of categories) expect(products.find((product) => product.slug === category.coverSlug)?.category).toBe(category.id);
  });

  it('has sensible prices, ratings and stock', () => {
    for (const product of products) {
      expect(product.price).toBeGreaterThan(0);
      if (product.originalPrice !== undefined) expect(product.originalPrice).toBeGreaterThan(product.price);
      expect(product.rating).toBeGreaterThan(0);
      expect(product.rating).toBeLessThanOrEqual(5);
      expect(product.reviewCount).toBeGreaterThan(0);
      expect(product.colors.length).toBeGreaterThan(0);
      expect(product.colors.every((color) => Number.isInteger(color.stock) && color.stock >= 0)).toBe(true);
      expect(new Set(product.options.map((option) => option.id)).size).toBe(product.options.length);
      expect(product.options.every((option) => option.extra >= 0)).toBe(true);
    }
  });

  it('names a source for the specifications of every product', () => {
    for (const product of products) {
      expect(product.specSource).toMatch(/^https:\/\//);
      expect(product.specifications.length).toBeGreaterThan(0);
    }
  });

  it('only links the homepage to products that exist', () => {
    const slugs = products.map((product) => product.slug);
    expect([...HERO_SLIDES.map(({ slug }) => slug), ...FEATURED_SLUGS, ...CAMPAIGNS.map((campaign) => campaign.slug)].filter((slug) => !slugs.includes(slug))).toEqual([]);
    const shown = Object.values(homeSections).flat();
    expect(new Set(shown).size).toBe(shown.length);
  });
});

describe('product photos', () => {
  it('exist for every product and every width', () => {
    expect(products.filter((product) => product.images.length === 0)).toEqual([]);
    expect(photos.flatMap(({ product, image }) => files(productImage(product, image).srcSet)).filter((file) => !existsSync(file))).toEqual([]);
  });

  it('show a finish that is really offered, and describe themselves', () => {
    for (const { product, image } of photos) {
      if (image.colorId) expect(product.colors.map((color) => color.id)).toContain(image.colorId);
      expect(image.alt.length).toBeGreaterThan(10);
    }
  });

  it('show every finish there is to choose from', () => {
    for (const product of products.filter((candidate) => candidate.colors.length > 1)) for (const color of product.colors) expect(product.images.some((image) => image.colorId === color.id)).toBe(true);
  });

  it('each have a source, an author and a license that allows this use', () => {
    for (const { key } of photos) {
      const credit = imageCredits[key];
      expect(credit, key).toBeDefined();
      expect(credit?.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(credit?.author).toBeTruthy();
      expect(credit?.license).toMatch(/^(CC0|Public domain|CC BY(-SA)? \d\.\d( de)?)$/);
    }
  });

  it('include the ones the homepage photos were cut out of, so those are credited too', () => {
    expect(HERO_SLIDES).toHaveLength(5);
    for (const { slug, photo } of HERO_SLIDES) {
      expect(photos.map(({ key }) => key)).toContain(photo);
      expect(photo.startsWith(`${slug}/`)).toBe(true);
      expect(files(heroImage(slug).srcSet).filter((file) => !existsSync(file))).toEqual([]);
    }
    const stored = readdirSync('public/images/hero').map((file) => file.replace(/-\d+\.webp$/, ''));
    expect([...new Set(stored)].toSorted()).toEqual(HERO_SLIDES.map(({ slug }) => slug as string).toSorted());
  });

  it('are neither left over nor missing a record', () => {
    const stored = readdirSync('public/images/products').flatMap((slug) => readdirSync(`public/images/products/${slug}`).map((file) => `${slug}/${file.replace(/-\d+\.webp$/, '')}`));
    expect([...new Set(stored)].toSorted()).toEqual(photos.map(({ key }) => key).toSorted());
    expect(Object.keys(imageCredits).toSorted()).toEqual(photos.map(({ key }) => key).toSorted());
  });
});

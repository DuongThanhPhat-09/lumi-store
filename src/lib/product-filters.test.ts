import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import type { Product } from '@/types';
import { brands, isAvailable } from './catalog';
import { activeFilterCount, EMPTY_FILTERS, facetCounts, filterProducts, parseFilters, popularity, queryProducts, serializeFilters, sortProducts, type ProductFilters } from './product-filters';

const filter = (patch: Partial<ProductFilters>) => filterProducts(products, { ...EMPTY_FILTERS, ...patch });
const slugs = (list: Product[]) => list.map((product) => product.slug);

describe('product filtering', () => {
  it('returns the whole catalog when nothing is selected', () => {
    expect(filter({})).toHaveLength(products.length);
  });

  it('combines several categories with OR', () => {
    const result = filter({ categories: ['audio', 'wearables'] });
    expect(new Set(result.map((product) => product.category))).toEqual(new Set(['audio', 'wearables']));
    expect(result).toHaveLength(filter({ categories: ['audio'] }).length + filter({ categories: ['wearables'] }).length);
  });

  it('combines different kinds of filter with AND', () => {
    const result = filter({ categories: ['audio'], brands: ['Tonara'], maxPrice: 200 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((product) => product.category === 'audio' && product.brand === 'Tonara' && product.price <= 200)).toBe(true);
  });

  it('includes both ends of the price range', () => {
    const result = filter({ minPrice: 349, maxPrice: 349 });
    expect(slugs(result)).toContain('arc-one-headphones');
    expect(result.every((product) => product.price === 349)).toBe(true);
  });

  it('hides products only when every color is sold out', () => {
    const result = slugs(filter({ inStockOnly: true }));
    expect(result).not.toContain('plainwork-rise-stand');
    expect(result).not.toContain('hearthe-pure-air');
    expect(result).toHaveLength(products.length - 2);
  });

  it('matches every word of a search, ignoring case and extra spaces', () => {
    expect(slugs(filter({ query: '  TONARA   headphones ' }))).toEqual(expect.arrayContaining(['arc-one-headphones', 'arc-lite-headphones']));
    expect(filter({ query: 'tonara laptop' })).toEqual([]);
  });

  it('counts a price range as one active filter and ignores sorting', () => {
    expect(activeFilterCount({ ...EMPTY_FILTERS, minPrice: 50, maxPrice: 200, categories: ['audio'], sort: 'newest' })).toBe(2);
  });
});

describe('option counts', () => {
  it('promises exactly what choosing the option delivers', () => {
    const filters: ProductFilters = { ...EMPTY_FILTERS, brands: ['Tonara', 'Halvorn'], maxPrice: 300, inStockOnly: true };
    const counts = facetCounts(products, filters);
    for (const category of ['audio', 'wearables'] as const) expect(counts.categories[category]).toBe(filterProducts(products, { ...filters, categories: [category] }).length);
    expect(counts.categories.audio).toBeGreaterThan(0);
  });

  it('keeps showing the alternatives within a group', () => {
    const counts = facetCounts(products, { ...EMPTY_FILTERS, categories: ['audio'] });
    expect(counts.categories.computing).toBe(filter({ categories: ['computing'] }).length);
    expect(counts.brands.Morrowe ?? 0).toBe(0);
  });
});

describe('product sorting', () => {
  const isOrdered = (list: Product[], compare: (a: Product, b: Product) => number) => list.every((product, index) => index === 0 || compare(list[index - 1] ?? product, product) <= 0);

  it('sorts by price in both directions', () => {
    expect(isOrdered(sortProducts(products, 'price-asc'), (a, b) => a.price - b.price)).toBe(true);
    expect(isOrdered(sortProducts(products, 'price-desc'), (a, b) => b.price - a.price)).toBe(true);
  });

  it('sorts newest first', () => {
    expect(isOrdered(sortProducts(products, 'newest'), (a, b) => b.addedAt.localeCompare(a.addedAt))).toBe(true);
  });

  it('sorts by popularity, highest first', () => {
    expect(isOrdered(sortProducts(products, 'popular'), (a, b) => popularity(b) - popularity(a))).toBe(true);
  });

  it('breaks ties by name and leaves the source list alone', () => {
    const before = slugs(products);
    const [base] = products;
    if (!base) throw new Error('The catalog is empty');
    const tied = [{ ...base, name: 'Zed' }, { ...base, name: 'Alpha' }];
    expect(sortProducts(tied, 'price-asc').map((product) => product.name)).toEqual(['Alpha', 'Zed']);
    sortProducts(products, 'price-desc');
    expect(slugs(products)).toEqual(before);
  });

  it('filters and sorts together', () => {
    const result = queryProducts(products, { ...EMPTY_FILTERS, inStockOnly: true, sort: 'price-asc' });
    expect(result.every(isAvailable)).toBe(true);
    expect(isOrdered(result, (a, b) => a.price - b.price)).toBe(true);
  });
});

describe('filters in the URL', () => {
  it('survives a round trip', () => {
    const filters: ProductFilters = { query: 'wireless', categories: ['audio', 'accessories'], brands: ['Tonara'], minPrice: 50, maxPrice: 400, inStockOnly: true, sort: 'price-asc' };
    expect(parseFilters(serializeFilters(filters), brands)).toEqual(filters);
  });

  it('keeps the address clean when nothing is selected', () => {
    expect(serializeFilters(EMPTY_FILTERS).toString()).toBe('');
  });

  it('ignores values it does not recognise', () => {
    expect(parseFilters(new URLSearchParams('category=toys&brand=acme&min=abc&max=-5&sort=random&stock=maybe'), brands)).toEqual(EMPTY_FILTERS);
  });

  it('ignores case and repeats in an address typed by hand', () => {
    expect(parseFilters(new URLSearchParams('category=Audio,audio,AUDIO&brand=TONARA,tonara'), brands)).toEqual({ ...EMPTY_FILTERS, categories: ['audio'], brands: ['Tonara'] });
  });

  it('swaps a reversed price range', () => {
    expect(parseFilters(new URLSearchParams('min=300&max=100'), brands)).toMatchObject({ minPrice: 100, maxPrice: 300 });
  });

  it.each([
    ['min=137&max=412', 137, 412],
    ['min=5000', 5000, null],
    ['min=5000&max=9000', 5000, null],
    ['min=9000&max=5000', 5000, null],
    ['max=10', null, 10],
    ['max=0', null, 0],
    ['min=24.5&max=99.9', null, 99],
    ['min=99.5', 100, null],
  ])('keeps what "%s" asks for', (search, minPrice, maxPrice) => {
    expect(parseFilters(new URLSearchParams(search), brands)).toMatchObject({ minPrice, maxPrice });
  });

  it.each(['min=0&max=5000', 'min=-5&max=-1', 'min=abc&max=12abc', 'min=1e3', 'min=Infinity&max=NaN', 'min=&max=', 'min=0x10'])('does not restrict anything for "%s"', (search) => {
    expect(parseFilters(new URLSearchParams(search), brands)).toEqual(EMPTY_FILTERS);
  });

  it.each(['min=5000', 'min=5000&max=9000', 'max=10', 'max=0'])('finds nothing for "%s", instead of the nearest products', (search) => {
    const filters = parseFilters(new URLSearchParams(search), brands);
    expect(queryProducts(products, filters)).toEqual([]);
    expect(parseFilters(serializeFilters(filters), brands)).toEqual(filters);
  });
});

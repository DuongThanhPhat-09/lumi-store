import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import type { Product } from '@/types';
import { brands, discountPercent, isAvailable } from './catalog';
import { activeFilterCount, DEFAULT_LAYOUT, EMPTY_FILTERS, facetCounts, filterProducts, pageNumbers, paginate, parseFilters, popularity, queryProducts, serializeFilters, sortProducts, type ProductFilters, type ShopState } from './product-filters';

const EMPTY_STATE: ShopState = { ...EMPTY_FILTERS, ...DEFAULT_LAYOUT };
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
    const result = filter({ categories: ['audio'], brands: ['Sony'], maxPrice: 200 });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((product) => product.category === 'audio' && product.brand === 'Sony' && product.price <= 200)).toBe(true);
  });

  it('includes both ends of the price range', () => {
    const result = filter({ minPrice: 179, maxPrice: 179 });
    expect(slugs(result)).toEqual(expect.arrayContaining(['wh-1000xm3', 'galaxy-watch6']));
    expect(result.every((product) => product.price === 179)).toBe(true);
  });

  it('hides products only when every finish is sold out', () => {
    const result = slugs(filter({ inStockOnly: true }));
    const soldOut = ['fujifilm-x100v', 'jbl-boombox-2', 'macbook-pro-13-m1', 'quietcomfort-earbuds-2', 'surface-pro-9'];
    expect(result).toContain('iphone-17');
    expect(slugs(products).filter((slug) => !result.includes(slug)).toSorted()).toEqual(soldOut);
  });

  it('matches every word of a search, ignoring case and extra spaces', () => {
    expect(slugs(filter({ query: '  SONY   headphones ' }))).toEqual(expect.arrayContaining(['wh-1000xm3', 'wf-1000xm4']));
    expect(filter({ query: 'sony laptop' })).toEqual([]);
  });

  it('matches a number as a whole', () => {
    expect(slugs(filter({ query: 'iphone 1' }))).toEqual([]);
    expect(slugs(filter({ query: 'iphone 15' })).toSorted()).toEqual(['iphone-15', 'iphone-15-pro']);
  });

  it('filters by rating and by discount', () => {
    const rated = filter({ minRating: 4.5 });
    expect(rated.length).toBeGreaterThan(0);
    expect(rated.length).toBeLessThan(products.length);
    expect(rated.every((product) => product.rating >= 4.5)).toBe(true);
    const reduced = filter({ minDiscount: 15 });
    expect(reduced.length).toBeGreaterThan(0);
    expect(reduced.every((product) => discountPercent(product) >= 15)).toBe(true);
    expect(filter({ minDiscount: 5 }).length).toBeGreaterThan(reduced.length);
  });

  it('counts a price range as one active filter and ignores sorting', () => {
    expect(activeFilterCount({ ...EMPTY_FILTERS, minPrice: 50, maxPrice: 200, categories: ['audio'], sort: 'newest' })).toBe(2);
  });
});

describe('option counts', () => {
  it('promises exactly what choosing the option delivers', () => {
    const filters: ProductFilters = { ...EMPTY_FILTERS, brands: ['Sony', 'Samsung'], maxPrice: 300, inStockOnly: true };
    const counts = facetCounts(products, filters);
    for (const category of ['audio', 'wearables'] as const) expect(counts.categories[category]).toBe(filterProducts(products, { ...filters, categories: [category] }).length);
    expect(counts.categories.audio).toBeGreaterThan(0);
  });

  it('keeps showing the alternatives within a group', () => {
    const counts = facetCounts(products, { ...EMPTY_FILTERS, categories: ['audio'] });
    expect(counts.categories.computers).toBe(filter({ categories: ['computers'] }).length);
    expect(counts.brands.Canon ?? 0).toBe(0);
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

  it('sorts by rating and by discount, highest first', () => {
    expect(isOrdered(sortProducts(products, 'rating'), (a, b) => b.rating - a.rating)).toBe(true);
    expect(isOrdered(sortProducts(products, 'discount'), (a, b) => discountPercent(b) - discountPercent(a))).toBe(true);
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
    const filters: ShopState = { query: 'wireless', categories: ['audio', 'accessories'], brands: ['Sony'], minPrice: 50, maxPrice: 400, minRating: 4.5, minDiscount: 10, inStockOnly: true, sort: 'price-asc', page: 3, pageSize: 24, view: 'list' };
    expect(parseFilters(serializeFilters(filters), brands)).toEqual(filters);
  });

  it('keeps the address clean when nothing is selected', () => {
    expect(serializeFilters(EMPTY_FILTERS).toString()).toBe('');
  });

  it('ignores values it does not recognise', () => {
    expect(parseFilters(new URLSearchParams('category=toys&brand=acme&min=abc&max=-5&sort=random&stock=maybe&rating=9&discount=999&page=-1&size=7&view=cards'), brands)).toEqual(EMPTY_STATE);
  });

  it('ignores case and repeats in an address typed by hand', () => {
    expect(parseFilters(new URLSearchParams('category=Audio,audio,AUDIO&brand=SONY,sony'), brands)).toEqual({ ...EMPTY_STATE, categories: ['audio'], brands: ['Sony'] });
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
    expect(parseFilters(new URLSearchParams(search), brands)).toEqual(EMPTY_STATE);
  });

  it.each(['min=5000', 'min=5000&max=9000', 'max=10', 'max=0'])('finds nothing for "%s", instead of the nearest products', (search) => {
    const filters = parseFilters(new URLSearchParams(search), brands);
    expect(queryProducts(products, filters)).toEqual([]);
    expect(parseFilters(serializeFilters(filters), brands)).toEqual(filters);
  });
});

describe('pages', () => {
  const items = Array.from({ length: 30 }, (_, index) => index + 1);

  it('cuts the list into pages without losing or repeating anything', () => {
    const pages = [1, 2, 3].map((page) => paginate(items, page, 12));
    expect(pages.flatMap((page) => page.items)).toEqual(items);
    expect(pages.map(({ from, to, pageCount }) => [from, to, pageCount])).toEqual([[1, 12, 3], [13, 24, 3], [25, 30, 3]]);
  });

  it.each([
    [99, 3],
    [0, 1],
    [-4, 1],
    [Number.NaN, 1],
    [2.7, 2],
  ])('turns page %d into page %d', (asked, shown) => {
    expect(paginate(items, asked, 12).page).toBe(shown);
  });

  it('has one empty page when there is nothing to show', () => {
    expect(paginate([], 5, 12)).toEqual({ items: [], page: 1, pageCount: 1, from: 0, to: 0 });
  });

  it.each([
    [1, 1, [1]],
    [1, 11, [1, 2, null, 11]],
    [6, 11, [1, null, 5, 6, 7, null, 11]],
    [3, 5, [1, 2, 3, 4, 5]],
    [4, 11, [1, 2, 3, 4, 5, null, 11]],
    [11, 11, [1, null, 10, 11]],
  ])('offers these numbers on page %d of %d', (page, count, numbers) => {
    expect(pageNumbers(page, count)).toEqual(numbers);
  });

  it.each(['page=abc', 'page=0', 'page=-3', 'page=1.5', 'page=', 'page=99999999'])('starts at the first page for "%s"', (search) => {
    expect(parseFilters(new URLSearchParams(search), brands).page).toBe(1);
  });

  it('reads the address from the brief', () => {
    expect(parseFilters(new URLSearchParams('brand=apple&page=2&sort=price-asc'), brands)).toEqual({ ...EMPTY_STATE, brands: ['Apple'], page: 2, sort: 'price-asc' });
  });
});

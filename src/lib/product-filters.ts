import { CATEGORY_IDS, type CategoryId, type Product } from '@/types';
import { categoryName } from '@/data/categories';
import { formatPrice } from './format';
import { isAvailable, priceBounds } from './catalog';

export const SORT_OPTIONS = [
  { id: 'popular', label: 'Most popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
] as const;
export type SortId = (typeof SORT_OPTIONS)[number]['id'];

export interface ProductFilters {
  query: string;
  categories: CategoryId[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  sort: SortId;
}

export const EMPTY_FILTERS: ProductFilters = { query: '', categories: [], brands: [], minPrice: null, maxPrice: null, inStockOnly: false, sort: 'popular' };

export const normalize = (value: string): string => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim();

const haystacks = new WeakMap<Product, string>();
function haystack(product: Product): string {
  let text = haystacks.get(product);
  if (text === undefined) {
    text = normalize([product.name, product.brand, product.type, categoryName(product.category), ...product.keywords].join(' '));
    haystacks.set(product, text);
  }
  return text;
}

/** Every word in the query has to appear somewhere in the product's searchable text. */
export function matchesQuery(product: Product, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const text = haystack(product);
  return words.every((word) => text.includes(word));
}

export function filterProducts(products: readonly Product[], filters: ProductFilters): Product[] {
  return products.filter(
    (product) =>
      (filters.categories.length === 0 || filters.categories.includes(product.category)) &&
      (filters.brands.length === 0 || filters.brands.includes(product.brand)) &&
      (filters.minPrice === null || product.price >= filters.minPrice) &&
      (filters.maxPrice === null || product.price <= filters.maxPrice) &&
      (!filters.inStockOnly || isAvailable(product)) &&
      matchesQuery(product, filters.query),
  );
}

export interface FacetCounts {
  categories: Record<CategoryId, number>;
  brands: Record<string, number>;
}

/** How many products each option would show, given everything else that is selected. */
export function facetCounts(products: readonly Product[], filters: ProductFilters): FacetCounts {
  const counts: FacetCounts = { categories: { audio: 0, smartphones: 0, computing: 0, wearables: 0, accessories: 0, 'smart-home': 0 }, brands: {} };
  for (const product of filterProducts(products, { ...filters, categories: [] })) counts.categories[product.category] += 1;
  for (const product of filterProducts(products, { ...filters, brands: [] })) counts.brands[product.brand] = (counts.brands[product.brand] ?? 0) + 1;
  return counts;
}

/** Rating weighted by review volume, so a handful of perfect scores does not beat hundreds of good ones. */
export const popularity = (product: Product): number => product.rating * Math.log10(product.reviewCount + 10) + (product.bestSeller ? 1 : 0);

const comparators: Record<SortId, (a: Product, b: Product) => number> = {
  popular: (a, b) => popularity(b) - popularity(a),
  newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

export const sortProducts = (products: readonly Product[], sort: SortId): Product[] => [...products].sort((a, b) => comparators[sort](a, b) || a.name.localeCompare(b.name));

export const queryProducts = (products: readonly Product[], filters: ProductFilters): Product[] => sortProducts(filterProducts(products, filters), filters.sort);

/* ---------- URL synchronisation ---------- */
const isCategory = (value: string): value is CategoryId => (CATEGORY_IDS as readonly string[]).includes(value);
const isSort = (value: string | null): value is SortId => SORT_OPTIONS.some((option) => option.id === value);
/** Addresses can be typed by hand, so case and repeats are ignored. */
const list = (value: string | null) => [...new Set((value ?? '').toLowerCase().split(',').filter(Boolean))];
/** Anything that is not a plain amount, such as "abc" or "-5", is not a price and is ignored. */
const price = (value: string | null) => (value !== null && /^\d{1,9}(\.\d+)?$/.test(value) ? Number(value) : null);

/**
 * Reads the price range. A reversed range is swapped. An end that the whole catalog meets restricts nothing, so it is dropped.
 * An end that nothing meets, such as a minimum of $5,000, is kept: the answer to it is an empty list, not a different question.
 */
function priceRange(first: number | null, second: number | null): Pick<ProductFilters, 'minPrice' | 'maxPrice'> {
  const [min, max] = first !== null && second !== null && first > second ? [second, first] : [first, second];
  // Prices are whole dollars, so rounding inwards never lets in a product outside the range.
  const maxPrice = max === null ? null : Math.floor(max);
  const minPrice = min === null ? null : Math.min(Math.ceil(min), maxPrice ?? Infinity);
  return { minPrice: minPrice !== null && minPrice <= priceBounds.min ? null : minPrice, maxPrice: maxPrice !== null && maxPrice >= priceBounds.max ? null : maxPrice };
}

export function parseFilters(params: URLSearchParams, knownBrands: readonly string[]): ProductFilters {
  const sort = params.get('sort');
  return {
    query: params.get('q') ?? '',
    categories: list(params.get('category')).filter(isCategory),
    brands: knownBrands.filter((brand) => list(params.get('brand')).includes(brand.toLowerCase())),
    ...priceRange(price(params.get('min')), price(params.get('max'))),
    inStockOnly: params.get('stock') === 'in',
    sort: isSort(sort) ? sort : EMPTY_FILTERS.sort,
  };
}

export function serializeFilters(filters: ProductFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query);
  if (filters.categories.length) params.set('category', filters.categories.join(','));
  if (filters.brands.length) params.set('brand', filters.brands.map((brand) => brand.toLowerCase()).join(','));
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice));
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice));
  if (filters.inStockOnly) params.set('stock', 'in');
  if (filters.sort !== EMPTY_FILTERS.sort) params.set('sort', filters.sort);
  return params;
}

/** The active price range in words, used by the filter and by its chip. */
export function priceLabel(min: number | null, max: number | null): string {
  if (min !== null && max !== null) return `${formatPrice(min)} to ${formatPrice(max)}`;
  return min !== null ? `From ${formatPrice(min)}` : `Up to ${formatPrice(max ?? 0)}`;
}

export const activeFilterCount = (filters: ProductFilters): number =>
  filters.categories.length + filters.brands.length + (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) + (filters.inStockOnly ? 1 : 0) + (filters.query.trim() ? 1 : 0);

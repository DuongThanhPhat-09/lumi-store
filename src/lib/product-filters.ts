import { CATEGORY_IDS, type CategoryId, type Product } from '@/types';
import { categoryName } from '@/data/categories';
import { formatPrice } from './format';
import { discountPercent, isAvailable, priceBounds } from './catalog';

export const SORT_OPTIONS = [
  { id: 'popular', label: 'Most popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'discount', label: 'Biggest discount' },
] as const;
export type SortId = (typeof SORT_OPTIONS)[number]['id'];

/** Lowest ratings and discounts that can be asked for. */
export const RATING_STEPS = [4.5, 4, 3.5] as const;
export const DISCOUNT_STEPS = [5, 10, 15] as const;

export const PAGE_SIZES = [12, 24, 48] as const;
export type PageSize = (typeof PAGE_SIZES)[number];
export const VIEWS = ['grid', 'list'] as const;
export type ShopView = (typeof VIEWS)[number];

export interface ProductFilters {
  query: string;
  categories: CategoryId[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  /** Lowest demo discount in percent. */
  minDiscount: number | null;
  inStockOnly: boolean;
  sort: SortId;
}

/** What the address of the shop page describes: the filters, and how the results are laid out. */
export interface ShopState extends ProductFilters {
  /** Counted from 1. May lie past the end, because the address can be typed by hand. */
  page: number;
  pageSize: PageSize;
  view: ShopView;
}

export const EMPTY_FILTERS: ProductFilters = { query: '', categories: [], brands: [], minPrice: null, maxPrice: null, minRating: null, minDiscount: null, inStockOnly: false, sort: 'popular' };
export const DEFAULT_LAYOUT: Pick<ShopState, 'page' | 'pageSize' | 'view'> = { page: 1, pageSize: 12, view: 'grid' };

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

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/** Every word has to appear in the product's searchable text. A number has to match as a whole, so "iPhone 1" is not every iPhone and "S2" is no S24. */
export function matchesQuery(product: Product, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const text = haystack(product);
  return words.every((word) => (/^\d+$/.test(word) ? new RegExp(String.raw`(?<!\d)${escape(word)}(?!\d)`).test(text) : text.includes(word)));
}

export function filterProducts(products: readonly Product[], filters: ProductFilters): Product[] {
  return products.filter(
    (product) =>
      (filters.categories.length === 0 || filters.categories.includes(product.category)) &&
      (filters.brands.length === 0 || filters.brands.includes(product.brand)) &&
      (filters.minPrice === null || product.price >= filters.minPrice) &&
      (filters.maxPrice === null || product.price <= filters.maxPrice) &&
      (filters.minRating === null || product.rating >= filters.minRating) &&
      (filters.minDiscount === null || discountPercent(product) >= filters.minDiscount) &&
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
  const counts: FacetCounts = { categories: { smartphones: 0, computers: 0, tablets: 0, audio: 0, wearables: 0, cameras: 0, gaming: 0, accessories: 0 }, brands: {} };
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
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  discount: (a, b) => discountPercent(b) - discountPercent(a),
};

export const sortProducts = (products: readonly Product[], sort: SortId): Product[] => [...products].sort((a, b) => comparators[sort](a, b) || a.name.localeCompare(b.name));

export const queryProducts = (products: readonly Product[], filters: ProductFilters): Product[] => sortProducts(filterProducts(products, filters), filters.sort);

/* ---------- Pages ---------- */
export interface PageOf<T> {
  items: T[];
  /** The page really shown: a number past the end becomes the last page. */
  page: number;
  pageCount: number;
  /** Position of the first and last item, counted from 1. Both are 0 when there is nothing. */
  from: number;
  to: number;
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): PageOf<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);
  const start = (current - 1) * pageSize;
  const shown = items.slice(start, start + pageSize);
  return { items: shown, page: current, pageCount, from: shown.length ? start + 1 : 0, to: start + shown.length };
}

/** Page numbers to offer: the ends, the current page and its neighbors. `null` marks a gap, and a gap of one page is filled with that page. */
export function pageNumbers(page: number, pageCount: number): (number | null)[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, pageCount])].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b);
  return wanted.flatMap((value, index) => {
    const gap = value - (wanted[index - 1] ?? 0);
    return gap === 2 ? [value - 1, value] : gap > 2 ? [null, value] : [value];
  });
}

/* ---------- URL synchronisation ---------- */
const isCategory = (value: string): value is CategoryId => (CATEGORY_IDS as readonly string[]).includes(value);
const isSort = (value: string | null): value is SortId => SORT_OPTIONS.some((option) => option.id === value);
/** Addresses can be typed by hand, so case and repeats are ignored. */
const list = (value: string | null) => [...new Set((value ?? '').toLowerCase().split(',').filter(Boolean))];
/** Anything that is not a plain amount, such as "abc" or "-5", is not a price and is ignored. */
const price = (value: string | null) => (value !== null && /^\d{1,9}(\.\d+)?$/.test(value) ? Number(value) : null);
const oneOf = <T extends number>(steps: readonly T[], value: string | null): T | null => steps.find((step) => String(step) === value) ?? null;

/**
 * Reads the price range. A reversed range is swapped. An end that the whole catalog meets restricts nothing, so it is dropped.
 * An end that nothing meets, such as a minimum of $50,000, is kept: the answer to it is an empty list, not a different question.
 */
function priceRange(first: number | null, second: number | null): Pick<ProductFilters, 'minPrice' | 'maxPrice'> {
  const [min, max] = first !== null && second !== null && first > second ? [second, first] : [first, second];
  // Prices are whole dollars, so rounding inwards never lets in a product outside the range.
  const maxPrice = max === null ? null : Math.floor(max);
  const minPrice = min === null ? null : Math.min(Math.ceil(min), maxPrice ?? Infinity);
  return { minPrice: minPrice !== null && minPrice <= priceBounds.min ? null : minPrice, maxPrice: maxPrice !== null && maxPrice >= priceBounds.max ? null : maxPrice };
}

export function parseFilters(params: URLSearchParams, knownBrands: readonly string[]): ShopState {
  const sort = params.get('sort');
  const page = params.get('page') ?? '';
  return {
    query: params.get('q') ?? '',
    categories: list(params.get('category')).filter(isCategory),
    brands: knownBrands.filter((brand) => list(params.get('brand')).includes(brand.toLowerCase())),
    ...priceRange(price(params.get('min')), price(params.get('max'))),
    minRating: oneOf(RATING_STEPS, params.get('rating')),
    minDiscount: oneOf(DISCOUNT_STEPS, params.get('discount')),
    inStockOnly: params.get('stock') === 'in',
    sort: isSort(sort) ? sort : EMPTY_FILTERS.sort,
    page: /^\d{1,6}$/.test(page) ? Math.max(1, Number(page)) : 1,
    pageSize: oneOf(PAGE_SIZES, params.get('size')) ?? DEFAULT_LAYOUT.pageSize,
    view: params.get('view') === 'list' ? 'list' : 'grid',
  };
}

export function serializeFilters(state: ProductFilters & Partial<ShopState>): URLSearchParams {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set('q', state.query);
  if (state.categories.length) params.set('category', state.categories.join(','));
  if (state.brands.length) params.set('brand', state.brands.map((brand) => brand.toLowerCase()).join(','));
  if (state.minPrice !== null) params.set('min', String(state.minPrice));
  if (state.maxPrice !== null) params.set('max', String(state.maxPrice));
  if (state.minRating !== null) params.set('rating', String(state.minRating));
  if (state.minDiscount !== null) params.set('discount', String(state.minDiscount));
  if (state.inStockOnly) params.set('stock', 'in');
  if (state.sort !== EMPTY_FILTERS.sort) params.set('sort', state.sort);
  if (state.view === 'list') params.set('view', 'list');
  if (state.pageSize !== undefined && state.pageSize !== DEFAULT_LAYOUT.pageSize) params.set('size', String(state.pageSize));
  if (state.page !== undefined && state.page > 1) params.set('page', String(state.page));
  return params;
}

/** The active price range in words, used by the filter and by its chip. */
export function priceLabel(min: number | null, max: number | null): string {
  if (min !== null && max !== null) return `${formatPrice(min)} to ${formatPrice(max)}`;
  return min !== null ? `From ${formatPrice(min)}` : `Up to ${formatPrice(max ?? 0)}`;
}

export const activeFilterCount = (filters: ProductFilters): number =>
  filters.categories.length +
  filters.brands.length +
  (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
  (filters.minRating !== null ? 1 : 0) +
  (filters.minDiscount !== null ? 1 : 0) +
  (filters.inStockOnly ? 1 : 0) +
  (filters.query.trim() ? 1 : 0);

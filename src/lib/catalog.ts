import { products } from '@/data/products';
import type { Product, ProductColor, ProductOption, StockStatus } from '@/types';

export const LOW_STOCK_THRESHOLD = 5;

const bySlug = new Map(products.map((product) => [product.slug, product]));
const byId = new Map(products.map((product) => [product.id, product]));

export const getProductBySlug = (slug: string | undefined): Product | undefined => (slug ? bySlug.get(slug) : undefined);
export const getProductById = (id: string): Product | undefined => byId.get(id);
export const getColor = (product: Product, colorId: string | null | undefined): ProductColor | undefined => product.colors.find((color) => color.id === colorId);
export const getOption = (product: Product, optionId: string | null | undefined): ProductOption | undefined => product.options.find((option) => option.id === optionId);

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return 'out-of-stock';
  return stock <= LOW_STOCK_THRESHOLD ? 'low-stock' : 'in-stock';
}

/** Sample units of one finish in one configuration. */
export const variantStock = (color: ProductColor, option?: ProductOption): number => (option?.soldOut ? 0 : color.stock);

export const isAvailable = (product: Product): boolean => product.colors.some((color) => color.stock > 0) && (product.options.length === 0 || product.options.some((option) => !option.soldOut));

/** The first finish that can be bought, falling back to the first one listed. */
export function defaultColor(product: Product): ProductColor {
  const color = product.colors.find((candidate) => candidate.stock > 0) ?? product.colors[0];
  if (!color) throw new Error(`Product ${product.slug} has no finish`);
  return color;
}

/** The first configuration that can be bought. Undefined for products that come in one configuration only. */
export const defaultOption = (product: Product): ProductOption | undefined => product.options.find((option) => !option.soldOut) ?? product.options[0];

/** The sample price of a configuration, and what it was before the demo discount. */
export const priceOf = (product: Product, option?: ProductOption): { price: number; originalPrice?: number } => ({
  price: product.price + (option?.extra ?? 0),
  ...(product.originalPrice !== undefined && { originalPrice: product.originalPrice + (option?.extra ?? 0) }),
});

/** Whole percent off the base configuration. Zero without a demo discount. */
export const discountPercent = (product: Product): number => (product.originalPrice === undefined ? 0 : Math.round((1 - product.price / product.originalPrice) * 100));

export const fullName = (product: Product): string => `${product.brand} ${product.name}`;

export const brands: string[] = [...new Set(products.map((product) => product.brand))].sort((a, b) => a.localeCompare(b));

/** Step of the price filter, in dollars. */
export const PRICE_STEP = 25;
/** Ends of the price filter: the cheapest and dearest product, rounded outwards to whole steps. */
export const priceBounds = {
  min: Math.floor(Math.min(...products.map((product) => product.price)) / PRICE_STEP) * PRICE_STEP,
  max: Math.ceil(Math.max(...products.map((product) => product.price)) / PRICE_STEP) * PRICE_STEP,
} as const;

/** Same type and category first, then the brand and shared keywords, then rating. Sold-out products are skipped. */
export function relatedProducts(product: Product, limit = 4): Product[] {
  const score = (candidate: Product) =>
    (candidate.type === product.type ? 4 : 0) +
    (candidate.category === product.category ? 4 : 0) +
    (candidate.brand === product.brand ? 2 : 0) +
    candidate.keywords.filter((keyword) => product.keywords.includes(keyword)).length;
  return products
    .filter((candidate) => candidate.id !== product.id && isAvailable(candidate))
    .map((candidate) => ({ candidate, score: score(candidate) }))
    .sort((a, b) => b.score - a.score || b.candidate.rating - a.candidate.rating)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

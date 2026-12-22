import { products } from '@/data/products';
import type { Product, ProductColor, StockStatus } from '@/types';

export const LOW_STOCK_THRESHOLD = 5;

const bySlug = new Map(products.map((product) => [product.slug, product]));
const byId = new Map(products.map((product) => [product.id, product]));

export const getProductBySlug = (slug: string | undefined): Product | undefined => (slug ? bySlug.get(slug) : undefined);
export const getProductById = (id: string): Product | undefined => byId.get(id);
export const getColor = (product: Product, colorId: string | null | undefined): ProductColor | undefined => product.colors.find((color) => color.id === colorId);

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return 'out-of-stock';
  return stock <= LOW_STOCK_THRESHOLD ? 'low-stock' : 'in-stock';
}

export const isAvailable = (product: Product): boolean => product.colors.some((color) => color.stock > 0);

/** The first colour that can be bought, falling back to the first colour listed. */
export function defaultColor(product: Product): ProductColor {
  const color = product.colors.find((candidate) => candidate.stock > 0) ?? product.colors[0];
  if (!color) throw new Error(`Product ${product.slug} has no colours`);
  return color;
}

export const brands: string[] = [...new Set(products.map((product) => product.brand))].sort();

/** Step of the price filter, in dollars. */
export const PRICE_STEP = 25;
/** Ends of the price filter: the cheapest and dearest product, rounded outwards to whole steps. */
export const priceBounds = {
  min: Math.floor(Math.min(...products.map((product) => product.price)) / PRICE_STEP) * PRICE_STEP,
  max: Math.ceil(Math.max(...products.map((product) => product.price)) / PRICE_STEP) * PRICE_STEP,
} as const;

/** Same category first, then shared keywords, then rating. Sold-out products are skipped. */
export function relatedProducts(product: Product, limit = 4): Product[] {
  const score = (candidate: Product) =>
    (candidate.category === product.category ? 4 : 0) +
    (candidate.brand === product.brand ? 1 : 0) +
    candidate.keywords.filter((keyword) => product.keywords.includes(keyword)).length;
  return products
    .filter((candidate) => candidate.id !== product.id && isAvailable(candidate))
    .map((candidate) => ({ candidate, score: score(candidate) }))
    .sort((a, b) => b.score - a.score || b.candidate.rating - a.candidate.rating)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

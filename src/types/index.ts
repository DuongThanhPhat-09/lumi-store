export const CATEGORY_IDS = ['audio', 'smartphones', 'computing', 'wearables', 'accessories', 'smart-home'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
  imageAlt: string;
}

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  /** Units available for this colour. Zero means the variant is sold out. */
  stock: number;
}

export interface Specification {
  label: string;
  value: string;
}

export interface ProductView {
  /** What the camera sees. Used to compose alt text. */
  description: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  /** Plain-language product type, e.g. "Over-ear headphones". */
  type: string;
  /** Whole US dollars. */
  price: number;
  originalPrice?: number;
  shortDescription: string;
  description: string;
  views: ProductView[];
  rating: number;
  reviewCount: number;
  colors: ProductColor[];
  specifications: Specification[];
  /** Lower-case terms used by search and the Smart Product Finder. */
  keywords: string[];
  /** ISO date used for "Newest" sorting. */
  addedAt: string;
  featured: boolean;
  bestSeller: boolean;
}

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

/** Only identifiers and quantity are persisted. Prices always come from the catalogue. */
export interface CartItem {
  productId: string;
  colorId: string;
  quantity: number;
}

export interface CartLine extends CartItem {
  key: string;
  product: Product;
  color: ProductColor;
  lineTotal: number;
}

export type DeliveryMethodId = 'standard' | 'express';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
}

export interface DemoOrder {
  reference: string;
  lines: CartLine[];
  totals: CartTotals;
  delivery: DeliveryMethodId;
}

export const CATEGORY_IDS = ['smartphones', 'computers', 'tablets', 'audio', 'wearables', 'cameras', 'gaming', 'accessories'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  /** The product whose photo stands for the category. */
  coverSlug: string;
}

export interface ProductColor {
  id: string;
  /** The manufacturer's name for the finish. */
  name: string;
  hex: string;
  /** Sample units for this finish. Zero means it is sold out in the demo. */
  stock: number;
}

/** One value of the product's configuration, such as 256 GB. */
export interface ProductOption {
  id: string;
  name: string;
  /** Added to the sample price of the base configuration. */
  extra: number;
  /** Sold out in the demo, whatever the finish. */
  soldOut?: boolean;
}

export interface Specification {
  label: string;
  value: string;
}

export interface ProductImage {
  /** File name without its size: `/images/products/<slug>/<id>-<width>.webp`. */
  id: string;
  /** What the photo shows. */
  alt: string;
  /** The finish in the photo, when it is one of the finishes on offer. */
  colorId?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  /** Plain-language product type, e.g. "Over-ear headphones". */
  type: string;
  /** Sample price of the base configuration in whole US dollars. Not a manufacturer or live price. */
  price: number;
  /** Sample price before the demo discount. */
  originalPrice?: number;
  shortDescription: string;
  description: string;
  /** Empty when no licensed photo of this exact model was found. The store then shows a labeled placeholder. */
  images: ProductImage[];
  /** Synthetic sample data, like the review count. */
  rating: number;
  reviewCount: number;
  colors: ProductColor[];
  /** What the options change, e.g. "Storage". */
  optionLabel?: string;
  options: ProductOption[];
  specifications: Specification[];
  /** Page the specifications were checked against. */
  specSource: string;
  /** Lower-case terms used by search and the Smart Product Finder. */
  keywords: string[];
  /** ISO date of the model's release. Used for "Newest" sorting. */
  addedAt: string;
  featured: boolean;
  bestSeller: boolean;
}

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

/** What makes one cart line different from another. `optionId` is empty for products without a configuration. */
export interface VariantRef {
  productId: string;
  colorId: string;
  optionId: string;
}

/** Only identifiers and quantity are persisted. Prices always come from the catalog. */
export interface CartItem extends VariantRef {
  quantity: number;
}

export interface CartLine extends CartItem {
  key: string;
  product: Product;
  color: ProductColor;
  option?: ProductOption;
  unitPrice: number;
  lineTotal: number;
}

export type DeliveryMethodId = 'standard' | 'express';
export type PaymentMethodId = 'card' | 'cod' | 'bank';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  /** Whole dollars taken off the subtotal by a demo code. Never more than the subtotal. */
  discount: number;
  /** The code behind the discount or the free shipping, if one applies. */
  coupon: string | null;
  shipping: number;
  total: number;
}

export const ORDER_STATUSES = ['placed', 'processing', 'shipped', 'delivered'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** What a demo order remembers about a line. A copy, so the history stays right when the catalog changes. */
export interface OrderLine extends CartItem {
  name: string;
  variant: string;
  unitPrice: number;
}

/** Kept on this device. It never holds a name, contact details, an address or anything about a payment beyond the chosen method. */
export interface DemoOrder {
  reference: string;
  /** ISO date and time. */
  placedAt: string;
  lines: OrderLine[];
  totals: CartTotals;
  delivery: DeliveryMethodId;
  payment: PaymentMethodId;
  /** Moved by hand from the order page. Nothing is really shipped. */
  status: OrderStatus;
}

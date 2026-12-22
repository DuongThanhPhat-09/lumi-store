import type { CartItem, CartLine, CartTotals, DeliveryMethodId, VariantRef } from '@/types';
import { getColor, getOption, getProductById, priceOf, variantStock } from './catalog';
import { checkCoupon, couponDiscount } from './coupons';

export const MAX_PER_LINE = 10;
export const FREE_SHIPPING_THRESHOLD = 100;

export const DELIVERY_METHODS = [
  { id: 'standard', name: 'Standard Shipping', estimate: '3 to 5 business days', price: 8 },
  { id: 'express', name: 'Express Shipping', estimate: '1 to 2 business days', price: 24 },
] as const satisfies readonly { id: DeliveryMethodId; name: string; estimate: string; price: number }[];

export const deliveryMethod = (id: DeliveryMethodId) => DELIVERY_METHODS.find((method) => method.id === id) ?? DELIVERY_METHODS[0];

/** Demo policy: standard is free from $100, express is a flat rate, and an empty cart ships for nothing. */
export function shippingCost(subtotal: number, method: DeliveryMethodId = 'standard'): number {
  if (subtotal <= 0) return 0;
  if (method === 'standard' && subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return deliveryMethod(method).price;
}

export const lineKey = ({ productId, colorId, optionId }: VariantRef): string => [productId, colorId, optionId].filter(Boolean).join(':');

/** Looks a variant up in the catalog. Undefined when the product, finish or configuration does not exist. */
function resolve({ productId, colorId, optionId }: VariantRef) {
  const product = getProductById(productId);
  const color = product && getColor(product, colorId);
  if (!product || !color) return undefined;
  const option = getOption(product, optionId);
  // A configuration is needed exactly when the product has some.
  if (product.options.length > 0 ? !option : optionId !== '') return undefined;
  return { product, color, option };
}

/** The most of one variant a shopper can hold: whatever is in stock, up to the per-line limit. */
export function maxQuantity(variant: VariantRef): number {
  const found = resolve(variant);
  return found ? Math.min(variantStock(found.color, found.option), MAX_PER_LINE) : 0;
}

export function clampQuantity(quantity: number, max: number): number {
  if (!Number.isFinite(quantity) || max <= 0) return max <= 0 ? 0 : 1;
  return Math.min(Math.max(Math.trunc(quantity), 1), max);
}

/**
 * Turns anything read from storage into a valid cart: unknown products, finishes and configurations are dropped,
 * duplicates merged and quantities clamped to stock.
 */
export function sanitizeCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const merged = new Map<string, CartItem>();
  for (const entry of value as unknown[]) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { productId, colorId, optionId = '', quantity } = entry as Record<string, unknown>;
    if (typeof productId !== 'string' || typeof colorId !== 'string' || typeof optionId !== 'string' || typeof quantity !== 'number') continue;
    if (!Number.isFinite(quantity) || quantity < 1) continue;
    const variant = { productId, colorId, optionId };
    const max = maxQuantity(variant);
    if (max === 0) continue;
    const key = lineKey(variant);
    merged.set(key, { ...variant, quantity: clampQuantity(quantity + (merged.get(key)?.quantity ?? 0), max) });
  }
  return [...merged.values()];
}

/** Joins stored identifiers with live catalog data. */
export function resolveLines(items: readonly CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const found = resolve(item);
    if (!found) return [];
    const unitPrice = priceOf(found.product, found.option).price;
    return [{ ...item, ...found, key: lineKey(item), unitPrice, lineTotal: unitPrice * item.quantity }];
  });
}

/** "Black Titanium, 256 GB" */
export const variantName = ({ color, option }: Pick<CartLine, 'color' | 'option'>): string => (option ? `${color.name}, ${option.name}` : color.name);

/**
 * The free shipping threshold looks at the subtotal before a discount, so a code never makes delivery dearer.
 * A code that no longer applies, for example after removing a product, is ignored here and explained in the cart.
 */
export function calculateTotals(lines: readonly Pick<CartLine, 'lineTotal' | 'quantity'>[], method: DeliveryMethodId = 'standard', code: string | null = null): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const check = code && subtotal > 0 ? checkCoupon(code, subtotal) : null;
  const coupon = check?.ok ? check.coupon : null;
  const discount = coupon ? couponDiscount(coupon, subtotal) : 0;
  const shipping = coupon?.freeShipping ? 0 : shippingCost(subtotal, method);
  return { itemCount: lines.reduce((sum, line) => sum + line.quantity, 0), subtotal, discount, coupon: coupon?.code ?? null, shipping, total: subtotal - discount + shipping };
}

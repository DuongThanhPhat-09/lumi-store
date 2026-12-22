import type { CartItem, CartLine, CartTotals, DeliveryMethodId } from '@/types';
import { getColor, getProductById } from './catalog';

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

export const lineKey = (productId: string, colorId: string): string => `${productId}:${colorId}`;

/** The most of one variant a shopper can hold: whatever is in stock, up to the per-line limit. */
export function maxQuantity(productId: string, colorId: string): number {
  const product = getProductById(productId);
  const color = product && getColor(product, colorId);
  return color ? Math.min(color.stock, MAX_PER_LINE) : 0;
}

export function clampQuantity(quantity: number, max: number): number {
  if (!Number.isFinite(quantity) || max <= 0) return max <= 0 ? 0 : 1;
  return Math.min(Math.max(Math.trunc(quantity), 1), max);
}

/**
 * Turns anything read from storage into a valid cart: unknown products and colours are dropped,
 * duplicates merged and quantities clamped to stock.
 */
export function sanitizeCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const merged = new Map<string, CartItem>();
  for (const entry of value as unknown[]) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { productId, colorId, quantity } = entry as Record<string, unknown>;
    if (typeof productId !== 'string' || typeof colorId !== 'string' || typeof quantity !== 'number') continue;
    if (!Number.isFinite(quantity) || quantity < 1) continue;
    const max = maxQuantity(productId, colorId);
    if (max === 0) continue;
    const key = lineKey(productId, colorId);
    merged.set(key, { productId, colorId, quantity: clampQuantity(quantity + (merged.get(key)?.quantity ?? 0), max) });
  }
  return [...merged.values()];
}

/** Joins stored identifiers with live catalogue data. */
export function resolveLines(items: readonly CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = getProductById(item.productId);
    const color = product && getColor(product, item.colorId);
    if (!product || !color) return [];
    return [{ ...item, key: lineKey(item.productId, item.colorId), product, color, lineTotal: product.price * item.quantity }];
  });
}

export function calculateTotals(lines: readonly CartLine[], method: DeliveryMethodId = 'standard'): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingCost(subtotal, method);
  return { itemCount: lines.reduce((sum, line) => sum + line.quantity, 0), subtotal, shipping, total: subtotal + shipping };
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { clampQuantity, lineKey, maxQuantity, sanitizeCart } from '@/lib/cart';
import { findCoupon } from '@/lib/coupons';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import type { CartItem, VariantRef } from '@/types';
import { safeStorage } from './safe-storage';

export type AddResult = { status: 'added' | 'limited'; added: number; quantity: number } | { status: 'unavailable' | 'at-limit' };

interface CartState {
  items: CartItem[];
  /** Demo code. Whether it applies is worked out from the cart each time. */
  coupon: string | null;
  add: (variant: VariantRef, quantity?: number) => AddResult;
  setQuantity: (variant: VariantRef, quantity: number) => void;
  remove: (variant: VariantRef) => void;
  setCoupon: (code: string | null) => void;
  clear: () => void;
}

/** Upper bound for a single request, applied before stock limits. */
const MAX_REQUEST = 99;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      add: ({ productId, colorId, optionId }, quantity = 1) => {
        const variant = { productId, colorId, optionId };
        const max = maxQuantity(variant);
        if (max === 0) return { status: 'unavailable' };
        const key = lineKey(variant);
        const current = get().items.find((item) => lineKey(item) === key)?.quantity ?? 0;
        if (current >= max) return { status: 'at-limit' };
        const requested = clampQuantity(quantity, MAX_REQUEST);
        const next = Math.min(current + requested, max);
        set(({ items }) => ({
          items: current > 0 ? items.map((item) => (lineKey(item) === key ? { ...item, quantity: next } : item)) : [...items, { ...variant, quantity: next }],
        }));
        return { status: next - current < requested ? 'limited' : 'added', added: next - current, quantity: next };
      },
      setQuantity: (variant, quantity) => {
        const key = lineKey(variant);
        const next = clampQuantity(quantity, maxQuantity(variant));
        set(({ items }) => ({ items: next === 0 ? items.filter((item) => lineKey(item) !== key) : items.map((item) => (lineKey(item) === key ? { ...item, quantity: next } : item)) }));
      },
      remove: (variant) => {
        const key = lineKey(variant);
        set(({ items }) => ({ items: items.filter((item) => lineKey(item) !== key) }));
      },
      setCoupon: (code) => {
        set({ coupon: findCoupon(code)?.code ?? null });
      },
      clear: () => {
        set({ items: [], coupon: null });
      },
    }),
    {
      name: STORAGE_KEYS.cart,
      version: 1,
      storage: safeStorage(),
      partialize: ({ items, coupon }) => ({ items, coupon }),
      // Storage is user-editable, so everything read back is validated against the catalog.
      merge: (persisted, current) => {
        const { items, coupon } = (persisted ?? {}) as { items?: unknown; coupon?: unknown };
        return { ...current, items: sanitizeCart(items), coupon: typeof coupon === 'string' ? (findCoupon(coupon)?.code ?? null) : null };
      },
    },
  ),
);

export const selectCartCount = (state: CartState): number => state.items.reduce((sum, item) => sum + item.quantity, 0);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { clampQuantity, lineKey, maxQuantity, sanitizeCart } from '@/lib/cart';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import type { CartItem } from '@/types';
import { safeStorage } from './safe-storage';

export type AddResult = { status: 'added' | 'limited'; added: number; quantity: number } | { status: 'unavailable' | 'at-limit' };

interface CartState {
  items: CartItem[];
  add: (productId: string, colorId: string, quantity?: number) => AddResult;
  setQuantity: (productId: string, colorId: string, quantity: number) => void;
  remove: (productId: string, colorId: string) => void;
  clear: () => void;
}

/** Upper bound for a single request, applied before stock limits. */
const MAX_REQUEST = 99;

const keyOf = (item: CartItem) => lineKey(item.productId, item.colorId);

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (productId, colorId, quantity = 1) => {
        const max = maxQuantity(productId, colorId);
        if (max === 0) return { status: 'unavailable' };
        const key = lineKey(productId, colorId);
        const current = get().items.find((item) => keyOf(item) === key)?.quantity ?? 0;
        if (current >= max) return { status: 'at-limit' };
        const requested = clampQuantity(quantity, MAX_REQUEST);
        const next = Math.min(current + requested, max);
        set(({ items }) => ({
          items: current > 0 ? items.map((item) => (keyOf(item) === key ? { ...item, quantity: next } : item)) : [...items, { productId, colorId, quantity: next }],
        }));
        return { status: next - current < requested ? 'limited' : 'added', added: next - current, quantity: next };
      },
      setQuantity: (productId, colorId, quantity) => {
        const key = lineKey(productId, colorId);
        const next = clampQuantity(quantity, maxQuantity(productId, colorId));
        set(({ items }) => ({ items: next === 0 ? items.filter((item) => keyOf(item) !== key) : items.map((item) => (keyOf(item) === key ? { ...item, quantity: next } : item)) }));
      },
      remove: (productId, colorId) => {
        const key = lineKey(productId, colorId);
        set(({ items }) => ({ items: items.filter((item) => keyOf(item) !== key) }));
      },
      clear: () => {
        set({ items: [] });
      },
    }),
    {
      name: STORAGE_KEYS.cart,
      version: 1,
      storage: safeStorage(),
      partialize: ({ items }) => ({ items }),
      // Storage is user-editable, so everything read back is validated against the catalogue.
      merge: (persisted, current) => ({ ...current, items: sanitizeCart((persisted as { items?: unknown } | undefined)?.items) }),
    },
  ),
);

export const selectCartCount = (state: CartState): number => state.items.reduce((sum, item) => sum + item.quantity, 0);

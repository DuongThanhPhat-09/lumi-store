import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getProductById } from '@/lib/catalog';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { safeStorage } from './safe-storage';

interface WishlistState {
  productIds: string[];
  /** Returns true when the product is in the wishlist afterwards. */
  toggle: (productId: string) => boolean;
  remove: (productId: string) => void;
}

export function sanitizeWishlist(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set((value as unknown[]).filter((id): id is string => typeof id === 'string' && getProductById(id) !== undefined))];
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggle: (productId) => {
        const { productIds } = get();
        if (productIds.includes(productId)) {
          set({ productIds: productIds.filter((id) => id !== productId) });
          return false;
        }
        if (!getProductById(productId)) return false;
        set({ productIds: [...productIds, productId] });
        return true;
      },
      remove: (productId) => {
        set(({ productIds }) => ({ productIds: productIds.filter((id) => id !== productId) }));
      },
    }),
    {
      name: STORAGE_KEYS.wishlist,
      version: 1,
      storage: safeStorage(),
      partialize: ({ productIds }) => ({ productIds }),
      merge: (persisted, current) => ({ ...current, productIds: sanitizeWishlist((persisted as { productIds?: unknown } | undefined)?.productIds) }),
    },
  ),
);

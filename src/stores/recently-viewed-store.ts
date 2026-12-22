import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { safeStorage } from './safe-storage';
import { sanitizeWishlist as knownProductIds } from './wishlist-store';

const LIMIT = 12;

interface RecentlyViewedState {
  /** Newest first. */
  productIds: string[];
  view: (productId: string) => void;
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      productIds: [],
      view: (productId) => {
        const { productIds } = get();
        if (productIds[0] === productId) return;
        set({ productIds: [productId, ...productIds.filter((id) => id !== productId)].slice(0, LIMIT) });
      },
      clear: () => {
        set({ productIds: [] });
      },
    }),
    {
      name: STORAGE_KEYS.recentlyViewed,
      version: 1,
      storage: safeStorage(),
      partialize: ({ productIds }) => ({ productIds }),
      merge: (persisted, current) => ({ ...current, productIds: knownProductIds((persisted as { productIds?: unknown } | undefined)?.productIds).slice(0, LIMIT) }),
    },
  ),
);

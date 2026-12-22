import { STORAGE_KEYS } from '@/lib/storage-keys';
import { useAccountStore } from './account-store';
import { useCartStore } from './cart-store';
import { useOrderStore } from './order-store';
import { useRecentlyViewedStore } from './recently-viewed-store';
import { useReviewStore } from './review-store';
import { useWishlistStore } from './wishlist-store';

const stores = [
  [STORAGE_KEYS.cart, useCartStore],
  [STORAGE_KEYS.wishlist, useWishlistStore],
  [STORAGE_KEYS.orders, useOrderStore],
  [STORAGE_KEYS.account, useAccountStore],
  [STORAGE_KEYS.recentlyViewed, useRecentlyViewedStore],
  [STORAGE_KEYS.reviews, useReviewStore],
] as const;

/**
 * Follows changes made in other tabs, so this one never saves an outdated cart or order list over them.
 * Reading does not write back, otherwise two tabs could keep answering each other.
 */
export function syncTabs() {
  window.addEventListener('storage', ({ key }) => {
    // The key is null when all storage was cleared.
    for (const [name, store] of stores) if (key === null || key === name) void store.persist.rehydrate();
  });
}

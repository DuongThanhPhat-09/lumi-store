import { STORAGE_KEYS } from '@/lib/storage-keys';
import { useCartStore } from './cart-store';
import { useWishlistStore } from './wishlist-store';

/**
 * Follows changes made in other tabs, so this one never saves an outdated cart or wishlist over them.
 * Reading does not write back, otherwise two tabs could keep answering each other.
 */
export function syncTabs() {
  window.addEventListener('storage', ({ key }) => {
    // The key is null when all storage was cleared.
    if (key === null || key === STORAGE_KEYS.cart) void useCartStore.persist.rehydrate();
    if (key === null || key === STORAGE_KEYS.wishlist) void useWishlistStore.persist.rehydrate();
  });
}

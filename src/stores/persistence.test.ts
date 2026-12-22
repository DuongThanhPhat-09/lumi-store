import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { useCartStore } from './cart-store';
import { syncTabs } from './sync-tabs';
import { useWishlistStore } from './wishlist-store';

const cart = () => useCartStore.getState().items;
const wishlist = () => useWishlistStore.getState().productIds;
const otherTabCart = [{ productId: 'aud-01', colorId: 'sand', quantity: 2 }];

/** What another tab does: change the storage, which sends an event to every tab but its own. */
function changeElsewhere(key: string | null, state?: object) {
  if (key === null) localStorage.clear();
  else localStorage.setItem(key, JSON.stringify({ state, version: 1 }));
  window.dispatchEvent(new StorageEvent('storage', { key }));
}

syncTabs();
beforeEach(() => {
  useCartStore.setState({ items: [] });
  useWishlistStore.setState({ productIds: [] });
});

describe('changes from another tab', () => {
  it('appear here, so the next change adds to them', () => {
    changeElsewhere(STORAGE_KEYS.cart, { items: otherTabCart });
    changeElsewhere(STORAGE_KEYS.wishlist, { productIds: ['hom-01'] });
    useCartStore.getState().add('aud-01', 'graphite');
    useWishlistStore.getState().toggle('aud-01');
    expect(cart()).toEqual([...otherTabCart, { productId: 'aud-01', colorId: 'graphite', quantity: 1 }]);
    expect(wishlist()).toEqual(['hom-01', 'aud-01']);
  });

  it('empty both lists when all storage is cleared', () => {
    useCartStore.getState().add('aud-01', 'sand');
    useWishlistStore.getState().toggle('aud-01');
    changeElsewhere(null);
    expect(cart()).toEqual([]);
    expect(wishlist()).toEqual([]);
  });

  it('are only read, never written back', () => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({ state: { items: otherTabCart }, version: 1 }));
    const write = vi.spyOn(Storage.prototype, 'setItem');
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.cart }));
    expect(cart()).toEqual(otherTabCart);
    expect(write).not.toHaveBeenCalled();
  });

  it('leave the cart alone when they are about something else', () => {
    useCartStore.getState().add('aud-01', 'sand');
    const before = cart();
    changeElsewhere('another-app', {});
    expect(cart()).toBe(before);
  });
});

describe('full storage', () => {
  it('still adds to the cart and the wishlist', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    expect(useCartStore.getState().add('aud-01', 'sand')).toEqual({ status: 'added', added: 1, quantity: 1 });
    expect(useWishlistStore.getState().toggle('aud-01')).toBe(true);
    expect(cart()).toHaveLength(1);
    expect(wishlist()).toEqual(['aud-01']);
  });
});

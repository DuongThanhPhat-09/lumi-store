import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { sanitizeWishlist, useWishlistStore } from './wishlist-store';

const wishlist = () => useWishlistStore.getState();

beforeEach(() => {
  useWishlistStore.setState({ productIds: [] });
});

describe('wishlist', () => {
  it('toggles a product on and off', () => {
    expect(wishlist().toggle('homepod-mini')).toBe(true);
    expect(wishlist().productIds).toEqual(['homepod-mini']);
    expect(wishlist().toggle('homepod-mini')).toBe(false);
    expect(wishlist().productIds).toEqual([]);
  });

  it('removes one product and leaves the rest', () => {
    wishlist().toggle('homepod-mini');
    wishlist().toggle('airtag');
    wishlist().remove('homepod-mini');
    expect(wishlist().productIds).toEqual(['airtag']);
  });

  it('ignores products that do not exist', () => {
    expect(wishlist().toggle('nope')).toBe(false);
    expect(wishlist().productIds).toEqual([]);
  });

  it('is saved and restored', async () => {
    wishlist().toggle('homepod-mini');
    const saved = localStorage.getItem(STORAGE_KEYS.wishlist) ?? '';
    expect(saved).toContain('homepod-mini');
    useWishlistStore.setState({ productIds: [] });
    localStorage.setItem(STORAGE_KEYS.wishlist, saved);
    await useWishlistStore.persist.rehydrate();
    expect(wishlist().productIds).toEqual(['homepod-mini']);
  });

  it('cleans up saved data', () => {
    expect(sanitizeWishlist(['homepod-mini', 'homepod-mini', 'gone', 7, null])).toEqual(['homepod-mini']);
    expect(sanitizeWishlist('homepod-mini')).toEqual([]);
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { sanitizeWishlist, useWishlistStore } from './wishlist-store';

const wishlist = () => useWishlistStore.getState();

beforeEach(() => {
  useWishlistStore.setState({ productIds: [] });
});

describe('wishlist', () => {
  it('toggles a product on and off', () => {
    expect(wishlist().toggle('aud-01')).toBe(true);
    expect(wishlist().productIds).toEqual(['aud-01']);
    expect(wishlist().toggle('aud-01')).toBe(false);
    expect(wishlist().productIds).toEqual([]);
  });

  it('removes one product and leaves the rest', () => {
    wishlist().toggle('aud-01');
    wishlist().toggle('hom-01');
    wishlist().remove('aud-01');
    expect(wishlist().productIds).toEqual(['hom-01']);
  });

  it('ignores products that do not exist', () => {
    expect(wishlist().toggle('nope')).toBe(false);
    expect(wishlist().productIds).toEqual([]);
  });

  it('is saved and restored', async () => {
    wishlist().toggle('aud-01');
    const saved = localStorage.getItem(STORAGE_KEYS.wishlist) ?? '';
    expect(saved).toContain('aud-01');
    useWishlistStore.setState({ productIds: [] });
    localStorage.setItem(STORAGE_KEYS.wishlist, saved);
    await useWishlistStore.persist.rehydrate();
    expect(wishlist().productIds).toEqual(['aud-01']);
  });

  it('cleans up saved data', () => {
    expect(sanitizeWishlist(['aud-01', 'aud-01', 'gone', 7, null])).toEqual(['aud-01']);
    expect(sanitizeWishlist('aud-01')).toEqual([]);
  });
});

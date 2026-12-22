import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { selectCartCount, useCartStore } from './cart-store';

const cart = () => useCartStore.getState();
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) ?? 'null') as { state: Record<string, unknown> } | null;

beforeEach(() => {
  cart().clear();
});

describe('cart', () => {
  it('merges the same variant and keeps different colors apart', () => {
    cart().add('aud-01', 'sand');
    cart().add('aud-01', 'sand', 2);
    cart().add('aud-01', 'graphite');
    expect(cart().items).toEqual([
      { productId: 'aud-01', colorId: 'sand', quantity: 3 },
      { productId: 'aud-01', colorId: 'graphite', quantity: 1 },
    ]);
    expect(selectCartCount(cart())).toBe(4);
  });

  it('never exceeds stock and says so', () => {
    expect(cart().add('aud-01', 'indigo', 5)).toEqual({ status: 'limited', added: 3, quantity: 3 });
    expect(cart().add('aud-01', 'indigo')).toEqual({ status: 'at-limit' });
    expect(selectCartCount(cart())).toBe(3);
  });

  it('refuses sold-out and unknown variants', () => {
    expect(cart().add('aud-02', 'clay')).toEqual({ status: 'unavailable' });
    expect(cart().add('nope', 'sand')).toEqual({ status: 'unavailable' });
    expect(cart().items).toEqual([]);
  });

  it('updates, clamps and removes a line', () => {
    cart().add('aud-01', 'sand');
    cart().setQuantity('aud-01', 'sand', 4);
    expect(cart().items[0]?.quantity).toBe(4);
    cart().setQuantity('aud-01', 'sand', 500);
    expect(cart().items[0]?.quantity).toBe(9);
    cart().setQuantity('aud-01', 'sand', -2);
    expect(cart().items[0]?.quantity).toBe(1);
    cart().remove('aud-01', 'sand');
    expect(cart().items).toEqual([]);
  });
});

describe('cart persistence', () => {
  it('stores identifiers and quantities, never prices', () => {
    cart().add('aud-01', 'sand', 2);
    expect(stored()?.state).toEqual({ items: [{ productId: 'aud-01', colorId: 'sand', quantity: 2 }] });
  });

  it('restores a saved cart', async () => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({ state: { items: [{ productId: 'aud-01', colorId: 'sand', quantity: 2 }] }, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(selectCartCount(cart())).toBe(2);
  });

  it('repairs a tampered cart', async () => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({ state: { items: [{ productId: 'aud-01', colorId: 'sand', quantity: 9999 }, { productId: 'fake', colorId: 'x', quantity: 1 }] }, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(cart().items).toEqual([{ productId: 'aud-01', colorId: 'sand', quantity: 9 }]);
  });

  it.each(['{not json', 'null', '{"state":null,"version":1}', '{"state":{"items":"x"},"version":1}'])('survives unreadable storage: %s', async (value) => {
    localStorage.setItem(STORAGE_KEYS.cart, value);
    await useCartStore.persist.rehydrate();
    expect(cart().items).toEqual([]);
    expect(cart().add('aud-01', 'sand')).toMatchObject({ status: 'added' });
  });
});

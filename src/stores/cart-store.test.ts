import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { selectCartCount, useCartStore } from './cart-store';

const cart = () => useCartStore.getState();
/** HomePod mini: white 14, orange 9 and space gray 3 in stock. */
const mini = (colorId: string) => ({ productId: 'homepod-mini', colorId, optionId: '' });
const phone = (optionId: string) => ({ productId: 'iphone-16-pro', colorId: 'white-titanium', optionId });
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) ?? 'null') as { state: Record<string, unknown> } | null;

beforeEach(() => {
  cart().clear();
});

describe('cart', () => {
  it('merges the same variant and keeps different colors apart', () => {
    cart().add(mini('orange'));
    cart().add(mini('orange'), 2);
    cart().add(mini('white'));
    expect(cart().items).toEqual([
      { ...mini('orange'), quantity: 3 },
      { ...mini('white'), quantity: 1 },
    ]);
    expect(selectCartCount(cart())).toBe(4);
  });

  it('never exceeds stock and says so', () => {
    expect(cart().add(mini('space-gray'), 5)).toEqual({ status: 'limited', added: 3, quantity: 3 });
    expect(cart().add(mini('space-gray'))).toEqual({ status: 'at-limit' });
    expect(selectCartCount(cart())).toBe(3);
  });

  it('refuses sold-out and unknown variants', () => {
    expect(cart().add({ productId: 'fujifilm-x100v', colorId: 'silver', optionId: '' })).toEqual({ status: 'unavailable' });
    expect(cart().add({ productId: 'nope', colorId: 'orange', optionId: '' })).toEqual({ status: 'unavailable' });
    expect(cart().items).toEqual([]);
  });

  it('keeps storage sizes apart and refuses a missing, unknown or sold-out one', () => {
    cart().add(phone('128-gb'));
    cart().add(phone('256-gb'));
    expect(cart().items).toEqual([
      { ...phone('128-gb'), quantity: 1 },
      { ...phone('256-gb'), quantity: 1 },
    ]);
    for (const optionId of ['', '64-gb', '1-tb']) expect(cart().add(phone(optionId))).toEqual({ status: 'unavailable' });
    expect(selectCartCount(cart())).toBe(2);
  });

  it('accepts demo codes only, and forgets the code with the cart', () => {
    cart().setCoupon('lumi 10');
    expect(cart().coupon).toBe('LUMI10');
    cart().setCoupon('FREEMONEY');
    expect(cart().coupon).toBeNull();
    cart().setCoupon('FREESHIP');
    cart().clear();
    expect(cart().coupon).toBeNull();
  });

  it('updates, clamps and removes a line', () => {
    cart().add(mini('orange'));
    cart().setQuantity(mini('orange'), 4);
    expect(cart().items[0]?.quantity).toBe(4);
    cart().setQuantity(mini('orange'), 500);
    expect(cart().items[0]?.quantity).toBe(9);
    cart().setQuantity(mini('orange'), -2);
    expect(cart().items[0]?.quantity).toBe(1);
    cart().remove(mini('orange'));
    expect(cart().items).toEqual([]);
  });
});

describe('cart persistence', () => {
  it('stores identifiers and quantities, never prices', () => {
    cart().add(mini('orange'), 2);
    expect(stored()?.state).toEqual({ items: [{ ...mini('orange'), quantity: 2 }], coupon: null });
  });

  it('restores a saved cart', async () => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({ state: { items: [{ ...mini('orange'), quantity: 2 }] }, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(selectCartCount(cart())).toBe(2);
  });

  it('repairs a tampered cart', async () => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({ state: { items: [{ ...mini('orange'), quantity: 9999 }, { productId: 'fake', colorId: 'x', quantity: 1 }] }, version: 1 }));
    await useCartStore.persist.rehydrate();
    expect(cart().items).toEqual([{ ...mini('orange'), quantity: 9 }]);
  });

  it('restores a demo code and drops an unknown one', async () => {
    for (const [saved, restored] of [['WELCOME15', 'WELCOME15'], ['HACKED', null], [15, null]] as const) {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({ state: { items: [], coupon: saved }, version: 1 }));
      await useCartStore.persist.rehydrate();
      expect(cart().coupon).toBe(restored);
    }
  });

  it.each(['{not json', 'null', '{"state":null,"version":1}', '{"state":{"items":"x"},"version":1}'])('survives unreadable storage: %s', async (value) => {
    localStorage.setItem(STORAGE_KEYS.cart, value);
    await useCartStore.persist.rehydrate();
    expect(cart().items).toEqual([]);
    expect(cart().add(mini('orange'))).toMatchObject({ status: 'added' });
  });
});

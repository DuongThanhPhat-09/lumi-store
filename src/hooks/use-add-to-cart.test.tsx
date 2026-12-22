import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { MAX_PER_LINE } from '@/lib/cart';
import { useCartStore } from '@/stores/cart-store';
import { useUiStore } from '@/stores/ui-store';
import { useAddToCart } from './use-add-to-cart';

function variant(test: (stock: number) => boolean) {
  for (const product of products.filter((candidate) => candidate.options.length === 0)) for (const color of product.colors) if (test(color.stock)) return { product, color, name: `${product.name} in ${color.name}` };
  throw new Error('The catalog has no variant for this test');
}
const scarce = variant((stock) => stock > 0 && stock < MAX_PER_LINE);
const plenty = variant((stock) => stock > MAX_PER_LINE);

const message = () => useUiStore.getState().toast?.message;
const adder = () => renderHook(() => useAddToCart()).result.current;

beforeEach(() => {
  useCartStore.getState().clear();
  useUiStore.setState({ overlay: null, toast: null });
});

describe('what the shopper is told about limits', () => {
  it('names the stock when that is what ran out', () => {
    const { product, color, name } = scarce;
    adder()(product, color, { quantity: 50 });
    expect(message()).toBe(`Added ${color.stock} of ${name}, which is all that is left`);
    adder()(product, color);
    expect(message()).toBe(`You already have all that is left of ${name}`);
  });

  it('names the limit per order when there is more in stock', () => {
    const { product, color, name } = plenty;
    adder()(product, color, { quantity: 50 });
    expect(message()).toBe(`Added ${MAX_PER_LINE} of ${name}. The limit is ${MAX_PER_LINE} per order`);
    adder()(product, color);
    expect(message()).toBe(`You already have ${MAX_PER_LINE} of ${name}, the limit per order`);
  });

  it('opens the cart at the limit when asked to, instead of a message behind the dialog', () => {
    const { product, color } = scarce;
    useCartStore.getState().add({ productId: product.id, colorId: color.id, optionId: '' }, color.stock);
    expect(adder()(product, color, { openCart: true })).toBe(false);
    expect(useUiStore.getState()).toMatchObject({ overlay: 'cart', toast: null });
  });
});

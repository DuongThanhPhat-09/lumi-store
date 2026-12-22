import { screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { isAvailable } from '@/lib/catalog';
import { useCartStore } from '@/stores/cart-store';
import { useUiStore } from '@/stores/ui-store';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';

function pick(test: (product: Product) => boolean): Product {
  const product = products.find((candidate) => isAvailable(candidate) && test(candidate));
  if (!product) throw new Error('The catalog has no product for this test');
  return product;
}
const show = (product: Product) =>
  render(
    <MemoryRouter>
      <ProductCard product={product} />
    </MemoryRouter>,
  );

beforeEach(() => {
  useCartStore.getState().clear();
  useUiStore.setState({ overlay: null, quickAdd: null, toast: null });
});

describe('quick add from a product card', () => {
  it('asks for a color instead of choosing one', async () => {
    const product = pick((candidate) => candidate.colors.length > 1);
    show(product);
    await userEvent.click(screen.getByRole('button', { name: `Quick add ${product.brand} ${product.name}` }));
    expect(useCartStore.getState().items).toEqual([]);
    expect(useUiStore.getState()).toMatchObject({ overlay: 'quick-add', quickAdd: { productId: product.id } });
  });

  it('adds a product with a single color straight away', async () => {
    const product = pick((candidate) => candidate.colors.length === 1 && candidate.options.length === 0);
    show(product);
    await userEvent.click(screen.getByRole('button', { name: `Add to cart: ${product.brand} ${product.name}` }));
    expect(useCartStore.getState().items).toEqual([{ productId: product.id, colorId: product.colors[0]?.id, optionId: '', quantity: 1 }]);
    expect(useUiStore.getState().toast?.action?.to).toBe('/cart');
  });

  it('is not offered when every color is sold out', () => {
    const product = products.find((candidate) => !isAvailable(candidate));
    if (!product) throw new Error('The catalog has no sold-out product');
    show(product);
    expect(screen.queryByRole('button', { name: /quick add|add to cart/i })).not.toBeInTheDocument();
    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });
});

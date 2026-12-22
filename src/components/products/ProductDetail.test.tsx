import { screen, within } from '@testing-library/dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LazyMotion } from 'motion/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '@/stores/cart-store';
import ProductPage from '@/pages/ProductPage';

function open(path: string) {
  const router = createMemoryRouter([{ path: '/product/:slug', element: <ProductPage /> }], { initialEntries: [path] });
  render(
    <LazyMotion features={() => import('@/app/motion-features').then((module) => module.default)} strict>
      <RouterProvider router={router} />
    </LazyMotion>,
  );
  return router;
}
const addButton = () => screen.getByRole('button', { name: /add to cart/i });
const quantity = () => within(screen.getByRole('group', { name: /quantity/i })).getByRole('status');

beforeEach(() => {
  useCartStore.getState().clear();
});

describe('product gallery', () => {
  it('keeps the previous image in place until the next one has loaded', async () => {
    open('/product/arc-one-headphones');
    await userEvent.click(screen.getByRole('button', { name: /^Show image 2 of 3/ }));
    const main = screen.getByRole('button', { name: 'Zoom image 2 of 3' }).parentElement;
    const sources = [...(main?.querySelectorAll('img') ?? [])].map((image) => image.getAttribute('src'));
    expect(sources).toEqual([expect.stringContaining('graphite-1-'), expect.stringContaining('graphite-2-')]);
  });
});

describe('variant selection', () => {
  it('starts on the first color that is in stock', () => {
    open('/product/arc-one-headphones');
    expect(screen.getByRole('radio', { name: 'Graphite' })).toBeChecked();
  });

  it('changes the image and the address when a color is chosen', async () => {
    const router = open('/product/arc-one-headphones');
    await userEvent.click(screen.getByRole('radio', { name: 'Sand' }));
    expect(screen.getAllByRole('img', { name: /Arc One in Sand/ })[0]).toHaveAttribute('src', expect.stringContaining('/sand-1-'));
    expect(router.state.location.search).toBe('?color=sand');
  });

  it('opens a color from the address and falls back when it is unknown', () => {
    open('/product/arc-one-headphones?color=indigo');
    expect(screen.getByRole('radio', { name: 'Indigo' })).toBeChecked();
  });

  it('falls back to an available color when the address names one that does not exist', () => {
    open('/product/arc-one-headphones?color=plaid');
    expect(screen.getByRole('radio', { name: 'Graphite' })).toBeChecked();
  });

  it('caps the quantity at the stock of the selected color', async () => {
    open('/product/arc-one-headphones?color=indigo');
    const increase = screen.getByRole('button', { name: 'Increase quantity' });
    await userEvent.click(increase);
    await userEvent.click(increase);
    expect(quantity()).toHaveTextContent('3');
    expect(increase).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(increase);
    expect(quantity()).toHaveTextContent('3');
  });

  it('adds the selected color and quantity to the cart', async () => {
    open('/product/arc-one-headphones');
    await userEvent.click(screen.getByRole('radio', { name: 'Sand' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await userEvent.click(addButton());
    expect(useCartStore.getState().items).toEqual([{ productId: 'aud-01', colorId: 'sand', quantity: 2 }]);
  });

  it('blocks a sold-out color', async () => {
    open('/product/arc-lite-headphones');
    await userEvent.click(screen.getByRole('radio', { name: 'Clay, sold out' }));
    expect(screen.queryByRole('button', { name: /add to cart/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('explains when the product does not exist', () => {
    open('/product/not-a-product');
    expect(screen.getByRole('heading', { name: 'We could not find that product' })).toBeInTheDocument();
  });
});

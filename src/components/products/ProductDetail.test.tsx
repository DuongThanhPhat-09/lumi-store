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
const addButton = () => screen.getByRole('button', { name: /^add to cart$/i });
const quantity = () => within(screen.getByRole('group', { name: /quantity/i })).getByRole('status');

beforeEach(() => {
  useCartStore.getState().clear();
});

describe('product gallery', () => {
  it('keeps the previous image in place until the next one has loaded', async () => {
    open('/product/homepod-mini');
    await userEvent.click(screen.getByRole('button', { name: /^Show image 2 of 3/ }));
    const main = screen.getByRole('button', { name: 'Zoom image 2 of 3' }).parentElement;
    const sources = [...(main?.querySelectorAll('img') ?? [])].map((image) => image.getAttribute('src'));
    expect(sources).toEqual([expect.stringContaining('white-'), expect.stringContaining('orange-')]);
  });
});

describe('variant selection', () => {
  it('starts on the first color that is in stock', () => {
    open('/product/homepod-mini');
    expect(screen.getByRole('radio', { name: 'White' })).toBeChecked();
  });

  it('changes the image and the address when a color is chosen', async () => {
    const router = open('/product/homepod-mini');
    await userEvent.click(screen.getByRole('radio', { name: 'Orange' }));
    expect(screen.getAllByRole('img', { name: /HomePod mini in Orange/ })[0]).toHaveAttribute('src', expect.stringContaining('/orange-'));
    expect(router.state.location.search).toBe('?color=orange');
  });

  it('opens a color from the address and falls back when it is unknown', () => {
    open('/product/homepod-mini?color=space-gray');
    expect(screen.getByRole('radio', { name: 'Space Gray' })).toBeChecked();
  });

  it('falls back to an available color when the address names one that does not exist', () => {
    open('/product/homepod-mini?color=plaid');
    expect(screen.getByRole('radio', { name: 'White' })).toBeChecked();
  });

  it('caps the quantity at the stock of the selected color', async () => {
    open('/product/homepod-mini?color=space-gray');
    const increase = screen.getByRole('button', { name: 'Increase quantity' });
    await userEvent.click(increase);
    await userEvent.click(increase);
    expect(quantity()).toHaveTextContent('3');
    expect(increase).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(increase);
    expect(quantity()).toHaveTextContent('3');
  });

  it('adds the selected color and quantity to the cart', async () => {
    open('/product/homepod-mini');
    await userEvent.click(screen.getByRole('radio', { name: 'Orange' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await userEvent.click(addButton());
    expect(useCartStore.getState().items).toEqual([{ productId: 'homepod-mini', colorId: 'orange', optionId: '', quantity: 2 }]);
  });

  it('blocks a sold-out color', async () => {
    open('/product/iphone-17');
    await userEvent.click(screen.getByRole('radio', { name: 'Black, sold out' }));
    expect(screen.queryByRole('button', { name: /^add to cart$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('explains when the product does not exist', () => {
    open('/product/not-a-product');
    expect(screen.getByRole('heading', { name: 'We could not find that product' })).toBeInTheDocument();
  });

  it('changes price, stock and address with the storage size', async () => {
    const router = open('/product/iphone-16-pro');
    const price = () => screen.getAllByText((_, element) => /^Now \$[\d,]+$/.test(element?.textContent ?? ''))[0]?.textContent;
    expect(price()).toBe('Now $849');
    await userEvent.click(screen.getByRole('radio', { name: /^512 GB/ }));
    expect(price()).toBe('Now $1,109');
    expect(router.state.location.search).toBe('?color=black-titanium&option=512-gb');
    await userEvent.click(addButton());
    expect(useCartStore.getState().items).toEqual([{ productId: 'iphone-16-pro', colorId: 'black-titanium', optionId: '512-gb', quantity: 1 }]);
    await userEvent.click(screen.getByRole('radio', { name: /^1 TB/ }));
    expect(screen.queryByRole('button', { name: /^add to cart$/i })).not.toBeInTheDocument();
  });

  it('labels what is sample data', () => {
    open('/product/iphone-16-pro');
    expect(screen.getByText(/Sample price for this demo/)).toBeInTheDocument();
    expect(screen.getByText(/They were not written by customers/)).toBeInTheDocument();
  });
});

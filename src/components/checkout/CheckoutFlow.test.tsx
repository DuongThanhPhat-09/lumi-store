import { screen, waitFor } from '@testing-library/dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CheckoutPage from '@/pages/CheckoutPage';
import OrderConfirmationPage from '@/pages/OrderConfirmationPage';
import { useCartStore } from '@/stores/cart-store';
import { useOrderStore } from '@/stores/order-store';

const cart = () => useCartStore.getState();
const field = (name: string) => screen.getByRole('textbox', { name });
const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const heading = (name: string) => screen.findByRole('heading', { level: 2, name });

function open(path = '/checkout') {
  const router = createMemoryRouter(
    [
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/order-confirmation', element: <OrderConfirmationPage /> },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
async function fillContact() {
  await userEvent.type(field('Full name'), 'Sam Rivers');
  await userEvent.type(field('Email'), 'sam@example.com');
  await userEvent.type(field('Phone'), '415 555 0134');
}
async function reachReview() {
  await fillContact();
  await press('Continue to address');
  await userEvent.type(await screen.findByRole('textbox', { name: 'Address' }), '1 Main Street');
  await userEvent.type(field('City'), 'Oakland');
  await userEvent.type(field('State / Province'), 'CA');
  await userEvent.type(field('Postal code'), '94607');
  await press('Continue to delivery');
  await press('Review order');
  await screen.findByRole('button', { name: 'Place demo order' });
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  useOrderStore.setState({ order: null, orderedItems: null });
  cart().clear();
  cart().add('aud-01', 'sand');
});

describe('typed details', () => {
  it('survive going back from an unfinished step', async () => {
    open();
    await fillContact();
    await press('Continue to address');
    await userEvent.type(await screen.findByRole('textbox', { name: 'City' }), 'Oakland');
    await press('Back');
    expect(await screen.findByRole('textbox', { name: 'Full name' })).toHaveValue('Sam Rivers');
    await press('Continue to address');
    expect(await screen.findByRole('textbox', { name: 'City' })).toHaveValue('Oakland');
  });

  it('are checked and saved when jumping forward, so Review shows the latest', async () => {
    open();
    await reachReview();
    await press('Edit shipping address');
    await userEvent.clear(field('City'));
    await userEvent.type(field('City'), 'Berkeley');
    await press('Back');
    await userEvent.type(await screen.findByRole('textbox', { name: 'Full name' }), ' Jr');
    await press(/Review/);
    await screen.findByRole('button', { name: 'Place demo order' });
    expect(screen.getByText('Sam Rivers Jr')).toBeInTheDocument();
    expect(screen.getByText(/Berkeley/)).toBeInTheDocument();
  });

  it('stop a jump forward at the step that needs correcting', async () => {
    open();
    await reachReview();
    await press('Edit shipping address');
    await userEvent.clear(field('Postal code'));
    await press('Back');
    await screen.findByRole('textbox', { name: 'Full name' });
    await press(/Review/);
    expect(await screen.findByRole('textbox', { name: 'Postal code' })).toBeInvalid();
    expect(screen.queryByRole('button', { name: 'Place demo order' })).not.toBeInTheDocument();
  });
});

describe('the state or province', () => {
  it('can be left out where addresses do not have one', async () => {
    open();
    await fillContact();
    await press('Continue to address');
    await userEvent.type(await screen.findByRole('textbox', { name: 'Address' }), '1 Main Street');
    await userEvent.type(field('City'), 'Singapore');
    await userEvent.type(field('Postal code'), '018956');
    await press('Continue to delivery');
    expect(field('State / Province')).toBeInvalid();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Country' }), 'SG');
    await waitFor(() => {
      expect(field('State / Province (optional)')).toBeValid();
    });
    await press('Continue to delivery');
    await press('Review order');
    await screen.findByRole('button', { name: 'Place demo order' });
    expect(screen.getByText('Singapore, 018956')).toBeInTheDocument();
  });
});

describe('placing the order', () => {
  it('empties the cart once the confirmation is on screen', async () => {
    const router = open();
    await reachReview();
    await press('Place demo order');
    expect(await screen.findByRole('heading', { level: 1, name: 'Your demo order is complete.' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/order-confirmation');
    await waitFor(() => {
      expect(cart().items).toEqual([]);
    });
    expect(await heading('Order summary')).toBeInTheDocument();
  });

  it('leaves a newer cart alone when the confirmation is opened again', () => {
    const ordered = cart().items;
    useOrderStore.getState().setOrder({ reference: 'DEMO-1', lines: [], totals: { itemCount: 0, subtotal: 0, shipping: 0, total: 0 }, delivery: 'standard' }, ordered);
    cart().add('aud-01', 'graphite');
    open('/order-confirmation');
    expect(cart().items).toHaveLength(2);
  });
});

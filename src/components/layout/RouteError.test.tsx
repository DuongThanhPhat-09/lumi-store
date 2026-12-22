import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { routes } from '@/app/router';

vi.mock('@/pages/AboutPage', () => ({
  default: () => {
    throw new Error('secret internals at line 42');
  },
}));

beforeEach(() => {
  // The homepage measures its product row, which jsdom cannot do.
  vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); disconnect = vi.fn(); });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

it('keeps the header and footer when a page fails, and does not show the technical reason', async () => {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/about'] })} />);
  await waitFor(() => {
    expect(screen.getByRole('heading', { level: 1, name: 'This page did not load' })).toHaveFocus();
  });
  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  expect(screen.getAllByRole('main')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
  expect(document.body).not.toHaveTextContent('secret internals');
});

it('leads to a working page', async () => {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/about'] })} />);
  await userEvent.click(await screen.findByRole('link', { name: 'Go to homepage' }));
  expect(await screen.findByRole('heading', { level: 1, name: /thoughtfully chosen/ })).toBeInTheDocument();
  expect(screen.queryByText('This page did not load')).not.toBeInTheDocument();
  expect(screen.getByRole('main')).toHaveFocus();
});

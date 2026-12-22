import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterPanel } from '@/components/products/FilterPanel';
import { ShopSearch } from '@/components/products/ShopSearch';
import { useCatalogFilters } from './use-catalog-filters';

function Filters() {
  const { filters, counts, paged, update, clear, setLayout, pageHref } = useCatalogFilters();
  return (
    <>
      <ShopSearch query={filters.query} onSearch={(query) => { update({ query }, { continuous: true }); }} />
      <FilterPanel filters={filters} counts={counts} onChange={update} />
      <button onClick={clear}>Clear all</button>
      <button onClick={() => { setLayout({ view: 'list' }); }}>List</button>
      <button onClick={() => { setLayout({ pageSize: 24 }); }}>24 per page</button>
      <output>{`Page ${paged.page} of ${paged.pageCount}, next ${pageHref(paged.page + 1)}`}</output>
    </>
  );
}
function open(path = '/shop') {
  const router = createMemoryRouter([{ path: '/shop', element: <Filters /> }], { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return () => decodeURIComponent(router.state.location.search);
}
const field = () => screen.getByRole('searchbox');
const type = (value: string) => fireEvent.change(field(), { target: { value } });
const maximum = () => screen.getByRole('slider', { name: 'Maximum price' });
const settle = () => act(() => vi.advanceTimersByTimeAsync(1000));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('the price range in words', () => {
  it.each([
    ['/shop', '$25 to $2,500'],
    ['/shop?min=300&max=100', '$100 to $300'],
    ['/shop?min=abc&max=-5', '$25 to $2,500'],
    ['/shop?min=5000', 'From $5,000'],
    ['/shop?min=5000&max=9000', 'From $5,000'],
    ['/shop?max=10', 'Up to $10'],
  ])('says what the address asks for: %s', (path, label) => {
    open(path);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('comes back within reach as soon as a handle moves', async () => {
    const address = open('/shop?min=5000');
    fireEvent.change(screen.getByRole('slider', { name: 'Minimum price' }), { target: { value: '400' } });
    expect(screen.getByText('$400 to $2,500')).toBeInTheDocument();
    await settle();
    expect(address()).toBe('?min=400');
  });
});

describe('a search or price change that is still waiting', () => {
  it('keeps a filter chosen in the meantime', async () => {
    const address = open();
    type('wireless');
    fireEvent.change(maximum(), { target: { value: '400' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /^Audio/ }));
    await settle();
    expect(address()).toBe('?q=wireless&category=audio&max=400');
  });

  it('is dropped by Clear all, and the fields are reset', async () => {
    const address = open('/shop?category=audio');
    const highest = (maximum() as HTMLInputElement).value;
    type('wireless');
    fireEvent.change(maximum(), { target: { value: '400' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    await settle();
    expect(address()).toBe('');
    expect(field()).toHaveValue('');
    expect(maximum()).toHaveValue(highest);
  });

  it('is dropped by Clear all when a search and a price already apply', async () => {
    const address = open('/shop?q=phone&max=500&sort=newest');
    type('phones');
    fireEvent.change(maximum(), { target: { value: '400' } });
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    await settle();
    expect(address()).toBe('?sort=newest');
    expect(field()).toHaveValue('');
  });
});

describe('pages in the address', () => {
  const position = () => screen.getByRole('status').textContent;

  it('starts again on the first page when a filter changes', async () => {
    const address = open('/shop?page=3');
    expect(position()).toMatch(/^Page 3 /);
    fireEvent.click(screen.getByRole('checkbox', { name: /^Audio/ }));
    await settle();
    expect(address()).toBe('?category=audio');
    expect(position()).toMatch(/^Page 1 of 2,/);
  });

  it('keeps the page when only the view changes, but not when the page size does', async () => {
    const address = open('/shop?page=3');
    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    await settle();
    expect(address()).toBe('?view=list&page=3');
    fireEvent.click(screen.getByRole('button', { name: '24 per page' }));
    await settle();
    expect(address()).toBe('?view=list&size=24');
  });

  it('shows the last page for a number past the end, and links keep the filters', () => {
    open('/shop?brand=sony&page=500');
    expect(position()).toMatch(/^Page (\d+) of \1, next \/shop\?brand=sony&page=/);
  });
});

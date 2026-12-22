import { beforeEach, describe, expect, it } from 'vitest';
import { calculateTotals, resolveLines } from '@/lib/cart';
import { createDemoOrder } from '@/lib/orders';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import { useOrderStore } from './order-store';

const store = () => useOrderStore.getState();
const items = [{ productId: 'airtag', colorId: 'white', optionId: '', quantity: 1 }];
const lines = resolveLines(items);
const newOrder = () => createDemoOrder({ lines, totals: calculateTotals(lines), delivery: 'standard', payment: 'card' });

beforeEach(() => {
  store().clear();
});

describe('demo order history', () => {
  it('lists the newest order first', () => {
    const [first, second] = [newOrder(), newOrder()];
    store().place(first, items);
    store().place(second, items);
    expect(store().orders).toEqual([second, first]);
    expect(store().latest).toBe(second.reference);
  });

  it('keeps the last 20 orders', () => {
    for (let count = 0; count < 25; count += 1) store().place(newOrder(), items);
    expect(store().orders).toHaveLength(20);
  });

  it('advances only the chosen order, up to delivered', () => {
    const [first, second] = [newOrder(), newOrder()];
    store().place(first, items);
    store().place(second, items);
    for (let step = 0; step < 6; step += 1) store().advance(first.reference);
    expect(store().orders.map((order) => order.status)).toEqual(['placed', 'delivered']);
  });

  it('survives a reload, without the "just placed" state', async () => {
    const order = newOrder();
    store().place(order, items);
    const saved = localStorage.getItem(STORAGE_KEYS.orders) ?? '';
    expect(Object.keys((JSON.parse(saved) as { state: object }).state)).toEqual(['orders']);
    useOrderStore.setState({ orders: [], latest: null, orderedItems: null });
    localStorage.setItem(STORAGE_KEYS.orders, saved);
    await useOrderStore.persist.rehydrate();
    expect(store()).toMatchObject({ orders: [order], latest: null });
  });
});

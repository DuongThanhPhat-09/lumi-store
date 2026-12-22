import { describe, expect, it } from 'vitest';
import { calculateTotals, resolveLines } from './cart';
import { createDemoOrder, nextStatus, sanitizeOrders, toCartItem } from './orders';

const items = [
  { productId: 'iphone-16-pro', colorId: 'white-titanium', optionId: '256-gb', quantity: 1 },
  { productId: 'homepod-mini', colorId: 'orange', optionId: '', quantity: 2 },
];
const lines = resolveLines(items);
const order = createDemoOrder({ lines, totals: calculateTotals(lines, 'express', 'LUMI10'), delivery: 'express', payment: 'cod' }, new Date('2026-05-04T10:00:00Z'));

describe('a demo order', () => {
  it('keeps names and prices as they were', () => {
    expect(order).toMatchObject({ placedAt: '2026-05-04T10:00:00.000Z', delivery: 'express', payment: 'cod', status: 'placed' });
    expect(order.lines).toEqual([
      { ...items[0], name: 'Apple iPhone 16 Pro', variant: 'White Titanium, 256 GB', unitPrice: 939 },
      { ...items[1], name: 'Apple HomePod mini', variant: 'Orange', unitPrice: 89 },
    ]);
    expect(order.totals).toEqual({ itemCount: 3, subtotal: 1117, discount: 111, coupon: 'LUMI10', shipping: 24, total: 1030 });
  });

  it('has a reference that is marked as a demo', () => {
    expect(order.reference).toMatch(/DEMO/i);
  });

  it('holds nothing about the person', () => {
    expect(Object.keys(order).toSorted()).toEqual(['delivery', 'lines', 'payment', 'placedAt', 'reference', 'status', 'totals']);
  });

  it('can be put back in the cart', () => {
    expect(order.lines.map(toCartItem)).toEqual(items);
  });

  it('moves through every status and stops at delivered', () => {
    expect(nextStatus('placed')).toBe('processing');
    expect(nextStatus('processing')).toBe('shipped');
    expect(nextStatus('shipped')).toBe('delivered');
    expect(nextStatus('delivered')).toBeUndefined();
  });
});

describe('reading saved orders', () => {
  it('accepts what was saved', () => {
    expect(sanitizeOrders(JSON.parse(JSON.stringify([order])))).toEqual([order]);
  });

  it.each([
    ['no list', { orders: 1 }],
    ['an unknown status', [{ ...order, status: 'lost' }]],
    ['an unknown payment', [{ ...order, payment: 'crypto' }]],
    ['no lines', [{ ...order, lines: [] }]],
    ['a negative total', [{ ...order, totals: { ...order.totals, total: -5 } }]],
    ['an impossible date', [{ ...order, placedAt: 'yesterday' }]],
    ['an incomplete line', [{ ...order, lines: [{ productId: 'airtag' }] }]],
  ])('leaves out an order with %s', (_, saved) => {
    expect(sanitizeOrders(saved)).toEqual([]);
  });
});

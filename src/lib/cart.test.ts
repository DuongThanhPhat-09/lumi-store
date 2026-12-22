import { describe, expect, it } from 'vitest';
import { calculateTotals, clampQuantity, maxQuantity, resolveLines, sanitizeCart, shippingCost } from './cart';

// Arc One costs $349 (graphite 14, sand 9, indigo 3 in stock).
const arcOne = (colorId: string, quantity: number) => ({ productId: 'aud-01', colorId, quantity });

describe('cart calculations', () => {
  it('adds up lines, items and shipping', () => {
    const totals = calculateTotals(resolveLines([arcOne('graphite', 2), arcOne('sand', 1)]));
    expect(totals).toEqual({ itemCount: 3, subtotal: 1047, shipping: 0, total: 1047 });
  });

  it('adds the express rate even above the free shipping threshold', () => {
    expect(calculateTotals(resolveLines([arcOne('graphite', 1)]), 'express')).toMatchObject({ shipping: 24, total: 373 });
  });

  it.each([
    [0, 'standard', 0],
    [0, 'express', 0],
    [99, 'standard', 8],
    [100, 'standard', 0],
    [99, 'express', 24],
  ] as const)('charges the right shipping for $%i by %s', (subtotal, method, expected) => {
    expect(shippingCost(subtotal, method)).toBe(expected);
  });

  it('is zero for an empty cart', () => {
    expect(calculateTotals([])).toEqual({ itemCount: 0, subtotal: 0, shipping: 0, total: 0 });
  });

  it('limits a variant to its stock and to ten per line', () => {
    expect(maxQuantity('aud-01', 'indigo')).toBe(3);
    expect(maxQuantity('aud-01', 'graphite')).toBe(10);
    expect(maxQuantity('aud-01', 'missing')).toBe(0);
    expect(maxQuantity('missing', 'graphite')).toBe(0);
  });

  it.each([
    [0, 1],
    [-4, 1],
    [2.9, 2],
    [50, 5],
    [Number.NaN, 1],
    [Number.POSITIVE_INFINITY, 1],
  ])('clamps a quantity of %d to %d when five are available', (quantity, expected) => {
    expect(clampQuantity(quantity, 5)).toBe(expected);
  });

  it('skips lines whose product no longer exists', () => {
    expect(resolveLines([{ productId: 'gone', colorId: 'x', quantity: 1 }])).toEqual([]);
  });
});

describe('reading a saved cart', () => {
  it.each([null, undefined, 'text', 42, {}])('treats %j as an empty cart', (value) => {
    expect(sanitizeCart(value)).toEqual([]);
  });

  it('merges duplicate lines without exceeding stock', () => {
    expect(sanitizeCart([arcOne('indigo', 2), arcOne('indigo', 2), arcOne('sand', 1)])).toEqual([arcOne('indigo', 3), arcOne('sand', 1)]);
  });

  it('drops malformed, unknown and sold-out entries', () => {
    const saved = [null, 'x', { productId: 'aud-01' }, arcOne('sand', 0), arcOne('sand', Number.NaN), arcOne('plaid', 1), { productId: 'acc-06', colorId: 'silver', quantity: 1 }, arcOne('sand', 1)];
    expect(sanitizeCart(saved)).toEqual([arcOne('sand', 1)]);
  });
});

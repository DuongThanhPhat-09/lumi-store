import { describe, expect, it } from 'vitest';
import { calculateTotals, clampQuantity, maxQuantity, resolveLines, sanitizeCart, shippingCost } from './cart';

// HomePod mini costs $89 (white 14, orange 9, space gray 3 in stock).
const mini = (colorId: string, quantity: number) => ({ productId: 'homepod-mini', colorId, optionId: '', quantity });
const phone = (optionId: string, quantity = 1) => ({ productId: 'iphone-16-pro', colorId: 'white-titanium', optionId, quantity });
const variant = (productId: string, colorId: string, optionId = '') => ({ productId, colorId, optionId });

describe('cart calculations', () => {
  it('adds up lines, items and shipping', () => {
    const totals = calculateTotals(resolveLines([mini('white', 2), mini('orange', 1)]));
    expect(totals).toEqual({ itemCount: 3, subtotal: 267, discount: 0, coupon: null, shipping: 0, total: 267 });
  });

  it('adds the express rate even above the free shipping threshold', () => {
    expect(calculateTotals(resolveLines([mini('white', 2)]), 'express')).toMatchObject({ shipping: 24, total: 202 });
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
    expect(calculateTotals([])).toEqual({ itemCount: 0, subtotal: 0, discount: 0, coupon: null, shipping: 0, total: 0 });
  });

  it('limits a variant to its stock and to ten per line', () => {
    expect(maxQuantity(variant('homepod-mini', 'space-gray'))).toBe(3);
    expect(maxQuantity(variant('homepod-mini', 'white'))).toBe(10);
    expect(maxQuantity(variant('homepod-mini', 'missing'))).toBe(0);
    expect(maxQuantity(variant('missing', 'white'))).toBe(0);
  });

  it('needs a configuration exactly when the product has some', () => {
    expect(maxQuantity(phone('128-gb'))).toBe(5);
    expect(maxQuantity(phone('1-tb'))).toBe(0);
    expect(maxQuantity(phone(''))).toBe(0);
    expect(maxQuantity(variant('homepod-mini', 'white', '128-gb'))).toBe(0);
  });

  it('charges the price of the chosen configuration', () => {
    const [small, large] = resolveLines([phone('128-gb', 2), phone('512-gb')]);
    expect(small).toMatchObject({ unitPrice: 849, lineTotal: 1698 });
    expect(large).toMatchObject({ unitPrice: 1109, lineTotal: 1109 });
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
    expect(resolveLines([{ productId: 'gone', colorId: 'x', optionId: '', quantity: 1 }])).toEqual([]);
  });
});

describe('reading a saved cart', () => {
  it.each([null, undefined, 'text', 42, {}])('treats %j as an empty cart', (value) => {
    expect(sanitizeCart(value)).toEqual([]);
  });

  it('merges duplicate lines without exceeding stock', () => {
    expect(sanitizeCart([mini('space-gray', 2), mini('space-gray', 2), mini('orange', 1)])).toEqual([mini('space-gray', 3), mini('orange', 1)]);
  });

  it('drops malformed, unknown and sold-out entries', () => {
    const saved = [null, 'x', { productId: 'homepod-mini' }, mini('orange', 0), mini('orange', Number.NaN), mini('plaid', 1), { ...variant('fujifilm-x100v', 'silver'), quantity: 1 }, mini('orange', 1)];
    expect(sanitizeCart(saved)).toEqual([mini('orange', 1)]);
  });
});

import { describe, expect, it } from 'vitest';
import { calculateTotals } from './cart';
import { checkCoupon, COUPONS, couponDiscount, findCoupon } from './coupons';

const line = (lineTotal: number) => [{ lineTotal, quantity: 1 }];

describe('demo codes', () => {
  it.each(['LUMI10', 'lumi10', ' Lumi 10 '])('reads %j as LUMI10', (input) => {
    expect(findCoupon(input)?.code).toBe('LUMI10');
  });

  it.each([
    ['', 'Enter a demo code'],
    ['  ', 'Enter a demo code'],
    ['LUMI100', 'That is not one of the demo codes'],
  ])('refuses %j and says why', (input, reason) => {
    expect(checkCoupon(input, 500)).toEqual({ ok: false, reason });
  });

  it('asks for the minimum of WELCOME15', () => {
    expect(checkCoupon('WELCOME15', 199)).toEqual({ ok: false, reason: 'WELCOME15 needs a subtotal of $200 or more' });
    expect(checkCoupon('WELCOME15', 200)).toMatchObject({ ok: true });
  });

  it('never gives more than the subtotal, less than nothing or part of a dollar', () => {
    for (const coupon of COUPONS)
      for (const subtotal of [0, 1, 9, 99, 1234]) {
        const discount = couponDiscount(coupon, subtotal);
        expect(discount).toBeGreaterThanOrEqual(0);
        expect(discount).toBeLessThanOrEqual(subtotal);
        expect(Number.isInteger(discount)).toBe(true);
      }
    expect(couponDiscount({ code: 'X', label: '', percent: 500, freeShipping: false, minimum: 0 }, 80)).toBe(80);
  });
});

describe('totals with a demo code', () => {
  it('takes 10% off', () => {
    expect(calculateTotals(line(349), 'standard', 'LUMI10')).toMatchObject({ subtotal: 349, discount: 34, coupon: 'LUMI10', shipping: 0, total: 315 });
  });

  it('does not charge delivery because of a discount', () => {
    expect(calculateTotals(line(105), 'standard', 'LUMI10')).toMatchObject({ discount: 10, shipping: 0, total: 95 });
  });

  it('makes express delivery free with FREESHIP', () => {
    expect(calculateTotals(line(50), 'express', 'FREESHIP')).toMatchObject({ discount: 0, shipping: 0, total: 50 });
  });

  it('ignores a code that is unknown or no longer applies', () => {
    expect(calculateTotals(line(150), 'standard', 'WELCOME15')).toMatchObject({ discount: 0, coupon: null, total: 150 });
    expect(calculateTotals(line(150), 'standard', 'NOPE')).toMatchObject({ discount: 0, coupon: null, total: 150 });
    expect(calculateTotals([], 'express', 'LUMI10')).toMatchObject({ discount: 0, coupon: null, shipping: 0, total: 0 });
  });
});

import { formatPrice } from './format';

interface Coupon {
  code: string;
  /** Shown next to the code. Every one of these is a demo promotion. */
  label: string;
  /** Whole percent off the subtotal. */
  percent: number;
  freeShipping: boolean;
  minimum: number;
}

export const COUPONS: readonly Coupon[] = [
  { code: 'LUMI10', label: '10% off', percent: 10, freeShipping: false, minimum: 0 },
  { code: 'WELCOME15', label: '15% off orders from $200', percent: 15, freeShipping: false, minimum: 200 },
  { code: 'FREESHIP', label: 'Free delivery, express included', percent: 0, freeShipping: true, minimum: 0 },
];

/** Spaces and case are ignored. */
export const findCoupon = (input: string | null | undefined): Coupon | undefined => {
  const code = input?.replace(/\s+/g, '').toUpperCase();
  return COUPONS.find((coupon) => coupon.code === code);
};

export type CouponCheck = { ok: true; coupon: Coupon } | { ok: false; reason: string };

export function checkCoupon(input: string, subtotal: number): CouponCheck {
  if (!input.trim()) return { ok: false, reason: 'Enter a demo code' };
  const coupon = findCoupon(input);
  if (!coupon) return { ok: false, reason: 'That is not one of the demo codes' };
  if (subtotal < coupon.minimum) return { ok: false, reason: `${coupon.code} needs a subtotal of ${formatPrice(coupon.minimum)} or more` };
  return { ok: true, coupon };
}

/** Whole dollars, rounded down, and never more than the subtotal. */
export const couponDiscount = (coupon: Coupon, subtotal: number): number => Math.min(subtotal, Math.max(0, Math.floor((subtotal * coupon.percent) / 100)));

import { formatPrice } from '@/lib/format';
import type { CartTotals } from '@/types';

/** Subtotal, demo discount, shipping and total. Tax is deliberately shown as not calculated. */
export function TotalsList({ totals, shippingLabel = 'Estimated shipping' }: { totals: CartTotals; shippingLabel?: string }) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-y-3 text-[0.9375rem]">
      <dt>Subtotal</dt>
      <dd className="text-right tabular-nums">{formatPrice(totals.subtotal)}</dd>
      {totals.discount > 0 && (
        <>
          <dt>Demo discount ({totals.coupon})</dt>
          <dd className="text-right tabular-nums">−{formatPrice(totals.discount)}</dd>
        </>
      )}
      <dt>
        {shippingLabel}
        {totals.discount === 0 && totals.coupon && ` (${totals.coupon})`}
      </dt>
      <dd className="text-right tabular-nums">{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</dd>
      <dt>Tax</dt>
      <dd className="text-right text-muted">Not calculated</dd>
      <dt className="border-t border-line pt-4 text-lg font-semibold">Total</dt>
      <dd className="border-t border-line pt-4 text-right text-lg font-semibold tabular-nums">{formatPrice(totals.total)}</dd>
    </dl>
  );
}

import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { CouponForm } from '@/components/cart/CouponForm';
import { CartLineItem } from '@/components/cart/CartLineItem';
import { FreeShippingNote } from '@/components/cart/FreeShippingNote';
import { TotalsList } from '@/components/cart/TotalsList';
import { useCart } from '@/hooks/use-cart';
import { usePageTitle } from '@/hooks/use-page-title';
import { deliveryMethod, FREE_SHIPPING_THRESHOLD } from '@/lib/cart';
import { formatPrice, pluralize } from '@/lib/format';

export default function CartPage() {
  usePageTitle('Cart');
  const { lines, totals } = useCart();

  if (lines.length === 0) {
    return (
      <div className="shell">
        <EmptyState as="h1" title="Your cart is empty" action={<ButtonLink to="/shop">Start shopping</ButtonLink>}>
          Add something you like and it will be saved here on this device.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="text-title">Your cart</h1>
      <p className="mt-3 text-muted">{pluralize(totals.itemCount, 'item')}</p>
      <div className="mt-6 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16 xl:gap-24">
        <ul className="border-t border-line">
          {lines.map((line) => (
            <CartLineItem key={line.key} line={line} headingLevel="h2" />
          ))}
        </ul>
        <section aria-labelledby="summary-heading" className="rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] big-text:px-[5vw] sm:p-8 lg:sticky lg:top-24">
          <h2 id="summary-heading" className="text-heading">
            Summary
          </h2>
          <div className="mt-6 flex flex-col gap-6">
            <CouponForm subtotal={totals.subtotal} />
            <TotalsList totals={totals} />
            <FreeShippingNote subtotal={totals.subtotal} />
            <div className="flex flex-col gap-3">
              <ButtonLink to="/checkout" size="lg">
                Proceed to Checkout
              </ButtonLink>
              <ButtonLink to="/shop" size="lg" variant="ghost">
                Continue shopping
              </ButtonLink>
            </div>
            <p className="text-sm leading-relaxed text-muted">
              Demo shipping policy: standard delivery is {formatPrice(deliveryMethod('standard').price)}, or free from {formatPrice(FREE_SHIPPING_THRESHOLD)}. Express is{' '}
              {formatPrice(deliveryMethod('express').price)} on any order. Prices are sample prices, and tax is not calculated.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

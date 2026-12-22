import { useLayoutEffect } from 'react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { OrderItems } from '@/components/checkout/OrderItems';
import { TotalsList } from '@/components/cart/TotalsList';
import { usePageTitle } from '@/hooks/use-page-title';
import { deliveryMethod } from '@/lib/cart';
import { useCartStore } from '@/stores/cart-store';
import { useOrderStore } from '@/stores/order-store';

export default function OrderConfirmationPage() {
  const order = useOrderStore((state) => state.order);
  const orderedItems = useOrderStore((state) => state.orderedItems);
  // Emptied here rather than in checkout, so the cart survives if this page cannot be loaded.
  useLayoutEffect(() => {
    const cart = useCartStore.getState();
    if (orderedItems && cart.items === orderedItems) cart.clear();
  }, [orderedItems]);
  usePageTitle(order ? 'Demo order confirmation' : 'No recent order');

  if (!order) {
    return (
      <div className="shell">
        <EmptyState as="h1" title="There is no order to show" action={<ButtonLink to="/shop">Return to shop</ButtonLink>}>
          Demo orders are kept only while the page is open. Refreshing or opening this link directly clears them.
        </EmptyState>
      </div>
    );
  }

  const delivery = deliveryMethod(order.delivery);
  return (
    <div className="shell grid grid-cols-1 items-start gap-12 pt-14 pb-24 lg:grid-cols-[1fr_28rem] lg:gap-20 lg:pt-24">
      <div>
        <h1 className="max-w-[14ch] text-display">Your demo order is complete.</h1>
        <p className="mt-6 max-w-lg rounded-tile border-l-3 border-accent bg-accent/6 px-5 py-4 font-medium">This is a demonstration order. No payment has been processed.</p>
        <dl className="mt-10 grid max-w-lg gap-x-10 gap-y-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Demo order reference</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">{order.reference}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Delivery selection</dt>
            <dd className="mt-1 text-lg font-semibold">{delivery.name}</dd>
            <dd className="text-sm text-muted">{delivery.estimate}</dd>
          </div>
        </dl>
        <p className="mt-10 max-w-lg text-muted">Nothing will be shipped, and the contact and address details you entered have already been discarded.</p>
        <ButtonLink to="/shop" size="lg" className="mt-8">
          Return to shop
        </ButtonLink>
      </div>
      <section aria-labelledby="order-heading" className="rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] sm:p-8">
        <h2 id="order-heading" className="text-heading">
          Order summary
        </h2>
        <OrderItems lines={order.lines} />
        <TotalsList totals={order.totals} shippingLabel="Shipping" />
      </section>
    </div>
  );
}

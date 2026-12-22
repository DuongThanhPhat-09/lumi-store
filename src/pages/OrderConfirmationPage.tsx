import { useLayoutEffect } from 'react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { OrderItems } from '@/components/checkout/OrderItems';
import { TotalsList } from '@/components/cart/TotalsList';
import { usePageTitle } from '@/hooks/use-page-title';
import { deliveryMethod } from '@/lib/cart';
import { paymentMethod } from '@/lib/orders';
import { useCartStore } from '@/stores/cart-store';
import { useOrderStore } from '@/stores/order-store';

export default function OrderConfirmationPage() {
  const order = useOrderStore((state) => state.orders.find((item) => item.reference === state.latest));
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
        <EmptyState
          as="h1"
          title="There is no new order to show"
          action={
            <>
              <ButtonLink to="/account/orders">View demo orders</ButtonLink>
              <ButtonLink to="/shop" variant="secondary">
                Return to shop
              </ButtonLink>
            </>
          }
        >
          This page appears once, right after a demo order. Earlier demo orders are in your order history on this device.
        </EmptyState>
      </div>
    );
  }

  const delivery = deliveryMethod(order.delivery);
  const facts = [
    { term: 'Demo order reference', value: order.reference },
    { term: 'Delivery selection', value: delivery.name, note: delivery.estimate },
    { term: 'Demo payment method', value: paymentMethod(order.payment).name },
  ];
  return (
    <div className="shell grid grid-cols-1 items-start gap-12 pt-14 pb-24 lg:grid-cols-[1fr_28rem] lg:gap-20 lg:pt-24">
      <div>
        <p className="mb-4 text-sm text-muted">Step 6 of 6</p>
        <h1 className="max-w-[14ch] text-display">Your demo order is complete.</h1>
        <p className="mt-6 max-w-lg rounded-tile border-l-3 border-accent bg-accent/6 px-5 py-4 font-medium">This is a demonstration order. No payment has been processed.</p>
        <dl className="mt-10 grid max-w-lg gap-x-10 gap-y-6 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt className="text-sm text-muted">{fact.term}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">{fact.value}</dd>
              {fact.note && <dd className="text-sm text-muted">{fact.note}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-lg text-muted">Nothing will be shipped. The items and totals are saved on this device as a demo order. The contact and address details you entered have already been discarded.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to={`/account/orders/${order.reference}`} size="lg">
            View demo order
          </ButtonLink>
          <ButtonLink to="/shop" size="lg" variant="secondary">
            Return to shop
          </ButtonLink>
        </div>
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

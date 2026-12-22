import { useParams } from 'react-router';
import { AccountLayout } from '@/components/account/AccountLayout';
import { TotalsList } from '@/components/cart/TotalsList';
import { OrderItems } from '@/components/checkout/OrderItems';
import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusTimeline } from '@/components/orders/StatusTimeline';
import { usePageTitle } from '@/hooks/use-page-title';
import { useReorder } from '@/hooks/use-reorder';
import { deliveryMethod } from '@/lib/cart';
import { formatDate } from '@/lib/format';
import { nextStatus, ORDER_STATUS_TEXT, paymentMethod } from '@/lib/orders';
import { useOrderStore } from '@/stores/order-store';

export default function OrderPage() {
  const { reference } = useParams();
  const order = useOrderStore((state) => state.orders.find((item) => item.reference === reference));
  const advance = useOrderStore((state) => state.advance);
  const reorder = useReorder();
  usePageTitle(order ? `Demo order ${order.reference}` : 'Demo order not found');

  if (!order) {
    return (
      <div className="shell">
        <EmptyState as="h1" title="We could not find that demo order" action={<ButtonLink to="/account/orders">All demo orders</ButtonLink>}>
          Demo orders exist only in the browser they were placed in.
        </EmptyState>
      </div>
    );
  }
  const next = nextStatus(order.status);
  return (
    <AccountLayout title={order.reference}>
      <p>
        Placed on {formatDate(order.placedAt)}. {deliveryMethod(order.delivery).name}, {paymentMethod(order.payment).name.toLowerCase()} (demo).
      </p>
      <div className="mt-8 grid grid-cols-1 items-start gap-10 xl:grid-cols-2 xl:gap-14">
        <section aria-labelledby="status-heading">
          <h2 id="status-heading" className="text-heading">
            Status
          </h2>
          <p className="mt-1 mb-6 text-sm text-muted">Simulated on this device. There is no parcel and no carrier tracking.</p>
          <StatusTimeline status={order.status} />
          {/* Stays focusable at the end, so the keyboard position is not lost. */}
          <Button
            variant="secondary"
            className="mt-7 aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-muted aria-disabled:hover:bg-transparent"
            aria-disabled={!next}
            onClick={() => {
              if (next) advance(order.reference);
            }}
          >
            {next ? `Simulate next step: ${ORDER_STATUS_TEXT[next].name}` : 'Demo complete'}
          </Button>
          <p role="status" className="sr-only">
            Status: {ORDER_STATUS_TEXT[order.status].name}
          </p>
        </section>
        <section aria-labelledby="summary-heading" className="rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] sm:p-8">
          <h2 id="summary-heading" className="text-heading">
            Order summary
          </h2>
          <OrderItems lines={order.lines} linked />
          <TotalsList totals={order.totals} shippingLabel="Shipping" />
          <Button
            size="lg"
            className="mt-7 w-full"
            onClick={() => {
              reorder(order);
            }}
          >
            Order these items again
          </Button>
          <p className="mt-3 text-sm text-muted">Adds them to your cart at today&apos;s sample prices.</p>
        </section>
      </div>
    </AccountLayout>
  );
}

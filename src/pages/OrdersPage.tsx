import { AccountLayout } from '@/components/account/AccountLayout';
import { OrderList } from '@/components/account/OrderList';
import { Button, ButtonLink } from '@/components/common/Button';
import { usePageTitle } from '@/hooks/use-page-title';
import { useOrderStore } from '@/stores/order-store';
import { useUiStore } from '@/stores/ui-store';

export default function OrdersPage() {
  usePageTitle('Demo orders');
  const orders = useOrderStore((state) => state.orders);
  const clear = useOrderStore((state) => state.clear);
  const notify = useUiStore((state) => state.notify);
  return (
    <AccountLayout title="Demo orders">
      {orders.length === 0 ? (
        <>
          <h2 className="text-heading">No demo orders yet</h2>
          <p className="mt-2 mb-6 max-w-md text-muted">Go through the demo checkout and the order appears here, on this device.</p>
          <ButtonLink to="/shop">Start shopping</ButtonLink>
        </>
      ) : (
        <>
          <h2 className="sr-only">Order history</h2>
          <OrderList orders={orders} />
          <Button
            variant="ghost"
            className="mt-6 px-0! text-muted underline underline-offset-4 hover:bg-transparent"
            onClick={() => {
              clear();
              notify('The demo orders were deleted from this device');
              document.getElementById('main')?.focus({ preventScroll: true });
            }}
          >
            Delete all demo orders
          </Button>
        </>
      )}
    </AccountLayout>
  );
}

import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { CheckoutFlow } from '@/components/checkout/CheckoutFlow';
import { useCart } from '@/hooks/use-cart';
import { usePageTitle } from '@/hooks/use-page-title';

export default function CheckoutPage() {
  usePageTitle('Checkout');
  const { lines } = useCart();
  if (lines.length === 0) {
    return (
      <div className="shell">
        <EmptyState as="h1" title="There is nothing to check out" action={<ButtonLink to="/shop">Browse products</ButtonLink>}>
          Your cart is empty. Add a product first and come back when you are ready.
        </EmptyState>
      </div>
    );
  }
  return <CheckoutFlow />;
}

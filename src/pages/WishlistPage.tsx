import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { ProductCard } from '@/components/products/ProductCard';
import { needsColorChoice, useQuickAdd } from '@/hooks/use-quick-add';
import { usePageTitle } from '@/hooks/use-page-title';
import { getProductById, isAvailable } from '@/lib/catalog';
import { focusNeighbor } from '@/lib/focus-neighbor';
import { pluralize } from '@/lib/format';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product } from '@/types';

function WishlistItem({ product }: { product: Product }) {
  const quickAdd = useQuickAdd();
  const remove = useWishlistStore((state) => state.remove);
  const available = isAvailable(product);
  return (
    <li
      tabIndex={-1}
      className="flex min-w-0 flex-col"
      // Runs after the heart or the button below has done its work, while the card is still on the page.
      onClick={(event) => {
        if (!useWishlistStore.getState().productIds.includes(product.id)) focusNeighbor(event.currentTarget);
      }}
    >
      <ProductCard product={product} headingLevel="h2" hideQuickAdd />
      <Button
        variant="secondary"
        disabled={!available}
        className="mt-4 w-full px-2!"
        aria-haspopup={available && needsColorChoice(product) ? 'dialog' : undefined}
        aria-label={available ? `Move to cart: ${product.name}` : `Sold out: ${product.name}`}
        onClick={() => {
          // With several colors, the quick add panel removes it once one is chosen.
          if (quickAdd(product, { fromWishlist: true })) remove(product.id);
        }}
      >
        {available ? 'Move to cart' : 'Sold out'}
      </Button>
    </li>
  );
}

export default function WishlistPage() {
  usePageTitle('Wishlist');
  const productIds = useWishlistStore((state) => state.productIds);
  const saved = productIds.flatMap((id) => getProductById(id) ?? []).reverse();

  if (saved.length === 0) {
    return (
      <div className="shell">
        <EmptyState as="h1" title="Nothing saved yet" action={<ButtonLink to="/shop">Find something to save</ButtonLink>}>
          Tap the heart on any product to keep it here. Your list stays on this device.
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="text-title">Wishlist</h1>
      <p role="status" className="mt-3 text-muted">
        {pluralize(saved.length, 'saved product')}
      </p>
      <ul className="mt-10 product-grid gap-x-3 gap-y-12 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {saved.map((product) => (
          <WishlistItem key={product.id} product={product} />
        ))}
      </ul>
    </div>
  );
}

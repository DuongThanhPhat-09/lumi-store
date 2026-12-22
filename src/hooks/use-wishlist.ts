import { useUiStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product } from '@/types';

export function useWishlist(product: Product) {
  const saved = useWishlistStore((state) => state.productIds.includes(product.id));
  const toggle = useWishlistStore((state) => state.toggle);
  const notify = useUiStore((state) => state.notify);
  return {
    saved,
    toggle: () => {
      const nowSaved = toggle(product.id);
      notify(nowSaved ? `${product.name} saved to your wishlist` : `${product.name} removed from your wishlist`, nowSaved ? { action: { label: 'View wishlist', to: '/wishlist' } } : undefined);
    },
  };
}

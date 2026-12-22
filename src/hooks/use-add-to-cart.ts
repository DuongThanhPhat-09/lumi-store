import { useCallback } from 'react';
import { MAX_PER_LINE } from '@/lib/cart';
import { productImage } from '@/lib/images';
import { useCartStore } from '@/stores/cart-store';
import { useUiStore } from '@/stores/ui-store';
import type { Product, ProductColor } from '@/types';

interface AddOptions {
  quantity?: number;
  /** Open the cart drawer instead of showing a toast. */
  openCart?: boolean;
}

/** Adds a variant and tells the shopper what happened, including when stock limits apply. */
export function useAddToCart() {
  const add = useCartStore((state) => state.add);
  const notify = useUiStore((state) => state.notify);
  const open = useUiStore((state) => state.open);

  return useCallback(
    (product: Product, color: ProductColor, { quantity = 1, openCart = false }: AddOptions = {}): boolean => {
      const result = add(product.id, color.id, quantity);
      // Otherwise it is the limit per order that stops them.
      const stockIsLimit = color.stock <= MAX_PER_LINE;
      const name = `${product.name} in ${color.name}`;
      const viewCart = { action: { label: 'View cart', to: '/cart' }, image: productImage(product.slug, color.id) };
      switch (result.status) {
        case 'unavailable':
          notify(`${name} is out of stock`);
          return false;
        case 'at-limit':
          // The cart says the same next to the line. A message would end up behind the open dialog.
          if (openCart) open('cart');
          else notify(stockIsLimit ? `You already have all that is left of ${name}` : `You already have ${MAX_PER_LINE} of ${name}, the limit per order`, viewCart);
          return false;
        case 'limited':
          notify(stockIsLimit ? `Added ${result.added} of ${name}, which is all that is left` : `Added ${result.added} of ${name}. The limit is ${MAX_PER_LINE} per order`, viewCart);
          return true;
        case 'added':
          if (openCart) open('cart');
          else notify(`${name} added to your cart`, viewCart);
          return true;
      }
    },
    [add, notify, open],
  );
}

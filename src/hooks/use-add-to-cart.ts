import { useCallback } from 'react';
import { MAX_PER_LINE, variantName } from '@/lib/cart';
import { variantImage } from '@/lib/images';
import { useCartStore } from '@/stores/cart-store';
import { useUiStore } from '@/stores/ui-store';
import type { Product, ProductColor, ProductOption } from '@/types';

interface AddOptions {
  /** Needed for products that come in several configurations. */
  option?: ProductOption;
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
    (product: Product, color: ProductColor, { option, quantity = 1, openCart = false }: AddOptions = {}): boolean => {
      const result = add({ productId: product.id, colorId: color.id, optionId: option?.id ?? '' }, quantity);
      // Otherwise it is the limit per order that stops them.
      const stockIsLimit = color.stock <= MAX_PER_LINE;
      const name = `${product.name} in ${variantName({ color, option })}`;
      const viewCart = { action: { label: 'View cart', to: '/cart' }, image: variantImage(product, color) };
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

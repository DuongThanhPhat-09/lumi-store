import { useCallback } from 'react';
import { toCartItem } from '@/lib/orders';
import { useCartStore } from '@/stores/cart-store';
import { useUiStore } from '@/stores/ui-store';
import type { DemoOrder } from '@/types';

/** Puts the products of a demo order back into the cart, as far as the catalog and the sample stock allow. */
export function useReorder() {
  const add = useCartStore((state) => state.add);
  const notify = useUiStore((state) => state.notify);
  return useCallback(
    (order: DemoOrder) => {
      const results = order.lines.map((line) => add(toCartItem(line), line.quantity).status);
      const complete = results.every((status) => status === 'added');
      const any = results.some((status) => status === 'added' || status === 'limited');
      const viewCart = { action: { label: 'View cart', to: '/cart' } };
      if (complete) notify('Everything from this demo order is in your cart again', viewCart);
      else if (any) notify('Some items were added. The rest is sold out or at its limit', viewCart);
      else notify('Nothing was added. These items are sold out or already at their limit', viewCart);
    },
    [add, notify],
  );
}

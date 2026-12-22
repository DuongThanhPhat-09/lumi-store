import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { clampQuantity, maxQuantity } from '@/lib/cart';
import { defaultColor, getColor } from '@/lib/catalog';
import type { Product, ProductColor } from '@/types';

/** Selected colour (kept in the URL so a variant can be linked to) and a quantity that never exceeds its stock. */
export function useProductSelection(product: Product) {
  const [params, setParams] = useSearchParams();
  const color = getColor(product, params.get('color')) ?? defaultColor(product);
  const max = maxQuantity(product.id, color.id);
  const [requested, setRequested] = useState(1);

  return {
    color,
    max,
    quantity: clampQuantity(requested, max),
    setQuantity: setRequested,
    selectColor: (next: ProductColor) => {
      // Without flushSync the router may render this later, and the radio button would flick back to the old color first.
      setParams({ color: next.id }, { replace: true, preventScrollReset: true, flushSync: true });
    },
  };
}

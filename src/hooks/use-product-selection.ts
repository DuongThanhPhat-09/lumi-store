import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { clampQuantity, maxQuantity } from '@/lib/cart';
import { defaultColor, defaultOption, getColor, getOption, priceOf } from '@/lib/catalog';
import type { Product, ProductColor, ProductOption } from '@/types';

/** Selected finish and configuration (kept in the URL so a variant can be linked to) and a quantity that never exceeds its stock. */
export function useProductSelection(product: Product) {
  const [params, setParams] = useSearchParams();
  const color = getColor(product, params.get('color')) ?? defaultColor(product);
  const option = getOption(product, params.get('option')) ?? defaultOption(product);
  const variant = { productId: product.id, colorId: color.id, optionId: option?.id ?? '' };
  const max = maxQuantity(variant);
  const [requested, setRequested] = useState(1);

  const select = (nextColor: ProductColor, nextOption: ProductOption | undefined) => {
    // Without flushSync the router may render this later, and the radio button would flick back to the old choice first.
    setParams({ color: nextColor.id, ...(nextOption && { option: nextOption.id }) }, { replace: true, preventScrollReset: true, flushSync: true });
  };

  return {
    color,
    option,
    ...priceOf(product, option),
    max,
    quantity: clampQuantity(requested, max),
    setQuantity: setRequested,
    selectColor: (next: ProductColor) => {
      select(next, option);
    },
    selectOption: (next: ProductOption) => {
      select(color, next);
    },
  };
}
export type ProductSelection = ReturnType<typeof useProductSelection>;

import { useUiStore, type QuickAddRequest } from '@/stores/ui-store';
import type { Product } from '@/types';
import { useAddToCart } from './use-add-to-cart';

/** Several finishes or configurations mean the shopper has to choose, so nothing is added on their behalf. */
export const needsChoice = (product: Product): boolean => product.colors.length > 1 || product.options.length > 1;

/** Adds products that come in one variant straight away and asks otherwise. Returns true when something was added. */
export function useQuickAdd() {
  const addToCart = useAddToCart();
  const openQuickAdd = useUiStore((state) => state.openQuickAdd);
  return (product: Product, { openCart = false, ...request }: Omit<QuickAddRequest, 'productId'> & { openCart?: boolean } = {}): boolean => {
    const [onlyColor] = product.colors;
    if (needsChoice(product) || !onlyColor) {
      openQuickAdd({ productId: product.id, ...request });
      return false;
    }
    return addToCart(product, onlyColor, { option: product.options[0], openCart });
  };
}

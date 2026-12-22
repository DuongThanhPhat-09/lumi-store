import { useUiStore, type QuickAddRequest } from '@/stores/ui-store';
import type { Product } from '@/types';
import { useAddToCart } from './use-add-to-cart';

/** More than one color means the shopper has to choose, so nothing is added on their behalf. */
export const needsColorChoice = (product: Product): boolean => product.colors.length > 1;

/** Adds single-color products straight away and asks for a color otherwise. Returns true when something was added. */
export function useQuickAdd() {
  const addToCart = useAddToCart();
  const openQuickAdd = useUiStore((state) => state.openQuickAdd);
  return (product: Product, { openCart = false, ...request }: Omit<QuickAddRequest, 'productId'> & { openCart?: boolean } = {}): boolean => {
    const [onlyColor] = product.colors;
    if (needsColorChoice(product) || !onlyColor) {
      openQuickAdd({ productId: product.id, ...request });
      return false;
    }
    return addToCart(product, onlyColor, { openCart });
  };
}

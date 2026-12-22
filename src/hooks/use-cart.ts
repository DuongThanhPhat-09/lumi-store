import { useMemo } from 'react';
import { calculateTotals, resolveLines } from '@/lib/cart';
import { useCartStore } from '@/stores/cart-store';
import type { DeliveryMethodId } from '@/types';

export function useCart(method: DeliveryMethodId = 'standard') {
  const items = useCartStore((state) => state.items);
  const coupon = useCartStore((state) => state.coupon);
  return useMemo(() => {
    const lines = resolveLines(items);
    return { lines, totals: calculateTotals(lines, method, coupon) };
  }, [items, method, coupon]);
}

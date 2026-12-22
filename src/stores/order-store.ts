import { create } from 'zustand';
import type { CartItem, DemoOrder } from '@/types';

interface OrderState {
  order: DemoOrder | null;
  /** The exact cart that was ordered. Only compared by identity, so a newer cart is never emptied. */
  orderedItems: CartItem[] | null;
  setOrder: (order: DemoOrder, orderedItems: CartItem[]) => void;
}

/** Held in memory only. A refresh clears it, and no contact or address details are ever stored here. */
export const useOrderStore = create<OrderState>()((set) => ({
  order: null,
  orderedItems: null,
  setOrder: (order, orderedItems) => {
    set({ order, orderedItems });
  },
}));

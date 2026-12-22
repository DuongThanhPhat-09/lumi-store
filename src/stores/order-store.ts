import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nextStatus, sanitizeOrders } from '@/lib/orders';
import { STORAGE_KEYS } from '@/lib/storage-keys';
import type { CartItem, DemoOrder } from '@/types';
import { safeStorage } from './safe-storage';

const MAX_ORDERS = 20;

interface OrderState {
  /** Newest first. */
  orders: DemoOrder[];
  /** Reference of the order placed since the page was loaded. Not saved. */
  latest: string | null;
  /** The exact cart that was ordered. Only compared by identity, so a newer cart is never emptied. Not saved. */
  orderedItems: CartItem[] | null;
  place: (order: DemoOrder, orderedItems: CartItem[]) => void;
  /** Moves a demo order to its next step. */
  advance: (reference: string) => void;
  clear: () => void;
}

/** Demo orders of this browser. No contact, address or card details are ever part of an order. */
export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      latest: null,
      orderedItems: null,
      place: (order, orderedItems) => {
        set(({ orders }) => ({ orders: [order, ...orders].slice(0, MAX_ORDERS), latest: order.reference, orderedItems }));
      },
      advance: (reference) => {
        set(({ orders }) => ({ orders: orders.map((order) => (order.reference === reference ? { ...order, status: nextStatus(order.status) ?? order.status } : order)) }));
      },
      clear: () => {
        set({ orders: [], latest: null, orderedItems: null });
      },
    }),
    {
      name: STORAGE_KEYS.orders,
      version: 1,
      storage: safeStorage(),
      partialize: ({ orders }) => ({ orders }),
      merge: (persisted, current) => ({ ...current, orders: sanitizeOrders((persisted as { orders?: unknown } | undefined)?.orders) }),
    },
  ),
);

import { ORDER_STATUSES, type CartItem, type CartLine, type CartTotals, type DeliveryMethodId, type DemoOrder, type OrderLine, type OrderStatus, type PaymentMethodId } from '@/types';
import { variantName } from './cart';
import { fullName } from './catalog';
import { createDemoReference } from './order-reference';

export const PAYMENT_METHODS = [
  { id: 'card', name: 'Card demonstration', detail: 'Shows how a card step would look. It has no card fields, so no number or security code can be entered.' },
  { id: 'cod', name: 'Cash on delivery', detail: 'Selected for the demo only. Nobody will visit or collect money.' },
  { id: 'bank', name: 'Bank transfer', detail: 'Selected for the demo only. No account details are given, so please do not send money.' },
] as const satisfies readonly { id: PaymentMethodId; name: string; detail: string }[];

export const paymentMethod = (id: PaymentMethodId) => PAYMENT_METHODS.find((method) => method.id === id) ?? PAYMENT_METHODS[0];

export const ORDER_STATUS_TEXT: Record<OrderStatus, { name: string; detail: string }> = {
  placed: { name: 'Order placed', detail: 'The demo order was saved on this device.' },
  processing: { name: 'Processing', detail: 'In a real store, the items would be packed now.' },
  shipped: { name: 'Shipped', detail: 'In a real store, a carrier would have the parcel. Nothing was shipped.' },
  delivered: { name: 'Delivered', detail: 'The last step of the demonstration. Nothing was delivered.' },
};

/** The step after this one. Undefined for a delivered order. */
export const nextStatus = (status: OrderStatus): OrderStatus | undefined => ORDER_STATUSES[ORDER_STATUSES.indexOf(status) + 1];

interface NewOrder {
  lines: readonly CartLine[];
  totals: CartTotals;
  delivery: DeliveryMethodId;
  payment: PaymentMethodId;
}

/** Copies what the history needs. Contact and address details are not accepted here, so they cannot be saved by mistake. */
export function createDemoOrder({ lines, totals, delivery, payment }: NewOrder, now = new Date()): DemoOrder {
  return {
    reference: createDemoReference(),
    placedAt: now.toISOString(),
    lines: lines.map((line): OrderLine => ({
      productId: line.productId,
      colorId: line.colorId,
      optionId: line.optionId,
      quantity: line.quantity,
      name: fullName(line.product),
      variant: variantName(line),
      unitPrice: line.unitPrice,
    })),
    totals,
    delivery,
    payment,
    status: 'placed',
  };
}

export const toCartItem = ({ productId, colorId, optionId, quantity }: OrderLine): CartItem => ({ productId, colorId, optionId, quantity });

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isText = (value: unknown): value is string => typeof value === 'string' && value.length <= 200;
const isAmount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isLine = (value: unknown): value is OrderLine =>
  isRecord(value) && [value.productId, value.colorId, value.optionId, value.name, value.variant].every(isText) && isAmount(value.unitPrice) && isAmount(value.quantity) && value.quantity >= 1;
const isTotals = (value: unknown): value is CartTotals =>
  isRecord(value) && [value.itemCount, value.subtotal, value.discount, value.shipping, value.total].every(isAmount) && (value.coupon === null || isText(value.coupon));

/** Storage can be edited by hand. An order with anything missing or impossible is left out rather than half shown. */
export function sanitizeOrders(value: unknown): DemoOrder[] {
  if (!Array.isArray(value)) return [];
  return (value as unknown[]).filter(
    (order): order is DemoOrder =>
      isRecord(order) &&
      isText(order.reference) &&
      typeof order.placedAt === 'string' &&
      !Number.isNaN(Date.parse(order.placedAt)) &&
      Array.isArray(order.lines) &&
      order.lines.length > 0 &&
      (order.lines as unknown[]).every(isLine) &&
      isTotals(order.totals) &&
      (order.delivery === 'standard' || order.delivery === 'express') &&
      PAYMENT_METHODS.some((method) => method.id === order.payment) &&
      ORDER_STATUSES.some((status) => status === order.status),
  );
}

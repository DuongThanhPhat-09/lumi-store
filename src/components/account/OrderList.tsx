import { Link } from 'react-router';
import { formatDate, formatPrice, pluralize } from '@/lib/format';
import { ORDER_STATUS_TEXT } from '@/lib/orders';
import type { DemoOrder } from '@/types';

export function OrderList({ orders }: { orders: readonly DemoOrder[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map((order) => (
        <li key={order.reference} className="relative flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-5 transition-colors hover:bg-ink/3">
          <div className="min-w-0">
            <Link to={`/account/orders/${order.reference}`} className="font-semibold tracking-tight underline-offset-4 after:absolute after:inset-0 after:content-[''] hover:underline">
              {order.reference}
            </Link>
            <p className="text-sm text-muted">
              {formatDate(order.placedAt)}, {pluralize(order.totals.itemCount, 'item')}: {order.lines.map((line) => line.name).join(', ')}
            </p>
          </div>
          <p className="flex items-center gap-4 text-sm">
            <span className="rounded-[4px] bg-tile px-2.5 py-1 font-semibold">{ORDER_STATUS_TEXT[order.status].name}</span>
            <span className="font-semibold tabular-nums">{formatPrice(order.totals.total)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

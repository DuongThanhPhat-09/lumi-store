import { stockStatus } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import type { StockStatus } from '@/types';

const text: Record<StockStatus, (stock: number) => string> = {
  'in-stock': () => 'In stock',
  'low-stock': (stock) => `Only ${stock} left in this version`,
  'out-of-stock': () => 'Sold out in this version',
};
const dot: Record<StockStatus, string> = { 'in-stock': 'bg-emerald-600', 'low-stock': 'bg-amber-500', 'out-of-stock': 'bg-neutral-400' };

interface StockNoteProps {
  /** Units of the selected variant. */
  stock: number;
  /** False when no variant can be bought, so the note does not suggest trying another one. */
  available?: boolean;
}

export function StockNote({ stock, available = true }: StockNoteProps) {
  const status = stockStatus(stock);
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className={cn('size-2 rounded-full', dot[status])} aria-hidden="true" />
      {available ? text[status](stock) : 'Sold out'}
      <span className="text-muted">(sample stock)</span>
    </p>
  );
}

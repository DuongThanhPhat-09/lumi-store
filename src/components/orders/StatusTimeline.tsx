import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ORDER_STATUS_TEXT } from '@/lib/orders';
import { ORDER_STATUSES, type OrderStatus } from '@/types';

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const reached = ORDER_STATUSES.indexOf(status);
  return (
    <ol aria-label="Demo order progress">
      {ORDER_STATUSES.map((step, index) => {
        const done = index <= reached;
        const last = index === ORDER_STATUSES.length - 1;
        return (
          <li key={step} aria-current={index === reached ? 'step' : undefined} className="relative flex gap-4 pb-7 last:pb-0">
            {!last && <span aria-hidden="true" className={cn('absolute top-7 bottom-0 left-3.5 w-px', index < reached ? 'bg-ink' : 'bg-line')} />}
            <span aria-hidden="true" className={cn('grid size-7 shrink-0 place-items-center rounded-full border', done ? 'border-ink bg-ink text-white' : 'border-control bg-surface')}>
              {done && <Check className="size-4" strokeWidth={2.5} />}
            </span>
            <div className="pt-0.5">
              <p className={cn('font-semibold', !done && 'text-muted')}>
                {ORDER_STATUS_TEXT[step].name}
                <span className="sr-only">{done ? ' (reached)' : ' (not reached yet)'}</span>
              </p>
              <p className="text-sm text-muted">{ORDER_STATUS_TEXT[step].detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';

export function Price({ price, originalPrice, className }: { price: number; originalPrice?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-baseline gap-2 tabular-nums', className)}>
      <span className="font-semibold">
        {originalPrice !== undefined && <span className="sr-only">Now </span>}
        {formatPrice(price)}
      </span>
      {originalPrice !== undefined && (
        <s className="text-[0.92em] text-muted">
          <span className="sr-only">Was </span>
          {formatPrice(originalPrice)}
        </s>
      )}
    </span>
  );
}

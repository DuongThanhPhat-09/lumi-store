import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';

interface PriceProps {
  price: number;
  originalPrice?: number;
  /** The product also comes in dearer configurations. */
  from?: boolean;
  className?: string;
}

/** Every price in the store is a sample price. The pages that show them say so. */
export function Price({ price, originalPrice, from = false, className }: PriceProps) {
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-2 tabular-nums', className)}>
      <span className="font-semibold">
        {originalPrice !== undefined && <span className="sr-only">Now </span>}
        {from && <span className="text-[0.88em] font-medium text-muted">From </span>}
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

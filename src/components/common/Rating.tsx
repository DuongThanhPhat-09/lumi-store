import { Star } from 'lucide-react';

/** Compact rating. Figures are synthetic sample data, as noted in the footer and on product pages. */
export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Star className="size-3.5 fill-ink text-ink" strokeWidth={0} aria-hidden="true" />
      <span className="sr-only">Rated {value.toFixed(1)} out of 5{count !== undefined && ` from ${count} sample reviews`}</span>
      <span aria-hidden="true" className="font-medium tabular-nums">
        {value.toFixed(1)}
      </span>
      {count !== undefined && (
        <span aria-hidden="true" className="text-muted tabular-nums">
          ({count})
        </span>
      )}
    </span>
  );
}

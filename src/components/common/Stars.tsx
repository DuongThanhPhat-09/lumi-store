import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Five stars filled up to the value. Decorative: the caller says the rating in words. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="relative">
          <Star className={cn('size-4 fill-neutral-300 text-neutral-300', className)} strokeWidth={0} />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.min(1, Math.max(0, value - star + 1)) * 100}%` }}>
            <Star className={cn('size-4 fill-ink text-ink', className)} strokeWidth={0} />
          </span>
        </span>
      ))}
    </span>
  );
}

import { Heart } from 'lucide-react';
import { useWishlist } from '@/hooks/use-wishlist';
import { cn } from '@/lib/cn';
import type { Product } from '@/types';

export function WishlistButton({ product, className }: { product: Product; className?: string }) {
  const { saved, toggle } = useWishlist(product);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${product.brand} ${product.name} to wishlist`}
      onClick={toggle}
      className={cn('grid size-11 place-items-center rounded-control transition-[background-color,scale] duration-200 hover:bg-white active:scale-90', className)}
    >
      {/* The light fill, or the light edge once saved, keeps the heart visible on top of a dark product. */}
      <Heart className={cn('size-5 transition-colors', saved ? 'fill-accent text-accent [filter:drop-shadow(0_0_1px_white)_drop-shadow(0_0_1px_white)]' : 'fill-surface/80 text-ink')} strokeWidth={1.6} aria-hidden="true" />
    </button>
  );
}

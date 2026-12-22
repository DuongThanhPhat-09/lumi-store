import { cn } from '@/lib/cn';
import { CARD_SIZES } from '@/lib/images';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  /** Number of leading cards whose images load immediately. */
  priorityCount?: number;
  /** "shop" leaves room for the filter sidebar. */
  layout?: 'full' | 'shop';
  headingLevel?: 'h2' | 'h3';
}

const columns = { full: 'md:grid-cols-3 lg:grid-cols-4', shop: 'md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3' };

export function ProductGrid({ products, priorityCount = 0, layout = 'full', headingLevel }: ProductGridProps) {
  return (
    <ul className={cn('product-grid gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-12', columns[layout])}>
      {products.map((product, index) => (
        // An explicit column: an implicit one is never narrower than the card's content, so the card would spill out.
        <li key={product.id} className="grid min-w-0 grid-cols-1">
          <ProductCard product={product} sizes={CARD_SIZES[layout]} priority={index < priorityCount} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

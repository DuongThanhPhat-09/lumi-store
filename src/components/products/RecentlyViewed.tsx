import { useState } from 'react';
import { SectionHeading } from '@/components/home/SectionHeading';
import { getProductById } from '@/lib/catalog';
import { useRecentlyViewedStore } from '@/stores/recently-viewed-store';
import { ProductGrid } from './ProductGrid';

/** Leaves the page out when there is nothing to show. The list is read once, so it does not shift while someone looks at it. */
export function RecentlyViewed({ exclude, limit = 4 }: { exclude?: string; limit?: number }) {
  const [productIds] = useState(() => useRecentlyViewedStore.getState().productIds);
  const products = productIds.flatMap((id) => (id === exclude ? [] : (getProductById(id) ?? []))).slice(0, limit);
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="recent-heading" className="shell pb-24">
      <SectionHeading id="recent-heading" title="Recently viewed" />
      <ProductGrid products={products} />
    </section>
  );
}

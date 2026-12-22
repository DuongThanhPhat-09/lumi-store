import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { SectionHeading } from '@/components/home/SectionHeading';
import { ProductGrid } from '@/components/products/ProductGrid';
import { products } from '@/data/products';
import { usePageTitle } from '@/hooks/use-page-title';
import { sortProducts } from '@/lib/product-filters';
import { useUiStore } from '@/stores/ui-store';

const suggestions = sortProducts(products, 'popular').slice(0, 4);

export default function NotFoundPage() {
  usePageTitle('Page not found');
  const open = useUiStore((state) => state.open);
  return (
    <div className="shell pb-24">
      <EmptyState
        as="h1"
        title="This page does not exist"
        action={
          <>
            <ButtonLink to="/">Go to homepage</ButtonLink>
            <Button
              variant="secondary"
              onClick={() => {
                open('search');
              }}
            >
              Search products
            </Button>
          </>
        }
      >
        The address may be mistyped, or the page may have moved.
      </EmptyState>
      <section aria-labelledby="popular-heading">
        <SectionHeading id="popular-heading" title="Popular right now" />
        <ProductGrid products={suggestions} />
      </section>
    </div>
  );
}

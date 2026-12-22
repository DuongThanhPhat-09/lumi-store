import { SlidersHorizontal } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ActiveFilters } from '@/components/products/ActiveFilters';
import { FilterPanel } from '@/components/products/FilterPanel';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ShopSearch } from '@/components/products/ShopSearch';
import { SortSelect } from '@/components/products/SortSelect';
import { categories, categoryName } from '@/data/categories';
import { useCatalogFilters } from '@/hooks/use-catalog-filters';
import { usePageTitle } from '@/hooks/use-page-title';
import { pluralize } from '@/lib/format';
import { useUiStore } from '@/stores/ui-store';

export default function ShopPage() {
  const { filters, results, counts, activeCount, update, clear } = useCatalogFilters();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultCount = useRef<HTMLParagraphElement>(null);
  const openOverlay = useUiStore((state) => state.open);

  const onlyCategory = filters.categories.length === 1 ? filters.categories[0] : undefined;
  const title = onlyCategory ? categoryName(onlyCategory) : 'All products';
  const tagline = categories.find((category) => category.id === onlyCategory)?.tagline ?? 'Everything we carry, from first headphones to a whole home.';
  usePageTitle(onlyCategory ? title : 'Shop');

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="text-title">{title}</h1>
      <p className="mt-3 text-muted">{tagline}</p>

      <div className="mt-8 grid gap-x-12 lg:mt-12 lg:grid-cols-[15rem_1fr] xl:gap-x-16">
        <aside aria-label="Filters" className="hidden lg:block">
          {/* Follows the page only where the whole panel fits. Otherwise it scrolls with the page, never inside itself. */}
          <div className="tall:sticky tall:top-22">
            <FilterPanel filters={filters} counts={counts} onChange={update} />
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 border-b border-line pb-5">
            <ShopSearch query={filters.query} onSearch={(query) => { update({ query }, { continuous: true }); }} />
            <Button variant="secondary" aria-haspopup="dialog" className="flex-1 big-text:basis-full max-sm:px-3! sm:flex-none lg:hidden" onClick={() => { setDrawerOpen(true); }}>
              <SlidersHorizontal className="size-4" strokeWidth={1.8} aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-white tabular-nums">
                  {activeCount}
                  <span className="sr-only"> selected</span>
                </span>
              )}
            </Button>
            <SortSelect value={filters.sort} onChange={(sort) => { update({ sort }); }} />
          </div>

          <div className="flex min-h-15 flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <p ref={resultCount} tabIndex={-1} role="status" className="text-sm font-medium tabular-nums">
              {pluralize(results.length, 'product')}
            </p>
            <ActiveFilters filters={filters} count={activeCount} onChange={update} onClear={clear} focusFallback={resultCount} />
          </div>

          {results.length > 0 ? (
            <ProductGrid products={results} priorityCount={4} layout="shop" headingLevel="h2" />
          ) : (
            <EmptyState
              title="No products match"
              action={
                <>
                  <Button
                    onClick={() => {
                      clear();
                      // This button disappears with the empty state.
                      resultCount.current?.focus();
                    }}
                  >
                    Clear all filters
                  </Button>
                  <Button variant="secondary" onClick={() => { openOverlay('finder'); }}>
                    Describe what you need
                  </Button>
                </>
              }
            >
              Nothing in the catalog fits every filter at once. Remove one or two, or start over.
            </EmptyState>
          )}
        </section>
      </div>

      <Dialog
        open={drawerOpen}
        onClose={closeDrawer}
        title="Filters"
        footer={
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
            <Button variant="secondary" onClick={clear} aria-disabled={activeCount === 0} className="aria-disabled:border-line aria-disabled:text-muted aria-disabled:hover:bg-transparent">
              Clear all
            </Button>
            <Button onClick={closeDrawer}>Show {pluralize(results.length, 'product')}</Button>
          </div>
        }
      >
        <div className="p-[min(1.5rem,7.5vw)]">
          <FilterPanel filters={filters} counts={counts} onChange={update} />
        </div>
      </Dialog>
    </div>
  );
}

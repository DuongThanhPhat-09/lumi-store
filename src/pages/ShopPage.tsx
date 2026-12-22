import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigationType } from 'react-router';
import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ActiveFilters } from '@/components/products/ActiveFilters';
import { FilterPanel } from '@/components/products/FilterPanel';
import { PageSizeSelect, ViewToggle } from '@/components/products/LayoutControls';
import { Pagination } from '@/components/products/Pagination';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ShopSearch } from '@/components/products/ShopSearch';
import { SortSelect } from '@/components/products/SortSelect';
import { categories, categoryName } from '@/data/categories';
import { useCatalogFilters } from '@/hooks/use-catalog-filters';
import { usePageTitle } from '@/hooks/use-page-title';
import { pluralize } from '@/lib/format';
import { useUiStore } from '@/stores/ui-store';

export default function ShopPage() {
  const { filters, results, paged, counts, activeCount, update, clear, setLayout, pageHref } = useCatalogFilters();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultCount = useRef<HTMLParagraphElement>(null);
  const openOverlay = useUiStore((state) => state.open);

  const query = filters.query.trim();
  const onlyCategory = filters.categories.length === 1 ? filters.categories[0] : undefined;
  const onlyBrand = filters.brands.length === 1 ? filters.brands[0] : undefined;
  const title = query ? `Results for “${query}”` : [onlyBrand, onlyCategory && categoryName(onlyCategory)].filter(Boolean).join(' ') || 'All products';
  const tagline = categories.find((category) => category.id === onlyCategory)?.tagline ?? 'Phones, computers, audio, cameras and more from well-known makers';
  usePageTitle([query || onlyCategory || onlyBrand ? title : 'Shop', paged.pageCount > 1 && paged.page > 1 && `Page ${paged.page}`].filter(Boolean).join(', '));

  // Another page starts at its top. Back and Forward are left to the browser history, which restores the old position.
  const shownPage = useRef(paged.page);
  const navigationType = useNavigationType();
  useEffect(() => {
    if (shownPage.current === paged.page) return;
    shownPage.current = paged.page;
    if (navigationType !== 'PUSH') return;
    resultCount.current?.focus({ preventScroll: true });
  }, [paged.page, navigationType]);

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="text-title wrap-anywhere">{title}</h1>
      <p className="mt-3 text-muted">{tagline}. All prices are sample prices.</p>

      <div className="mt-8 grid gap-x-12 lg:mt-12 lg:grid-cols-[15rem_1fr] xl:gap-x-16">
        <aside aria-label="Filters" className="hidden lg:block">
          <div>
            <FilterPanel filters={filters} counts={counts} onChange={update} />
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 border-b border-line pb-5">
            <ShopSearch query={filters.query} onSearch={(query) => { update({ query }, { continuous: true }); }} />
            <ViewToggle value={filters.view} onChange={(view) => { setLayout({ view }); }} />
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
              {paged.pageCount > 1 && <span className="font-normal text-muted">, showing {paged.from} to {paged.to}</span>}
            </p>
            <ActiveFilters filters={filters} count={activeCount} onChange={update} onClear={clear} focusFallback={resultCount} />
            {results.length > 0 && (
              <div className="ml-auto">
                <PageSizeSelect value={filters.pageSize} onChange={(pageSize) => { setLayout({ pageSize }); }} />
              </div>
            )}
          </div>

          {results.length > 0 ? (
            <>
              <ProductGrid products={paged.items} priorityCount={4} layout="shop" view={filters.view} headingLevel="h2" />
              <Pagination page={paged.page} pageCount={paged.pageCount} hrefFor={pageHref} />
            </>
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

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { products } from '@/data/products';
import { brands } from '@/lib/catalog';
import { activeFilterCount, EMPTY_FILTERS, facetCounts, paginate, parseFilters, queryProducts, serializeFilters, type ProductFilters, type ShopState } from '@/lib/product-filters';

export interface FilterUpdateOptions {
  /** For typing and dragging: updates the address without adding a history entry for every step. */
  continuous?: boolean;
}
export type UpdateFilters = (patch: Partial<ProductFilters>, options?: FilterUpdateOptions) => void;

const clearListeners = new Set<() => void>();

/** For fields that wait a moment before they apply a change: clearing everything has to drop that change too. */
export function useOnFiltersCleared(listener: () => void) {
  useEffect(() => {
    clearListeners.add(listener);
    return () => {
      clearListeners.delete(listener);
    };
  }, [listener]);
}

/** The URL is the single source of truth, so every filtered view and page can be bookmarked and shared. */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams();
  const state = useMemo(() => parseFilters(params, brands), [params]);
  const results = useMemo(() => queryProducts(products, state), [state]);
  const counts = useMemo(() => facetCounts(products, state), [state]);
  const paged = useMemo(() => paginate(results, state.page, state.pageSize), [results, state.page, state.pageSize]);

  // A search or price change can arrive from a timer that started several filters ago, so updates build on the latest address.
  const latest = useRef(params);
  useEffect(() => {
    latest.current = params;
  }, [params]);

  const change = useCallback(
    (patch: Partial<ShopState>, { continuous = false }: FilterUpdateOptions = {}) => {
      // A click has to show at once. Without flushSync the router may render it later, and the checkbox would flick back first.
      latest.current = serializeFilters({ ...parseFilters(latest.current, brands), ...patch });
      setParams(latest.current, { preventScrollReset: true, replace: continuous, flushSync: !continuous });
    },
    [setParams],
  );
  /** Any change to what is listed, or to its order, starts again on the first page. */
  const update = useCallback<UpdateFilters>(
    (patch, options) => {
      change({ ...patch, page: 1 }, options);
    },
    [change],
  );
  const clear = useCallback(() => {
    for (const listener of clearListeners) listener();
    update({ ...EMPTY_FILTERS, sort: state.sort });
  }, [update, state.sort]);
  const setLayout = useCallback(
    (patch: Partial<Pick<ShopState, 'view' | 'pageSize'>>) => {
      change(patch.pageSize === undefined ? patch : { ...patch, page: 1 });
    },
    [change],
  );
  /** Address of another page of the same results, for real links. */
  const pageHref = useCallback(
    (page: number) => {
      const search = serializeFilters({ ...state, page }).toString();
      return search ? `/shop?${search}` : '/shop';
    },
    [state],
  );

  return { filters: state, results, paged, counts, activeCount: activeFilterCount(state), update, clear, setLayout, pageHref };
}

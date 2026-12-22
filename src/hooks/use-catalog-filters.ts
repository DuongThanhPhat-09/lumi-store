import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { products } from '@/data/products';
import { brands } from '@/lib/catalog';
import { activeFilterCount, EMPTY_FILTERS, facetCounts, parseFilters, queryProducts, serializeFilters, type ProductFilters } from '@/lib/product-filters';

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

/** The URL is the single source of truth, so every filtered view can be bookmarked and shared. */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params, brands), [params]);
  const results = useMemo(() => queryProducts(products, filters), [filters]);

  const counts = useMemo(() => facetCounts(products, filters), [filters]);

  // A search or price change can arrive from a timer that started several filters ago, so updates build on the latest address.
  const latest = useRef(params);
  useEffect(() => {
    latest.current = params;
  }, [params]);

  const update = useCallback<UpdateFilters>(
    (patch, { continuous = false } = {}) => {
      // A click has to show at once. Without flushSync the router may render it later, and the checkbox would flick back first.
      latest.current = serializeFilters({ ...parseFilters(latest.current, brands), ...patch });
      setParams(latest.current, { preventScrollReset: true, replace: continuous, flushSync: !continuous });
    },
    [setParams],
  );
  const clear = useCallback(() => {
    for (const listener of clearListeners) listener();
    update({ ...EMPTY_FILTERS, sort: filters.sort });
  }, [update, filters.sort]);

  return { filters, results, counts, activeCount: activeFilterCount(filters), update, clear };
}

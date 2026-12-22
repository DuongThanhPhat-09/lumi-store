import { X } from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';
import { categoryName } from '@/data/categories';
import type { UpdateFilters } from '@/hooks/use-catalog-filters';
import { priceLabel, type ProductFilters } from '@/lib/product-filters';

interface ActiveFiltersProps {
  filters: ProductFilters;
  count: number;
  onChange: UpdateFilters;
  onClear: () => void;
  /** Takes focus when the last filter is removed, so keyboard users are not sent back to the top. */
  focusFallback: RefObject<HTMLElement | null>;
}

export function ActiveFilters({ filters, count, onChange, onClear, focusFallback }: ActiveFiltersProps) {
  const list = useRef<HTMLUListElement>(null);
  const refocus = useRef<number | null>(null);

  useEffect(() => {
    if (refocus.current === null) return;
    const buttons = list.current?.querySelectorAll('button') ?? [];
    const target = buttons[Math.min(refocus.current, buttons.length - 1)] ?? focusFallback.current;
    refocus.current = null;
    target?.focus({ preventScroll: true });
  }, [filters, focusFallback]);

  if (count === 0) return null;
  const chips: { key: string; label: string; patch: Partial<ProductFilters> }[] = [
    ...(filters.query.trim() ? [{ key: 'query', label: `“${filters.query.trim()}”`, patch: { query: '' } }] : []),
    ...filters.categories.map((id) => ({ key: id, label: categoryName(id), patch: { categories: filters.categories.filter((item) => item !== id) } })),
    ...filters.brands.map((brand) => ({ key: brand, label: brand, patch: { brands: filters.brands.filter((item) => item !== brand) } })),
    ...(filters.minPrice !== null || filters.maxPrice !== null ? [{ key: 'price', label: priceLabel(filters.minPrice, filters.maxPrice), patch: { minPrice: null, maxPrice: null } }] : []),
    ...(filters.minRating !== null ? [{ key: 'rating', label: `Rated ${filters.minRating.toFixed(1)} and up`, patch: { minRating: null } }] : []),
    ...(filters.minDiscount !== null ? [{ key: 'discount', label: `${filters.minDiscount}% off or more`, patch: { minDiscount: null } }] : []),
    ...(filters.inStockOnly ? [{ key: 'stock', label: 'In stock', patch: { inStockOnly: false } }] : []),
  ];
  return (
    <>
      <ul ref={list} aria-label="Active filters" className="flex flex-wrap gap-2">
        {chips.map((chip, index) => (
          <li key={chip.key} className="max-w-full min-w-0">
            <button
              type="button"
              aria-label={`Remove filter: ${chip.label}`}
              onClick={() => {
                refocus.current = index;
                onChange(chip.patch);
              }}
              className="flex min-h-9 max-w-full items-center gap-1.5 rounded-control border border-line bg-surface py-1.5 pr-2 pl-3 text-left text-sm font-medium transition-colors hover:border-ink max-lg:min-h-10"
            >
              <span className="min-w-0 wrap-anywhere">{chip.label}</span>
              <X className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          refocus.current = 0;
          onClear();
        }}
        className="h-9 text-sm font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink max-lg:h-10"
      >
        Clear all
      </button>
    </>
  );
}

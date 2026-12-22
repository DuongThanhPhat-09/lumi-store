import type { ReactNode } from 'react';
import { categories } from '@/data/categories';
import type { UpdateFilters } from '@/hooks/use-catalog-filters';
import { brands, priceBounds } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import type { FacetCounts, ProductFilters } from '@/lib/product-filters';
import { PriceRange } from './PriceRange';

interface FilterPanelProps {
  filters: ProductFilters;
  counts: FacetCounts;
  onChange: UpdateFilters;
}

const toggled = <T,>(list: readonly T[], value: T): T[] => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-6 first:border-t-0 first:pt-0 last:pb-0 lg:py-4">
      <legend className="float-left mb-2 w-full text-sm font-semibold lg:mb-1.5">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

/** Touch-sized rows in the drawer, tighter rows for a mouse in the sidebar. */
function Check({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  const empty = count === 0 && !checked;
  return (
    <label className={cn('group flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem] lg:min-h-8 lg:gap-2.5 lg:text-sm', empty && 'text-muted')}>
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4.5 shrink-0 cursor-pointer accent-ink lg:size-4" />
      <span className={cn('min-w-0 flex-1 underline-offset-4 group-hover:underline', checked && 'font-semibold')}>{label}</span>
      {count !== undefined && (
        <span className="text-sm text-muted tabular-nums lg:text-[0.8125rem]">
          {count}
          <span className="sr-only"> {count === 1 ? 'product' : 'products'}</span>
        </span>
      )}
    </label>
  );
}

/** Shared by the desktop sidebar and the mobile drawer. */
export function FilterPanel({ filters, counts, onChange }: FilterPanelProps) {
  return (
    <div>
      <Group title="Category">
        {categories.map(({ id, name }) => (
          <Check
            key={id}
            label={name}
            count={counts.categories[id]}
            checked={filters.categories.includes(id)}
            onChange={() => {
              onChange({ categories: toggled(filters.categories, id) });
            }}
          />
        ))}
      </Group>
      <Group title="Brand">
        <div className="grid grid-cols-2 gap-x-6 big-text:grid-cols-1 lg:gap-x-4">
          {brands.map((brand) => (
            <Check
              key={brand}
              label={brand}
              count={counts.brands[brand] ?? 0}
              checked={filters.brands.includes(brand)}
              onChange={() => {
                onChange({ brands: toggled(filters.brands, brand) });
              }}
            />
          ))}
        </div>
      </Group>
      <Group title="Price">
        <PriceRange
          bounds={priceBounds}
          min={filters.minPrice}
          max={filters.maxPrice}
          onCommit={(minPrice, maxPrice) => {
            onChange({ minPrice, maxPrice }, { continuous: true });
          }}
        />
      </Group>
      <Group title="Availability">
        <Check
          label="In stock only"
          checked={filters.inStockOnly}
          onChange={() => {
            onChange({ inStockOnly: !filters.inStockOnly });
          }}
        />
      </Group>
    </div>
  );
}

import { ChevronDown, LayoutGrid, List } from 'lucide-react';
import { cn } from '@/lib/cn';
import { PAGE_SIZES, VIEWS, type PageSize, type ShopView } from '@/lib/product-filters';

const names: Record<ShopView, string> = { grid: 'Grid view', list: 'List view' };
const icons = { grid: LayoutGrid, list: List };

export function ViewToggle({ value, onChange }: { value: ShopView; onChange: (view: ShopView) => void }) {
  return (
    <div role="group" aria-label="Layout" className="flex rounded-control border border-control bg-surface p-0.5">
      {VIEWS.map((view) => {
        const Icon = icons[view];
        return (
          <button
            key={view}
            type="button"
            aria-label={names[view]}
            aria-pressed={view === value}
            onClick={() => {
              onChange(view);
            }}
            className={cn('grid size-9.5 place-items-center rounded-[4px] transition-colors', view === value ? 'bg-ink text-white' : 'hover:bg-ink/5')}
          >
            <Icon className="size-4.5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

export function PageSizeSelect({ value, onChange }: { value: PageSize; onChange: (size: PageSize) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      Per page
      <span className="relative">
        <select
          value={value}
          onChange={(event) => {
            const size = PAGE_SIZES.find((option) => String(option) === event.target.value);
            if (size) onChange(size);
          }}
          className="h-9 appearance-none rounded-control border border-control bg-surface pr-8 pl-3 text-sm font-semibold text-ink transition-colors hover:border-ink max-lg:h-11"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink" strokeWidth={2} aria-hidden="true" />
      </span>
    </label>
  );
}

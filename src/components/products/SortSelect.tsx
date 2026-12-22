import { ChevronDown } from 'lucide-react';
import { SORT_OPTIONS, type SortId } from '@/lib/product-filters';

export function SortSelect({ value, onChange }: { value: SortId; onChange: (value: SortId) => void }) {
  return (
    <div className="relative flex-[1.2] sm:flex-none">
      <select
        aria-label="Sort products"
        value={value}
        onChange={(event) => {
          const option = SORT_OPTIONS.find((item) => item.id === event.target.value);
          if (option) onChange(option.id);
        }}
        className="h-11 w-full appearance-none text-ellipsis rounded-control border border-control bg-surface pr-8 pl-3 sm:pr-10 sm:pl-4 text-sm font-semibold transition-colors hover:border-ink focus-visible:outline-offset-0"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 sm:right-3 -translate-y-1/2" strokeWidth={1.8} aria-hidden="true" />
    </div>
  );
}

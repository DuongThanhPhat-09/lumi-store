import { useId } from 'react';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import type { Product, ProductOption } from '@/types';

interface OptionPickerProps {
  product: Product;
  selected: ProductOption;
  onSelect: (option: ProductOption) => void;
}

/** Storage and similar configurations. A native radio group, so arrow keys move between them. */
export function OptionPicker({ product, selected, onSelect }: OptionPickerProps) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm">
        <span className="font-semibold">{product.optionLabel}:</span> {selected.name}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.options.map((option) => (
          <label
            key={option.id}
            className={cn(
              'relative flex min-h-12 cursor-pointer flex-col justify-center rounded-control border border-control/60 bg-surface px-4 py-1.5 text-sm transition-colors hover:border-ink has-checked:border-ink has-checked:ring-1 has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
              option.soldOut && 'text-muted',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={option.id === selected.id}
              onChange={() => {
                onSelect(option);
              }}
              aria-label={option.soldOut ? `${option.name}, sold out` : option.name}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            <span className={cn('font-semibold', option.soldOut && 'line-through')}>{option.name}</span>
            {option.extra > 0 && !option.soldOut && <span className="text-xs text-muted">+{formatPrice(option.extra)}</span>}
            {option.soldOut && <span className="text-xs">Sold out</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

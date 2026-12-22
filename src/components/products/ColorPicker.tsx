import { Check } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/lib/cn';
import type { Product, ProductColor } from '@/types';

interface ColorPickerProps {
  product: Product;
  selected: ProductColor;
  onSelect: (color: ProductColor) => void;
}

/** Perceived brightness, to keep the check mark readable on every swatch. */
function isDark(hex: string): boolean {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 < 150;
}

/** Native radio group, so arrow keys move between finishes. */
export function ColorPicker({ product, selected, onSelect }: ColorPickerProps) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm">
        <span className="font-semibold">Color:</span> {selected.name}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.colors.map((color) => {
          const soldOut = color.stock === 0;
          return (
            <label key={color.id} className="relative grid size-11 cursor-pointer place-items-center" title={soldOut ? `${color.name} (sold out)` : color.name}>
              <input
                type="radio"
                name={name}
                value={color.id}
                checked={color.id === selected.id}
                // Quick add opens with focus here. Dialog looks for this, so it does nothing on the product page.
                data-autofocus={color.id === selected.id || undefined}
                onChange={() => {
                  onSelect(color);
                }}
                aria-label={soldOut ? `${color.name}, sold out` : color.name}
                className="absolute inset-0 cursor-pointer appearance-none rounded-full border border-transparent transition-colors checked:border-2 checked:border-ink hover:border-control checked:hover:border-ink focus-visible:rounded-full"
              />
              <span className={cn('pointer-events-none relative size-8 forced-color-adjust-none overflow-hidden rounded-full ring-1 ring-ink/15 ring-inset', soldOut && 'opacity-60')} style={{ backgroundColor: color.hex }}>
                {color.id === selected.id && !soldOut && <Check className={cn('absolute inset-0 m-auto size-4', isDark(color.hex) ? 'text-white' : 'text-ink')} strokeWidth={2.5} aria-hidden="true" />}
                {soldOut && <span className="absolute top-1/2 left-1/2 h-0.5 w-10 -translate-1/2 -rotate-45 bg-ink ring-1 ring-white/70" />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

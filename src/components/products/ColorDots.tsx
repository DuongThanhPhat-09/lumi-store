import type { ProductColor } from '@/types';

/** Read-only summary of the finishes a product comes in. */
export function ColorDots({ colors }: { colors: ProductColor[] }) {
  if (colors.length < 2) return null;
  return (
    <span className="flex items-center gap-1.5" role="img" aria-label={`Available in ${colors.map((color) => color.name).join(', ')}`}>
      {colors.map((color) => (
        <span key={color.id} className="size-3 forced-color-adjust-none rounded-full ring-1 ring-ink/15 ring-inset" style={{ backgroundColor: color.hex }} />
      ))}
    </span>
  );
}

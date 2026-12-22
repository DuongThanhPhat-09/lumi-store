import { Picture } from '@/components/common/Picture';
import { formatPrice } from '@/lib/format';
import { productAlt, productImage } from '@/lib/images';
import type { CartLine } from '@/types';

/** Read-only list used in checkout and on the confirmation page. */
export function OrderItems({ lines }: { lines: CartLine[] }) {
  return (
    <ul className="my-6 flex flex-col gap-4">
      {lines.map((line) => (
        <li key={line.key} className="flex items-center gap-4">
          <div className="size-16 shrink-0 overflow-hidden rounded-tile bg-tile">
            <Picture image={productImage(line.product.slug, line.color.id)} alt={productAlt(line.product, line.color)} sizes="64px" className="size-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold tracking-tight">
              {line.product.brand} {line.product.name}
            </p>
            <p className="text-sm text-muted">
              {line.color.name}, quantity {line.quantity}
            </p>
          </div>
          <p className="tabular-nums">{formatPrice(line.lineTotal)}</p>
        </li>
      ))}
    </ul>
  );
}

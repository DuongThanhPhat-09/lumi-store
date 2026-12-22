import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { variantName } from '@/lib/cart';
import { fullName, getColor, getProductById } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER, variantAlt, variantImage } from '@/lib/images';
import type { CartLine, OrderLine } from '@/types';

interface OrderItemsProps {
  lines: readonly (CartLine | OrderLine)[];
  /** Links each product that is still in the catalog. */
  linked?: boolean;
}

/** Read-only list used in checkout and for demo orders. */
export function OrderItems({ lines, linked = false }: OrderItemsProps) {
  return (
    <ul className="my-6 flex flex-col gap-4">
      {lines.map((line) => {
        // Orders keep a copy of the text, because the catalog may have changed since.
        const product = getProductById(line.productId);
        const color = product && getColor(product, line.colorId);
        const name = 'product' in line ? fullName(line.product) : line.name;
        const variant = 'product' in line ? variantName(line) : line.variant;
        return (
          <li key={`${line.productId}:${line.colorId}:${line.optionId}`} className="flex items-center gap-4">
            <div className="size-16 shrink-0 overflow-hidden rounded-tile bg-tile">
              <Picture image={product ? variantImage(product, color) : PLACEHOLDER} alt={product ? variantAlt(product, color) : ''} sizes="64px" className="size-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold tracking-tight">
                {linked && product ? (
                  <Link to={`/product/${product.slug}`} className="underline-offset-4 hover:underline">
                    {name}
                  </Link>
                ) : (
                  name
                )}
              </p>
              <p className="text-sm text-muted">
                {variant}, quantity {line.quantity}
              </p>
            </div>
            <p className="tabular-nums">{formatPrice(line.unitPrice * line.quantity)}</p>
          </li>
        );
      })}
    </ul>
  );
}

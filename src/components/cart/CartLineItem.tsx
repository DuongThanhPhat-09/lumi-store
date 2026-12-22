import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { focusNeighbor } from '@/lib/focus-neighbor';
import { MAX_PER_LINE, maxQuantity } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { productAlt, productImage } from '@/lib/images';
import { useCartStore } from '@/stores/cart-store';
import type { CartLine } from '@/types';

interface CartLineItemProps {
  line: CartLine;
  /** Keeps the outline in order: h2 under the page title, h3 under the drawer title. */
  headingLevel?: 'h2' | 'h3';
  onNavigate?: () => void;
}

export function CartLineItem({ line, headingLevel: Heading = 'h3', onNavigate }: CartLineItemProps) {
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const { product, color, quantity } = line;
  const max = maxQuantity(product.id, color.id);
  const to = `/product/${product.slug}?color=${color.id}`;

  return (
    <li tabIndex={-1} className="flex flex-wrap gap-4 border-b border-line py-6 last:border-b-0 sm:gap-5">
      <div className="size-24 shrink-0 overflow-hidden rounded-tile bg-tile sm:size-28">
        <Picture image={productImage(product.slug, color.id)} alt={productAlt(product, color)} sizes="112px" className="size-full object-contain" />
      </div>
      <div className="flex min-w-0 flex-1 basis-36 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-x-3">
          <div className="min-w-0 flex-1 basis-24">
            <Heading className="tracking-tight">
              <Link to={to} onClick={onNavigate} className="underline-offset-4 hover:underline">
                {product.brand} {product.name}
              </Link>
            </Heading>
            <p className="mt-0.5 text-sm text-muted">
              {color.name}
              {quantity > 1 && `, ${formatPrice(product.price)} each`}
            </p>
          </div>
          <p className="ml-auto font-semibold tabular-nums">{formatPrice(line.lineTotal)}</p>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <QuantityStepper
            value={quantity}
            max={max}
            label={`${product.name}, ${color.name}`}
            onChange={(next) => {
              setQuantity(product.id, color.id, next);
            }}
          />
          <button
            type="button"
            onClick={(event) => {
              const row = event.currentTarget.closest('li');
              if (row) focusNeighbor(row);
              remove(product.id, color.id);
            }}
            aria-label={`Remove ${product.name} in ${color.name}`}
            className="h-11 text-sm text-muted underline underline-offset-4 transition-colors hover:text-ink"
          >
            Remove
          </button>
        </div>
        {quantity >= max && <p className="mt-2 text-sm text-muted">{max < MAX_PER_LINE ? `Only ${max} available.` : `Limit of ${max} per order.`}</p>}
      </div>
    </li>
  );
}

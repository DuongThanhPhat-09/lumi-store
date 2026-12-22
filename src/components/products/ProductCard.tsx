import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { Price } from '@/components/common/Price';
import { Rating } from '@/components/common/Rating';
import { needsChoice, useQuickAdd } from '@/hooks/use-quick-add';
import { defaultColor, defaultOption, discountPercent, fullName, isAvailable, priceOf } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { CARD_SIZES, imageAlt, imageFor, productImage } from '@/lib/images';
import type { Product } from '@/types';
import { ColorDots } from './ColorDots';
import { WishlistButton } from './WishlistButton';

interface ProductCardProps {
  product: Product;
  sizes?: string;
  priority?: boolean;
  headingLevel?: 'h2' | 'h3';
  /** Leave out the button where the page has its own way to add the product. */
  hideQuickAdd?: boolean;
  /** "list" puts the photo beside the text and adds the summary. */
  layout?: 'grid' | 'list';
}

export function ProductCard({ product, sizes = CARD_SIZES.full, priority, headingLevel: Heading = 'h3', hideQuickAdd = false, layout = 'grid' }: ProductCardProps) {
  const quickAdd = useQuickAdd();
  const chooses = needsChoice(product);
  const first = imageFor(product, defaultColor(product));
  const second = product.images.find((image) => image !== first);
  const available = isAvailable(product);
  const isList = layout === 'list';
  // The second photo is only fetched once someone shows interest in the card.
  const [previewing, setPreviewing] = useState(false);
  const discount = discountPercent(product);
  const { price, originalPrice } = priceOf(product, defaultOption(product));

  return (
    <article
      className={cn('group relative flex', isList ? 'gap-4 sm:gap-6' : 'flex-col')}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' && second) setPreviewing(true);
      }}
    >
      <div className={cn('relative aspect-square overflow-hidden rounded-tile bg-tile', isList && 'w-28 shrink-0 self-start xs:w-36 sm:w-52')}>
        <Picture image={productImage(product, first)} alt={imageAlt(product, first)} sizes={isList ? '(min-width: 640px) 208px, 144px' : sizes} priority={priority} className="absolute inset-0 size-full object-cover" />
        {previewing && second && (
          <Picture
            image={productImage(product, second)}
            alt=""
            sizes={isList ? '208px' : sizes}
            className="absolute inset-0 size-full object-cover duration-500 not-group-hover:opacity-0"
          />
        )}
        {!available && <p className="absolute bottom-2 left-2 rounded-[4px] bg-surface px-2.5 py-1 text-xs font-semibold sm:bottom-3 sm:left-3">Sold out</p>}
        {available && discount > 0 && <p className="absolute top-2 left-2 rounded-[4px] bg-ink px-2 py-1 text-xs font-semibold text-white big-text:top-13 sm:top-3 sm:left-3 sm:px-2.5">Save {discount}%</p>}
        {!isList && available && !hideQuickAdd && <QuickAddButton product={product} chooses={chooses} onAdd={() => quickAdd(product)} />}
      </div>

      <div className={cn('flex min-w-0 flex-1 flex-col gap-1', isList ? 'pr-10 sm:py-2' : 'pt-4')}>
        <div className={cn('flex items-center gap-x-3 gap-y-1', isList ? 'flex-wrap' : 'justify-between')}>
          <p className="truncate text-sm text-muted">{product.brand}</p>
          <Rating value={product.rating} />
        </div>
        <Heading className="line-clamp-2 wrap-break-word text-base leading-snug tracking-tight sm:text-[1.0625rem]">
          <Link to={`/product/${product.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </Heading>
        <p className="line-clamp-1 text-sm text-muted big-text:line-clamp-none">{product.type}</p>
        {isList && <p className="mt-1 line-clamp-2 max-w-prose text-[0.9375rem] text-soft max-sm:hidden">{product.shortDescription}</p>}
        <div className={cn('mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-2', !isList && 'justify-between')}>
          <Price price={price} originalPrice={originalPrice} from={product.options.length > 1} className="text-[0.9375rem]" />
          <ColorDots colors={product.colors} />
        </div>
        {isList && available && !hideQuickAdd && (
          <button
            type="button"
            aria-haspopup={chooses ? 'dialog' : undefined}
            aria-label={`${chooses ? 'Quick add' : 'Add to cart:'} ${fullName(product)}`}
            onClick={() => {
              quickAdd(product);
            }}
            className="relative z-10 mt-2 flex h-11 w-fit items-center gap-1.5 rounded-control border border-control/60 bg-surface px-4 text-sm font-semibold transition-colors hover:border-ink"
          >
            <Plus className="size-4.5" strokeWidth={2} aria-hidden="true" />
            {chooses ? 'Quick add' : 'Add to cart'}
          </button>
        )}
      </div>
      <WishlistButton product={product} className={cn('absolute', isList ? '-top-1 right-0' : 'top-1.5 right-1.5')} />
    </article>
  );
}

function QuickAddButton({ product, chooses, onAdd }: { product: Product; chooses: boolean; onAdd: () => void }) {
  return (
    <button
      type="button"
      aria-haspopup={chooses ? 'dialog' : undefined}
      aria-label={`${chooses ? 'Quick add' : 'Add to cart:'} ${fullName(product)}`}
      onClick={onAdd}
      className="absolute right-2 bottom-2 z-10 flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-control bg-surface px-3 text-sm font-semibold transition-[opacity,translate,background-color,scale] duration-300 ease-out-soft focus-visible:translate-y-0! focus-visible:opacity-100! active:scale-95 lg:pointer-fine:left-2 lg:pointer-fine:translate-y-2 lg:pointer-fine:bg-ink lg:pointer-fine:text-white lg:pointer-fine:opacity-0 lg:pointer-fine:group-hover:translate-y-0 lg:pointer-fine:group-hover:opacity-100 lg:pointer-fine:hover:bg-neutral-700"
    >
      <Plus className="size-4.5" strokeWidth={2} aria-hidden="true" />
      <span className="hidden lg:pointer-fine:inline">{chooses ? 'Quick add' : 'Add to cart'}</span>
    </button>
  );
}

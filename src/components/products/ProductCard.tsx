import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { Price } from '@/components/common/Price';
import { Rating } from '@/components/common/Rating';
import { needsColorChoice, useQuickAdd } from '@/hooks/use-quick-add';
import { defaultColor, isAvailable } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { CARD_SIZES, productAlt, productImage } from '@/lib/images';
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
}

export function ProductCard({ product, sizes = CARD_SIZES.full, priority, headingLevel: Heading = 'h3', hideQuickAdd = false }: ProductCardProps) {
  const quickAdd = useQuickAdd();
  const choosesColor = needsColorChoice(product);
  const color = defaultColor(product);
  const available = isAvailable(product);
  // The second angle is only fetched once someone shows interest in the card.
  const [previewing, setPreviewing] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);

  return (
    <article
      className="group relative flex flex-col"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setPreviewing(true);
      }}
    >
      <div className="relative aspect-square overflow-hidden rounded-tile bg-tile">
        <Picture
          image={productImage(product.slug, color.id)}
          alt={productAlt(product, color)}
          sizes={sizes}
          priority={priority}
          // The images are transparent, so this one has to leave once the second angle can take its place.
          className={cn('absolute inset-0 size-full object-contain', previewReady && 'group-hover:opacity-0')}
        />
        {previewing && (
          <Picture
            image={productImage(product.slug, color.id, 1)}
            alt=""
            sizes={sizes}
            onReady={() => {
              setPreviewReady(true);
            }}
            className="absolute inset-0 size-full object-contain duration-500 not-group-hover:opacity-0"
          />
        )}
        {!available && <p className="absolute bottom-3 left-3 rounded-[4px] bg-surface px-2.5 py-1 text-xs font-semibold">Sold out</p>}
        {available && product.originalPrice !== undefined && (
          <p className="absolute top-3 left-3 rounded-[4px] bg-ink big-text:top-13 px-2.5 py-1 text-xs font-semibold text-white">Save {Math.round((1 - product.price / product.originalPrice) * 100)}%</p>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm text-muted">{product.brand}</p>
          <Rating value={product.rating} />
        </div>
        <Heading className="line-clamp-2 wrap-break-word text-base leading-snug tracking-tight sm:text-[1.0625rem]">
          <Link to={`/product/${product.slug}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </Heading>
        <p className="line-clamp-1 text-sm text-muted big-text:line-clamp-none">{product.type}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-2">
          <Price price={product.price} originalPrice={product.originalPrice} className="text-[0.9375rem]" />
          <ColorDots colors={product.colors} />
        </div>
      </div>

      <WishlistButton product={product} className="absolute top-1.5 right-1.5" />
      {available && !hideQuickAdd && (
        <div className="pointer-events-none absolute inset-x-0 top-0 aspect-square">
          <button
            type="button"
            aria-haspopup={choosesColor ? 'dialog' : undefined}
            aria-label={choosesColor ? `Quick add ${product.brand} ${product.name}` : `Add to cart: ${product.brand} ${product.name}`}
            onClick={() => {
              quickAdd(product);
            }}
            className="pointer-events-auto absolute right-2 bottom-2 flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-control bg-surface px-3 text-sm font-semibold transition-[opacity,translate,background-color,scale] duration-300 ease-out-soft lg:pointer-fine:bg-ink lg:pointer-fine:text-white lg:pointer-fine:hover:bg-neutral-700 focus-visible:translate-y-0! focus-visible:opacity-100! active:scale-95 lg:pointer-fine:left-2 lg:pointer-fine:translate-y-2 lg:pointer-fine:opacity-0 lg:pointer-fine:group-hover:translate-y-0 lg:pointer-fine:group-hover:opacity-100"
          >
            <Plus className="size-4.5" strokeWidth={2} aria-hidden="true" />
            <span className="hidden lg:pointer-fine:inline">{choosesColor ? 'Quick add' : 'Add to cart'}</span>
          </button>
        </div>
      )}
    </article>
  );
}

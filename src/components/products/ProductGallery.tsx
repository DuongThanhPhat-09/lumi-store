import { ZoomIn } from 'lucide-react';
import { useState } from 'react';
import { Picture } from '@/components/common/Picture';
import { useSwipe } from '@/hooks/use-swipe';
import { cn } from '@/lib/cn';
import { PRODUCT_MAIN_SIZES, productAlt, productImage } from '@/lib/images';
import type { Product, ProductColor } from '@/types';
import { CrossfadeImage } from './CrossfadeImage';
import { ImageZoom } from './ImageZoom';

export function ProductGallery({ product, color }: { product: Product; color: ProductColor }) {
  const [view, setView] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const total = product.views.length;
  const swipe = useSwipe((direction) => {
    setView((view + direction + total) % total);
  });

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      {/* The height limit keeps the whole product in view on a phone held sideways. */}
      <div className="group relative aspect-square w-full max-lg:max-h-[max(14rem,calc(100svh-11rem))] touch-pan-y touch-pinch-zoom overflow-hidden rounded-tile bg-tile" {...swipe}>
        <CrossfadeImage image={productImage(product.slug, color.id, view)} alt={productAlt(product, color, view)} sizes={PRODUCT_MAIN_SIZES} />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Zoom image ${view + 1} of ${total}`}
          onClick={() => {
            setZoomOpen(true);
          }}
          className="absolute inset-0 cursor-zoom-in rounded-tile focus-visible:-outline-offset-2"
        >
          <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-control bg-surface transition-colors group-hover:bg-ink group-hover:text-white">
            <ZoomIn className="size-5" strokeWidth={1.7} aria-hidden="true" />
          </span>
        </button>
      </div>
      <ul className="flex gap-2 sm:gap-3 lg:w-20 lg:shrink-0 lg:flex-col" aria-label="Product images">
        {product.views.map((item, index) => (
          <li key={item.description} className="w-20">
            <button
              type="button"
              aria-label={`Show image ${index + 1} of ${total}: ${item.description}`}
              aria-current={index === view}
              onClick={() => {
                setView(index);
              }}
              className={cn('block aspect-square w-full overflow-hidden rounded-tile border bg-tile transition-colors', index === view ? 'border-ink forced-colors:border-[Highlight]' : 'border-transparent hover:border-control')}
            >
              <Picture image={productImage(product.slug, color.id, index)} alt="" sizes="80px" className="size-full object-contain" />
            </button>
          </li>
        ))}
      </ul>
      <ImageZoom
        open={zoomOpen}
        onClose={() => {
          setZoomOpen(false);
        }}
        product={product}
        color={color}
        view={view}
        onViewChange={setView}
      />
    </div>
  );
}

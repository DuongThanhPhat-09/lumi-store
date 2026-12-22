import { ZoomIn } from 'lucide-react';
import { useState } from 'react';
import { Picture } from '@/components/common/Picture';
import { useSwipe } from '@/hooks/use-swipe';
import { cn } from '@/lib/cn';
import { imageAlt, imageFor, PRODUCT_MAIN_SIZES, productImage } from '@/lib/images';
import type { Product, ProductColor } from '@/types';
import { CrossfadeImage } from './CrossfadeImage';
import { ImageZoom } from './ImageZoom';
import { PhotoCredit } from './PhotoCredit';

const startView = (product: Product, color: ProductColor) => Math.max(0, product.images.findIndex((image) => image === imageFor(product, color)));

export function ProductGallery({ product, color }: { product: Product; color: ProductColor }) {
  const [view, setView] = useState(() => startView(product, color));
  const [shownColor, setShownColor] = useState(color.id);
  const [zoomOpen, setZoomOpen] = useState(false);
  // Choosing another finish shows its photo, if there is one. Otherwise the gallery stays where it is.
  if (color.id !== shownColor) {
    setShownColor(color.id);
    if (product.images.some((image) => image.colorId === color.id)) setView(startView(product, color));
  }

  const total = product.images.length;
  const image = product.images[view];
  const swipe = useSwipe((direction) => {
    if (total > 1) setView((view + direction + total) % total);
  });
  const pictured = image?.colorId ? product.colors.find((item) => item.id === image.colorId) : undefined;

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
        {/* The height limit keeps the whole product in view on a phone held sideways. */}
        <div className="group relative aspect-square w-full max-lg:max-h-[max(14rem,calc(100svh-11rem))] touch-pan-y touch-pinch-zoom overflow-hidden rounded-tile bg-tile" {...swipe}>
          <CrossfadeImage image={productImage(product, image)} alt={imageAlt(product, image)} sizes={PRODUCT_MAIN_SIZES} />
          {image && (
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
          )}
        </div>
        {total > 1 && (
          <ul className="flex gap-2 sm:gap-3 lg:w-20 lg:shrink-0 lg:flex-col" aria-label="Product images">
            {product.images.map((item, index) => (
              <li key={item.id} className="w-20">
                <button
                  type="button"
                  aria-label={`Show image ${index + 1} of ${total}: ${item.alt}`}
                  aria-current={index === view}
                  onClick={() => {
                    setView(index);
                  }}
                  className={cn('block aspect-square w-full overflow-hidden rounded-tile border-2 bg-tile transition-colors', index === view ? 'border-ink forced-colors:border-[Highlight]' : 'border-transparent hover:border-control')}
                >
                  <Picture image={productImage(product, item)} alt="" sizes="80px" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={cn('mt-3 space-y-1 text-sm text-muted', total > 1 && 'lg:pl-24')}>
        {image && pictured?.id !== color.id && product.colors.length > 1 && (
          <p>{pictured ? `The photo shows ${pictured.name}, not ${color.name}.` : 'The photo may show a different finish from the one selected.'}</p>
        )}
        <PhotoCredit slug={product.slug} image={image} />
      </div>
      {image && (
        <ImageZoom
          open={zoomOpen}
          onClose={() => {
            setZoomOpen(false);
          }}
          product={product}
          view={view}
          onViewChange={setView}
        />
      )}
    </div>
  );
}

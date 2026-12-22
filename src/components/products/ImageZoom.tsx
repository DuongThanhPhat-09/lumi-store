import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { Dialog } from '@/components/common/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { useSwipe } from '@/hooks/use-swipe';
import { cn } from '@/lib/cn';
import { imageAlt, productImage } from '@/lib/images';
import type { Product } from '@/types';
import { CrossfadeImage } from './CrossfadeImage';

interface ImageZoomProps {
  open: boolean;
  onClose: () => void;
  product: Product;
  view: number;
  onViewChange: (view: number) => void;
}

/** Full-screen viewer. Only the image being looked at is downloaded, at the size it is shown. */
export function ImageZoom({ open, ...props }: ImageZoomProps) {
  return (
    <Dialog open={open} onClose={props.onClose} title={`${props.product.name} images`} placement="full" bare>
      <Viewer {...props} />
    </Dialog>
  );
}

const PAN_STEP = 140;
const FIT_SIZES = '(min-width: 992px) and (min-height: 992px) 992px, (orientation: portrait) 100vw, 100vh';
const MAGNIFIED_SIZES = '1400px';
const control = 'absolute! bg-surface! hover:bg-ink! hover:text-white';

function Viewer({ onClose, product, view, onViewChange }: Omit<ImageZoomProps, 'open'>) {
  const [magnified, setMagnified] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  /** Point of the image, from 0 to 1, that should end up in the middle after zooming in. */
  const focus = useRef({ x: 0.5, y: 0.5 });
  const dragged = useRef(false);
  const total = product.images.length;

  const show = (step: 1 | -1) => {
    setMagnified(false);
    onViewChange((view + step + total) % total);
  };
  const swipe = useSwipe((direction) => {
    if (!magnified) show(direction);
  });

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node || !magnified) return;
    node.scrollLeft = focus.current.x * node.scrollWidth - node.clientWidth / 2;
    node.scrollTop = focus.current.y * node.scrollHeight - node.clientHeight / 2;
  }, [magnified]);

  const toggleAt = (event: MouseEvent) => {
    if (dragged.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    focus.current = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    setMagnified(!magnified);
  };
  // Touch scrolls natively. This gives a mouse the same grab-and-move feel.
  const pan = (event: PointerEvent) => {
    if (!magnified || event.pointerType !== 'mouse' || event.buttons !== 1) return;
    if (Math.abs(event.movementX) + Math.abs(event.movementY) > 1) dragged.current = true;
    stage.current?.scrollBy(-event.movementX, -event.movementY);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Partial<Record<string, [number, number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    if (magnified) stage.current?.scrollBy({ left: move[0] * PAN_STEP, top: move[1] * PAN_STEP });
    else if (move[0] === 1 || move[0] === -1) show(move[0]);
  };

  return (
    <div className="relative h-full bg-tile" onKeyDown={onKeyDown}>
      <div
        ref={stage}
        // Focusable by script even when it does not scroll, or zooming out by clicking would drop focus and the arrow keys with it.
        tabIndex={magnified ? 0 : -1}
        role={magnified ? 'group' : undefined}
        aria-label={magnified ? 'Magnified image. Use the arrow keys to move around.' : undefined}
        className={cn('scrollbar-none absolute inset-0 flex focus-visible:-outline-offset-2', magnified ? 'overflow-auto overscroll-contain' : 'touch-pinch-zoom overflow-hidden')}
        onPointerDownCapture={() => {
          dragged.current = false;
        }}
        onPointerMove={pan}
        // Otherwise the browser starts dragging the image file and panning stops.
        onDragStart={(event) => {
          event.preventDefault();
        }}
        {...swipe}
      >
        {/* A shortcut for pointers. The Zoom in button does the same from the keyboard. */}
        <div
          onClick={toggleAt}
          className={cn('relative m-auto shrink-0 select-none', magnified ? 'size-[min(240vmin,87.5rem)] cursor-zoom-out active:cursor-grabbing' : 'size-[min(100vw,100dvh,62rem)] cursor-zoom-in')}
        >
          <CrossfadeImage image={productImage(product, product.images[view])} alt={imageAlt(product, product.images[view])} sizes={magnified ? MAGNIFIED_SIZES : FIT_SIZES} />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 *:pointer-events-auto">
        <IconButton data-autofocus label="Close image view" onClick={onClose} className={cn(control, 'top-3 right-3 sm:top-5 sm:right-5')}>
          <X className="size-5" strokeWidth={1.75} />
        </IconButton>
        <IconButton
          label={magnified ? 'Zoom out' : 'Zoom in'}
          onClick={() => {
            focus.current = { x: 0.5, y: 0.5 };
            setMagnified(!magnified);
          }}
          className={cn(control, 'top-3 right-16 sm:top-5 sm:right-19')}
        >
          {magnified ? <ZoomOut className="size-5" strokeWidth={1.75} /> : <ZoomIn className="size-5" strokeWidth={1.75} />}
        </IconButton>
        <p aria-live="polite" className="absolute top-3 left-3 flex h-11 items-center rounded-control bg-surface px-4 text-sm font-medium tabular-nums big-text:top-17 sm:top-5 sm:left-5">
          <span className="sr-only">Image </span>
          {view + 1} of {total}
          <span className="sr-only">: {product.images[view]?.alt}</span>
        </p>
        {total > 1 && (
          <>
        <IconButton
          label="Previous image"
          onClick={() => {
            show(-1);
          }}
          className={cn(control, 'bottom-5 left-[calc(50%-3.25rem)] sm:top-[calc(50%-1.375rem)] sm:bottom-auto sm:left-5')}
        >
          <ChevronLeft className="size-5.5" strokeWidth={1.75} />
        </IconButton>
        <IconButton
          label="Next image"
          onClick={() => {
            show(1);
          }}
          className={cn(control, 'right-[calc(50%-3.25rem)] bottom-5 sm:top-[calc(50%-1.375rem)] sm:right-5 sm:bottom-auto')}
        >
          <ChevronRight className="size-5.5" strokeWidth={1.75} />
        </IconButton>
          </>
        )}
      </div>
    </div>
  );
}

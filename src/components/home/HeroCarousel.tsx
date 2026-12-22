import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { IconButton } from '@/components/common/IconButton';
import { HERO_SLIDES } from '@/data/home';
import { useIsPageHidden, useReducedMotion } from '@/hooks/use-page-state';
import { useSwipe } from '@/hooks/use-swipe';
import { fullName, getProductBySlug } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { HERO_SIZES, heroImage } from '@/lib/images';

export const AUTOPLAY_MS = 5000;

const slides = HERO_SLIDES.flatMap(({ slug, alt }) => {
  const product = getProductBySlug(slug);
  return product ? [{ slug, alt, name: fullName(product), image: heroImage(slug) }] : [];
});
const wrap = (index: number) => (index + slides.length) % slides.length;

/** One product at a time. It moves on by itself unless someone is using it or prefers less motion. */
export function HeroCarousel() {
  const [active, setActive] = useState(0);
  /** Slides whose photo has arrived (or failed, which must not stop the others). */
  const [settled, setSettled] = useState<readonly number[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const reducedMotion = useReducedMotion();
  const pageHidden = useIsPageHidden();

  const next = wrap(active + 1);
  const running = !hovered && !focused && !pageHidden && !reducedMotion && settled.includes(next);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setAnnouncement('');
      setActive(next);
    }, AUTOPLAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [running, next]);

  const show = (index: number) => {
    setActive(index);
    setAnnouncement(`${slides[index]?.name ?? ''}, ${index + 1} of ${slides.length}`);
  };
  const swipe = useSwipe((direction) => {
    show(wrap(active + direction));
  });

  const current = slides[active];
  if (!current) return null;
  /** The next photo waits for the current one. The rest wait until they are asked for. */
  const isLoaded = (index: number) => index === active || settled.includes(index) || (index === next && settled.includes(active));

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured products"
      className="w-full max-w-[40rem] justify-self-end max-md:justify-self-center"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
      }}
      onFocus={(event) => {
        // A tap also moves focus, but should not stop the slides for good.
        setFocused(event.target.matches(':focus-visible'));
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {/* The frame sets the height of the section. Every photo has the same shape, so nothing moves between slides. */}
      <div className="relative aspect-[3/2] touch-pan-y touch-pinch-zoom" {...swipe}>
        {slides.map((slide, index) => (
          <div
            key={slide.slug}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            aria-hidden={index !== active}
            inert={index !== active}
            // One photo leaves before the next arrives, so two products are never seen on top of each other.
            className={cn('absolute inset-0 transition-opacity motion-reduce:transition-none', index === active ? 'opacity-100 delay-200 duration-250' : 'opacity-0 duration-200')}
          >
            {/* Narrower than the photo, to stay clear of the arrows. The photos are empty there. */}
            <Link to={`/product/${slide.slug}`} draggable={false} className="absolute inset-x-8 inset-y-0 rounded-control">
              <span className="sr-only">View {slide.name}:</span>{' '}
              {isLoaded(index) && (
                <img
                  src={slide.image.src}
                  srcSet={slide.image.srcSet}
                  sizes={HERO_SIZES}
                  width={1400}
                  height={933}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  alt={slide.alt}
                  onLoad={() => {
                    setSettled((before) => (before.includes(index) ? before : [...before, index]));
                  }}
                  onError={() => {
                    setSettled((before) => (before.includes(index) ? before : [...before, index]));
                  }}
                  className="pointer-events-none absolute inset-y-0 -left-8 h-full w-[calc(100%+4rem)] max-w-none object-contain"
                />
              )}
            </Link>
          </div>
        ))}
        <div className="absolute top-1/2 -left-3 z-10 -translate-y-1/2">
          <IconButton
            label="Previous product"
            className="text-soft hover:text-ink"
            onClick={() => {
              show(wrap(active - 1));
            }}
          >
            <ChevronLeft className="size-5" strokeWidth={1.5} aria-hidden />
          </IconButton>
        </div>
        <div className="absolute top-1/2 -right-3 z-10 -translate-y-1/2">
          <IconButton
            label="Next product"
            className="text-soft hover:text-ink"
            onClick={() => {
              show(next);
            }}
          >
            <ChevronRight className="size-5" strokeWidth={1.5} aria-hidden />
          </IconButton>
        </div>
      </div>
      <div className="grid min-h-6 grid-cols-[1fr_auto_1fr] items-center text-xs text-soft">
        <div role="group" aria-label="Choose a product" className="col-start-2 flex">
          {slides.map((slide, index) => (
            <button
              key={slide.slug}
              type="button"
              aria-label={`Show ${slide.name}, ${index + 1} of ${slides.length}`}
              aria-current={index === active ? 'true' : undefined}
              className="group grid size-6 place-items-center rounded-control"
              onClick={() => {
                show(index);
              }}
            >
              <span className={cn('h-1.5 rounded-full transition-[width,background-color]', index === active ? 'w-4 bg-ink' : 'w-1.5 bg-ink/50 group-hover:bg-ink')} />
            </button>
          ))}
        </div>
        <Link to={`/image-credits#${current.slug}`} className="inline-flex min-h-6 items-center justify-self-end underline-offset-4 hover:text-ink hover:underline">
          Photo credits <span className="sr-only">for {current.name}</span>
        </Link>
      </div>
      {/* Only speaks when someone changes the slide, not when it changes by itself. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

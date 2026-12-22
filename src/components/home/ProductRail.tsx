import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconButton } from '@/components/common/IconButton';
import { ProductCard } from '@/components/products/ProductCard';
import type { Product } from '@/types';
import { SectionHeading } from './SectionHeading';

interface ProductRailProps {
  id: string;
  title: string;
  description?: string;
  link: { to: string; label: string };
  products: readonly Product[];
}

/** Native scroll-snap rail. The arrows are a convenience for mouse users; touch and keyboard scroll directly. */
export function ProductRail({ id, title, description, link, products }: ProductRailProps) {
  const rail = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const node = rail.current;
    if (!node) return;
    setEdges({ start: node.scrollLeft < 8, end: node.scrollLeft + node.clientWidth > node.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [measure]);

  const scroll = (direction: 1 | -1) => {
    const node = rail.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node?.scrollBy({ left: direction * node.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
  };
  const arrow = 'border border-line disabled:text-neutral-400 disabled:hover:bg-transparent';

  return (
    <section aria-labelledby={`${id}-heading`} className="pb-[clamp(4rem,8vw,7.5rem)]">
      <div className="shell">
        <SectionHeading
          id={`${id}-heading`}
          title={title}
          description={description}
          link={link}
          actions={
            <div className="hidden gap-1 sm:flex">
              <IconButton
                label={`Previous: ${title}`}
                disabled={edges.start}
                onClick={() => {
                  scroll(-1);
                }}
                className={arrow}
              >
                <ArrowLeft className="size-5" strokeWidth={1.6} />
              </IconButton>
              <IconButton
                label={`Next: ${title}`}
                disabled={edges.end}
                onClick={() => {
                  scroll(1);
                }}
                className={arrow}
              >
                <ArrowRight className="size-5" strokeWidth={1.6} />
              </IconButton>
            </div>
          }
        />
      </div>
      <ul
        ref={rail}
        onScroll={measure}
        className="scrollbar-none flex snap-x snap-mandatory scroll-px-[clamp(min(1rem,5vw),4vw,3.5rem)] gap-3 overflow-x-auto px-[clamp(min(1rem,5vw),4vw,3.5rem)] pb-1 sm:gap-5 min-[90rem]:scroll-px-[calc((100vw-90rem)/2+3.5rem)] min-[90rem]:px-[calc((100vw-90rem)/2+3.5rem)]"
      >
        {products.map((product) => (
          <li key={product.id} className="grid w-[62vw] max-w-80 shrink-0 snap-start grid-cols-1 xs:w-[44vw] sm:w-72 lg:w-80">
            <ProductCard product={product} sizes="(min-width: 640px) 320px, 62vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}

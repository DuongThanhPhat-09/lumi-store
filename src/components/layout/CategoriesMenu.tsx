import { ChevronDown } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Picture } from '@/components/common/Picture';
import { categories } from '@/data/categories';
import { useEnterFrom } from '@/hooks/use-enter-from';
import { cn } from '@/lib/cn';
import { getProductBySlug } from '@/lib/catalog';
import { variantImage } from '@/lib/images';
import { navLinkStyles } from './nav-styles';

/** Click-to-open panel of categories. Closes on Escape, outside click, focus leaving or choosing a link. */
export function CategoriesMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      onBlur={(event) => {
        if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="categories-menu"
        onClick={() => {
          setOpen(!open);
        }}
        className={cn(navLinkStyles, 'gap-1.5', open && 'after:scale-x-100')}
      >
        Categories
        <ChevronDown className={cn('size-4 transition-transform duration-300', open && 'rotate-180')} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <AnimatePresence>{open && <Panel onNavigate={close} />}</AnimatePresence>
    </div>
  );
}

function Panel({ onNavigate }: { onNavigate: () => void }) {
  const initial = useEnterFrom({ opacity: 0, y: -8 });
  return (
    <m.div
      id="categories-menu"
      initial={initial}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-x-0 top-full mt-px border-b border-line bg-canvas"
    >
      <ul className="shell grid grid-cols-8 gap-4 pt-6 pb-8">
        {categories.map((category) => (
          <li key={category.id}>
            <Link to={`/shop?category=${category.id}`} onClick={onNavigate} className="group block">
              <div className="aspect-square overflow-hidden rounded-tile bg-tile">
                <Cover slug={category.coverSlug} />
              </div>
              <p className="mt-3 text-[0.9375rem] font-semibold tracking-tight">{category.name}</p>
              <p className="text-sm text-muted">{category.tagline}</p>
            </Link>
          </li>
        ))}
      </ul>
    </m.div>
  );
}

function Cover({ slug }: { slug: string }) {
  const product = getProductBySlug(slug);
  return product && <Picture image={variantImage(product)} alt="" sizes="160px" className="size-full object-cover group-hover:scale-[1.03]" />;
}

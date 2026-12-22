import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Picture } from '@/components/common/Picture';
import { defaultColor, fullName, getProductBySlug } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import { variantImage } from '@/lib/images';
import type { SearchTarget } from './search-target';

interface SearchOptionProps {
  id: string;
  target: SearchTarget;
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
}

function content(target: SearchTarget) {
  switch (target.kind) {
    case 'category': {
      const cover = getProductBySlug(target.category.coverSlug);
      return { image: cover ? variantImage(cover) : null, title: target.category.name, detail: 'Category' };
    }
    case 'brand':
      return { image: null, title: target.brand, detail: 'Brand' };
    case 'product':
      return { image: variantImage(target.product, defaultColor(target.product)), title: fullName(target.product), detail: `${target.product.type}, ${formatPrice(target.product.price)}` };
    case 'all':
      return { image: null, title: `See all ${target.total} results`, detail: 'Open in the shop with filters' };
  }
}

export function SearchOption({ id, target, active, onHover, onSelect }: SearchOptionProps) {
  const ref = useRef<HTMLLIElement>(null);
  const { image, title, detail } = content(target);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  return (
    // Keyboard selection is handled by the combobox input, as the ARIA pattern requires.
    <li ref={ref} id={id} role="option" aria-selected={active} onPointerMove={onHover} onClick={onSelect} className={cn('flex cursor-pointer items-center gap-4 rounded-tile p-2 transition-colors', active && 'bg-ink/5 outline-1 -outline-offset-1 outline-ink')}>
      <span className="grid size-16 big-text:size-[64px] shrink-0 place-items-center overflow-hidden rounded-[4px] bg-tile">
        {image ? <Picture image={image} alt="" sizes="64px" className="size-full object-cover" /> : <ArrowRight className="size-5" strokeWidth={1.7} aria-hidden="true" />}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold tracking-tight big-text:wrap-anywhere big-text:whitespace-normal">{title}</span>
        <span className="block truncate text-sm text-soft big-text:wrap-anywhere big-text:whitespace-normal">{detail}</span>
      </span>
    </li>
  );
}

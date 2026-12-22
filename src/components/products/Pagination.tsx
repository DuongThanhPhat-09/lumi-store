import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/cn';
import { pageNumbers } from '@/lib/product-filters';

interface PaginationProps {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}

const item = 'grid h-11 min-w-11 place-items-center rounded-control px-2 text-sm font-semibold tabular-nums transition-colors';

/** Real links, so pages can be opened in a new tab, and Back and Forward work. */
export function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount < 2) return null;
  const step = (target: number, label: string, icon: React.ReactNode) =>
    target >= 1 && target <= pageCount ? (
      <Link to={hrefFor(target)} aria-label={label} rel={target < page ? 'prev' : 'next'} className={cn(item, 'border border-line hover:border-ink')}>
        {icon}
      </Link>
    ) : (
      // Kept in place, but not a link: there is nowhere to go.
      <span role="link" aria-label={label} aria-disabled="true" className={cn(item, 'cursor-not-allowed border border-line text-neutral-400')}>
        {icon}
      </span>
    );
  return (
    <nav aria-label="Pages" className="mt-14 border-t border-line pt-6">
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>{step(page - 1, 'Previous page', <ChevronLeft className="size-5" strokeWidth={1.8} aria-hidden="true" />)}</li>
        {pageNumbers(page, pageCount).map((number, index) =>
          number === null ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={number}>
              <Link to={hrefFor(number)} aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} className={cn(item, number === page ? 'bg-ink text-white' : 'hover:bg-ink/5')}>
                {number}
              </Link>
            </li>
          ),
        )}
        <li>{step(page + 1, 'Next page', <ChevronRight className="size-5" strokeWidth={1.8} aria-hidden="true" />)}</li>
      </ul>
    </nav>
  );
}

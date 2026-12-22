import { Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOnFiltersCleared } from '@/hooks/use-catalog-filters';

const SETTLE_MS = 300;

/** Filters the grid as you type, without adding a history entry for every key. */
export function ShopSearch({ query, onSearch }: { query: string; onSearch: (query: string) => void }) {
  const [value, setValue] = useState(query);
  const [seen, setSeen] = useState(query);
  const [sent, setSent] = useState(query);
  const [resets, setResets] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The query changed somewhere else, such as Clear all or the back button. Our own
  // searches come back equal to `sent`, so they never overwrite what is being typed.
  if (query !== seen) {
    setSeen(query);
    if (query !== sent) {
      setSent(query);
      setValue(query);
      setResets(resets + 1);
    }
  }

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [resets],
  );
  useOnFiltersCleared(
    useCallback(() => {
      clearTimeout(timer.current);
      setSent('');
      setValue('');
    }, []),
  );

  return (
    <div className="relative min-w-0 flex-1 basis-[calc(100%-6rem)] big-text:basis-full sm:min-w-56 sm:basis-0">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" strokeWidth={1.8} aria-hidden="true" />
      <input
        type="search"
        aria-label="Search products in this list"
        placeholder="Search products"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          setValue(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            setSent(next.trim());
            onSearch(next.trim());
          }, SETTLE_MS);
        }}
        className="h-11 w-full rounded-control border border-control bg-surface pr-3 pl-10.5 text-base transition-colors placeholder:text-muted hover:border-ink focus-visible:outline-offset-0 sm:text-[0.9375rem]"
      />
    </div>
  );
}

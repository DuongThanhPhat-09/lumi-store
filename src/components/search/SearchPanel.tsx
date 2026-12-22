import { ArrowRight, Search, X } from 'lucide-react';
import { useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import { IconButton } from '@/components/common/IconButton';
import { categories } from '@/data/categories';
import { useRecentSearches } from '@/hooks/use-recent-searches';
import { pluralize } from '@/lib/format';
import { brands } from '@/lib/catalog';
import { searchCatalog } from '@/lib/search';
import { useUiStore } from '@/stores/ui-store';
import { SearchOption } from './SearchOption';
import type { SearchTarget } from './search-target';

const chip = 'inline-flex min-h-10 max-w-full items-center rounded-control border border-line bg-surface px-3.5 py-1.5 text-left wrap-anywhere text-sm font-medium transition-colors hover:border-ink';

/** Combobox: focus stays in the input while arrow keys move through the results. */
export function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const { recent, remember, clear } = useRecentSearches();
  const navigate = useNavigate();
  const openOverlay = useUiStore((state) => state.open);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchCatalog(query), [query]);
  const targets = useMemo<SearchTarget[]>(
    () => [
      ...results.categories.map((category) => ({ kind: 'category' as const, key: category.id, to: `/shop?category=${category.id}`, category })),
      ...results.brands.map((brand) => ({ kind: 'brand' as const, key: `brand-${brand}`, to: `/shop?brand=${encodeURIComponent(brand.toLowerCase())}`, brand })),
      ...results.products.map((product) => ({ kind: 'product' as const, key: product.id, to: `/product/${product.slug}`, product })),
      ...(results.total > results.products.length
        ? [{ kind: 'all' as const, key: 'all', to: `/shop?q=${encodeURIComponent(query.trim())}`, total: results.total }]
        : []),
    ],
    [results, query],
  );

  const change = (value: string) => {
    setQuery(value);
    setActive(-1);
  };
  const go = (to: string) => {
    remember(query);
    onClose();
    void navigate(to);
  };
  /** The button disappears when used. Only for the keyboard: after a tap this would open the phone keyboard over the results. */
  const returnToInput = (event: MouseEvent) => {
    if (event.detail === 0) input.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && targets.length) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current === -1 && step === -1 ? targets.length - 1 : (current + step + targets.length) % targets.length));
    } else if (event.key === 'Enter' && query.trim()) {
      event.preventDefault();
      go(targets[active]?.to ?? `/shop?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const searching = query.trim().length > 0;
  const empty = searching && targets.length === 0;

  return (
    <div className="shell pb-8">
      <div className="flex h-20 items-center gap-3 border-b border-ink sm:h-24">
        <Search className="size-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
        <input
          ref={input}
          // The dialog exists to search, so the field takes focus as it opens.
          autoFocus
          type="text"
          role="combobox"
          aria-label="Search products, brands and categories"
          aria-expanded={targets.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Search the store"
          value={query}
          onChange={(event) => { change(event.target.value); }}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-xl font-medium tracking-tight outline-none placeholder:text-muted sm:text-3xl"
        />
        <IconButton label="Close search" onClick={onClose}>
          <X className="size-6" strokeWidth={1.6} />
        </IconButton>
      </div>

      <p role="status" className="sr-only">
        {searching && (empty ? 'No results' : pluralize(results.total, 'product found', 'products found'))}
      </p>

      <ul id={listId} role="listbox" aria-label="Search results" className="grid grid-cols-1 gap-1 pt-4 empty:hidden md:grid-cols-2">
        {targets.map((target, index) => (
          <SearchOption key={target.key} id={`${listId}-${index}`} target={target} active={index === active} onHover={() => { setActive(index); }} onSelect={() => { go(target.to); }} />
        ))}
      </ul>

      {empty && (
        <div className="py-10">
          <p className="text-heading font-semibold wrap-anywhere">Nothing matches “{query.trim()}”</p>
          <p className="mt-2 max-w-lg text-muted">Try a shorter word, a brand such as Sony, or describe what you need and let the finder narrow it down.</p>
          <button type="button" onClick={() => { openOverlay('finder'); }} className={`${chip} mt-5 gap-2`}>
            Open Smart Product Finder <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {!searching && (
        <div className="grid gap-8 pt-7 md:grid-cols-2">
          {recent.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-4">
                <h3 className="text-sm">Recent searches</h3>
                <button type="button" onClick={(event) => { clear(); returnToInput(event); }} className="text-sm text-muted underline underline-offset-4 hover:text-ink">Clear</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((term) => (
                  <button key={term} type="button" className={chip} onClick={(event) => { change(term); returnToInput(event); }}>{term}</button>
                ))}
              </div>
            </section>
          )}
          <section>
            <h3 className="mb-3 text-sm">Browse a category</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button key={category.id} type="button" className={chip} onClick={() => { go(`/shop?category=${category.id}`); }}>{category.name}</button>
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-3 text-sm">Browse a brand</h3>
            <div className="flex flex-wrap gap-2">
              {brands.map((brand) => (
                <button key={brand} type="button" className={chip} onClick={() => { go(`/shop?brand=${encodeURIComponent(brand.toLowerCase())}`); }}>{brand}</button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

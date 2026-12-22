import { ArrowRight } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Dialog } from '@/components/common/Dialog';
import { products } from '@/data/products';
import { EXAMPLE_QUERIES, findProducts, type FinderResult } from '@/lib/finder';
import { useUiStore } from '@/stores/ui-store';
import { FinderResults } from './FinderResults';
import { headline } from './headline';

export default function FinderDrawer() {
  const isOpen = useUiStore((state) => state.overlay === 'finder');
  const close = useUiStore((state) => state.close);
  return (
    <Dialog open={isOpen} onClose={close} title="Smart Product Finder" className="max-w-lg">
      <Finder onNavigate={close} />
    </Dialog>
  );
}

function Finder({ onNavigate }: { onNavigate: () => void }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<FinderResult | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const run = (text: string) => {
    setQuery(text);
    const next = text.trim() ? findProducts(text, products) : null;
    setResult(next);
    // Names the search, because two searches can end in the same headline and unchanged text is not announced.
    setAnnouncement(next ? `${text.trim()}: ${headline(next)}` : '');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    run(query);
  };

  return (
    <div className="flex flex-col gap-7 p-6">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label htmlFor="finder-query" className="text-heading font-semibold">
          What are you looking for?
        </label>
        <div className="flex items-center rounded-control border border-control bg-surface pr-1.5 transition-colors focus-within:border-ink hover:border-ink">
          <input
            id="finder-query"
            ref={input}
            // Dialog moves focus here as it opens.
            data-autofocus
            type="text"
            autoComplete="off"
            enterKeyHint="search"
            maxLength={160}
            placeholder="Wireless headphones under $150"
            aria-describedby="finder-note"
            value={query}
            onChange={(event) => { setQuery(event.target.value); }}
            className="h-13 min-w-0 flex-1 rounded-control bg-transparent px-4 text-base outline-none placeholder:text-muted"
          />
          <button type="submit" aria-label="Find products" className="grid size-10 shrink-0 place-items-center rounded-[4px] bg-ink text-white transition-colors hover:bg-neutral-700">
            <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <p id="finder-note" className="text-sm text-muted">
          Matches your words against our catalog using fixed rules for product type, budget and use. It is not an AI chatbot.
        </p>
      </form>

      {/* Always present, because a region that arrives together with its text is often not announced. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {result?.status === 'not-understood' && <FinderResults result={result} onNavigate={onNavigate} />}
      {(!result || result.status === 'not-understood') && (
        <section>
          <h3 className="mb-3 text-sm">{result ? 'Try one of these' : 'Examples'}</h3>
          <ul className="flex flex-wrap gap-2">
            {EXAMPLE_QUERIES.map((example) => (
              <li key={example}>
                <button type="button" onClick={(event) => {
                    run(example);
                    // The examples disappear. Only for the keyboard: after a tap this would open the phone keyboard over the results.
                    if (event.detail === 0) input.current?.focus();
                  }} className="min-h-10 rounded-control border border-line bg-surface px-3.5 text-left text-sm font-medium transition-colors hover:border-ink">
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {result && result.status !== 'not-understood' && <FinderResults result={result} onNavigate={onNavigate} />}
    </div>
  );
}

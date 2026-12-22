import { ArrowRight } from 'lucide-react';
import { useUiStore } from '@/stores/ui-store';

/** Quiet entry point to the Smart Product Finder. */
export function FinderPrompt() {
  const open = useUiStore((state) => state.open);
  return (
    <section aria-labelledby="finder-heading" className="shell">
      <div className="grid grid-cols-1 items-center gap-6 border-y border-line py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-14">
        <div>
          <h2 id="finder-heading" className="text-heading">
            Not sure where to start?
          </h2>
          <p className="mt-2 max-w-md text-muted">Describe what you need in a few words. The Smart Product Finder matches it to products in our catalog.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            open('finder');
          }}
          className="flex min-h-15 w-full items-center justify-between gap-4 rounded-control border border-control bg-surface pr-2.5 pl-5 text-left transition-colors hover:border-ink"
        >
          <span className="truncate text-soft big-text:whitespace-normal">
            <span className="sr-only">Open Smart Product Finder. For example: </span>
            Wireless headphones under $150
          </span>
          <span className="grid size-10 shrink-0 place-items-center rounded-[4px] bg-ink text-white">
            <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
        </button>
      </div>
    </section>
  );
}

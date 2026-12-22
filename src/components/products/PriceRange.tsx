import { useCallback, useEffect, useRef, useState } from 'react';
import { useOnFiltersCleared } from '@/hooks/use-catalog-filters';
import { PRICE_STEP as STEP } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { priceLabel } from '@/lib/product-filters';

interface PriceRangeProps {
  bounds: { min: number; max: number };
  min: number | null;
  max: number | null;
  /** Called shortly after a handle stops moving. Null means that end is unrestricted. */
  onCommit: (min: number | null, max: number | null) => void;
}

const SETTLE_MS = 350;

/** Two native sliders on one track, so touch and keyboard both work without extra code. */
export function PriceRange({ bounds: { min: floor, max: ceiling }, min, max, onCommit }: PriceRangeProps) {
  const [low, setLow] = useState(min ?? floor);
  const [high, setHigh] = useState(max ?? ceiling);
  const [seen, setSeen] = useState({ min, max });
  const [sent, setSent] = useState({ min, max });
  const [resets, setResets] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow changes made elsewhere, but not the echo of our own commit, which would
  // otherwise move a handle that is still being dragged.
  if (min !== seen.min || max !== seen.max) {
    setSeen({ min, max });
    if (min !== sent.min || max !== sent.max) {
      setSent({ min, max });
      setLow(min ?? floor);
      setHigh(max ?? ceiling);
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
      setSent({ min: null, max: null });
      setLow(floor);
      setHigh(ceiling);
    }, [floor, ceiling]),
  );

  const update = (nextLow: number, nextHigh: number) => {
    setLow(nextLow);
    setHigh(nextHigh);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = { min: nextLow <= floor ? null : nextLow, max: nextHigh >= ceiling ? null : nextHigh };
      setSent(next);
      onCommit(next.min, next.max);
    }, SETTLE_MS);
  };
  // An address can ask for a price the track does not reach. The text then says what applies, and the handles wait at the nearest end.
  const lowAt = Math.min(Math.max(low, floor), ceiling - STEP);
  const highAt = Math.max(Math.min(high, ceiling), lowAt + STEP);
  const beyond = low > ceiling || high < floor;
  const percent = (value: number) => ((value - floor) / (ceiling - floor)) * 100;
  const shared = { type: 'range', min: floor, max: ceiling, step: STEP, className: 'range-thumb absolute inset-0 h-full w-full' } as const;

  return (
    <div>
      <p className="text-[0.9375rem] tabular-nums lg:text-sm">
        {beyond ? priceLabel(min, max) : `${formatPrice(low)} to ${formatPrice(high)}`}
      </p>
      <div className="relative mx-0.5 h-11 lg:h-8">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-neutral-300" />
        <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink" style={{ left: `${percent(lowAt)}%`, right: `${100 - percent(highAt)}%` }} />
        <input
          {...shared}
          aria-label="Minimum price"
          aria-valuetext={formatPrice(low)}
          value={lowAt}
          onChange={(event) => {
            const next = Math.min(Number(event.target.value), highAt - STEP);
            update(next, Math.max(high, next + STEP));
          }}
        />
        <input
          {...shared}
          aria-label="Maximum price"
          aria-valuetext={formatPrice(high)}
          value={highAt}
          onChange={(event) => {
            const next = Math.max(Number(event.target.value), lowAt + STEP);
            update(Math.min(low, next - STEP), next);
          }}
        />
      </div>
    </div>
  );
}

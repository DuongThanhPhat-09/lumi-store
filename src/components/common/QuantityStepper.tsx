import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  /** Names the item, e.g. "Arc One, Graphite". */
  label: string;
  disabled?: boolean;
}

const stepButton =
  'grid size-11 place-items-center transition-colors hover:bg-ink/5 disabled:text-neutral-400 disabled:hover:bg-transparent aria-disabled:cursor-not-allowed aria-disabled:text-neutral-400 aria-disabled:hover:bg-transparent';

export function QuantityStepper({ value, max, onChange, label, disabled = false }: QuantityStepperProps) {
  // At either end a button stays focusable and only says it is unavailable. With `disabled`, the press that
  // reaches the limit would also drop keyboard focus back to the top of the page.
  const step = (change: 1 | -1) => {
    const next = value + change;
    return { disabled, 'aria-disabled': (!disabled && (next < 1 || next > max)) || undefined, onClick: () => { if (next >= 1 && next <= max) onChange(next); } };
  };
  return (
    <div role="group" aria-label={`Quantity for ${label}`} className="inline-flex items-center rounded-control border border-control/60 bg-surface">
      <button type="button" className={stepButton} aria-label="Decrease quantity" {...step(-1)}>
        <Minus className="size-4" strokeWidth={1.75} />
      </button>
      <output aria-live="polite" className="w-7 text-center text-sm font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" className={stepButton} aria-label="Increase quantity" {...step(1)}>
        <Plus className="size-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}

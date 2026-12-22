import { cn } from '@/lib/cn';
import { STEP_LABELS, type StepIndex } from './steps';

interface StepIndicatorProps {
  current: StepIndex;
  reachable: StepIndex;
  onSelect: (step: StepIndex) => void;
}

export function StepIndicator({ current, reachable, onSelect }: StepIndicatorProps) {
  return (
    <nav aria-label="Checkout steps">
      <p className="mb-3 text-sm text-muted">
        Step {current + 1} of {STEP_LABELS.length + 1}
      </p>
      <ol className="grid grid-cols-3 gap-2 big-text:grid-cols-2 sm:grid-cols-5 sm:gap-3">
        {STEP_LABELS.map((label, index) => {
          const step = index as StepIndex;
          const done = step < current;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={step > reachable}
                aria-current={step === current ? 'step' : undefined}
                onClick={() => {
                  onSelect(step);
                }}
                className={cn(
                  'min-h-11 w-full border-t-2 pt-3 text-left text-sm transition-colors',
                  step === current ? 'border-ink font-semibold' : done ? 'border-ink/40' : 'border-line text-muted',
                )}
              >
                <span className="max-sm:hidden">{index + 1}. </span>
                {label}
                {done && <span className="sr-only"> (completed)</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

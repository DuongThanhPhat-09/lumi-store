import { CreditCard } from 'lucide-react';
import type { FormEvent } from 'react';
import { PAYMENT_METHODS } from '@/lib/orders';
import type { PaymentMethodId } from '@/types';
import { StepActions } from './StepActions';

interface PaymentStepProps {
  value: PaymentMethodId;
  onChange: (value: PaymentMethodId) => void;
  onBack: () => void;
  onContinue: () => void;
}

/** A choice and nothing more. There is deliberately no field for a card number, expiry date or security code. */
export function PaymentStep({ value, onChange, onBack, onContinue }: PaymentStepProps) {
  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <p role="note" className="mb-6 rounded-tile border border-dashed border-control p-4 text-[0.9375rem]">
        <strong>DEMO.</strong> No payment service is connected. Please never enter real payment details on this site.
      </p>
      <fieldset>
        <legend className="sr-only">Choose a demo payment method</legend>
        <div className="grid gap-3">
          {PAYMENT_METHODS.map((method) => (
            <div key={method.id} className="rounded-tile border border-control/60 bg-surface transition-colors hover:border-ink has-checked:border-ink has-checked:ring-1 has-checked:ring-ink">
              <label className="flex cursor-pointer items-start gap-4 p-5">
                <input
                  type="radio"
                  name="payment"
                  value={method.id}
                  checked={value === method.id}
                  onChange={() => {
                    onChange(method.id);
                  }}
                  className="mt-0.5 size-5 shrink-0 accent-ink"
                />
                <span className="flex-1">
                  <span className="block font-semibold">
                    {method.name} <span className="ml-1 rounded-[4px] bg-tile px-1.5 py-0.5 text-xs text-soft">DEMO</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{method.detail}</span>
                </span>
              </label>
              {method.id === 'card' && value === 'card' && (
                <div aria-hidden="true" className="mx-5 mb-5 flex aspect-[1.75] max-w-72 flex-col justify-between rounded-[10px] bg-night p-5 text-white select-none">
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold tracking-widest">DEMO CARD</span>
                    <CreditCard className="size-5" strokeWidth={1.6} />
                  </div>
                  <span className="text-sm text-neutral-400">Illustration only. Nothing to fill in.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </fieldset>
      <StepActions submitLabel="Review order" onBack={onBack} />
    </form>
  );
}

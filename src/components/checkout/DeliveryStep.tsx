import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { DELIVERY_METHODS, FREE_SHIPPING_THRESHOLD, shippingCost } from '@/lib/cart';
import { deliverySchema, type DeliveryDetails } from '@/lib/checkout-schema';
import { formatPrice } from '@/lib/format';
import { StepActions } from './StepActions';

interface DeliveryStepProps {
  subtotal: number;
  /** A demo code covers the delivery. */
  freeDelivery: boolean;
  defaultValues: DeliveryDetails;
  /** Fires on selection so the order total updates straight away. */
  onChange: (values: DeliveryDetails) => void;
  onBack: () => void;
  onComplete: (values: DeliveryDetails) => void;
}

export function DeliveryStep({ subtotal, freeDelivery, defaultValues, onChange, onBack, onComplete }: DeliveryStepProps) {
  const { register, handleSubmit } = useForm<DeliveryDetails>({ resolver: zodResolver(deliverySchema), defaultValues });
  return (
    <form noValidate onSubmit={(event) => void handleSubmit(onComplete)(event)}>
      <fieldset>
        <legend className="sr-only">Choose a delivery method</legend>
        <div className="grid gap-3">
          {DELIVERY_METHODS.map((method) => {
            const cost = freeDelivery ? 0 : shippingCost(subtotal, method.id);
            return (
              <label
                key={method.id}
                className="flex cursor-pointer items-center gap-4 rounded-tile border border-control/60 bg-surface p-5 transition-colors hover:border-ink has-checked:border-ink has-checked:ring-1 has-checked:ring-ink"
              >
                <input
                  type="radio"
                  value={method.id}
                  className="size-5 shrink-0 accent-ink"
                  {...register('method', {
                    onChange: () => {
                      onChange({ method: method.id });
                    },
                  })}
                />
                <span className="flex-1">
                  <span className="block font-semibold">{method.name}</span>
                  <span className="block text-sm text-muted">{method.estimate}</span>
                </span>
                <span className="font-semibold tabular-nums">{cost === 0 ? 'Free' : formatPrice(cost)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <p className="mt-5 text-sm text-muted">Standard delivery is free from {formatPrice(FREE_SHIPPING_THRESHOLD)}. Estimates are illustrative, as nothing ships from this demo.</p>
      <StepActions submitLabel="Continue to payment" onBack={onBack} />
    </form>
  );
}

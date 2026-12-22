import { ChevronDown } from 'lucide-react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { controlStyles, FieldShell, TextField } from '@/components/common/Field';
import { DEMO_ADDRESSES } from '@/data/demo-account';
import { cn } from '@/lib/cn';
import { COUNTRIES, findCountry, type AddressDetails } from '@/lib/checkout-schema';
import { useAccountStore } from '@/stores/account-store';
import { SavedDetails } from './SavedDetails';
import { StepActions } from './StepActions';

interface AddressStepProps {
  form: UseFormReturn<AddressDetails>;
  onBack: () => void;
  onContinue: () => void;
}

export function AddressStep({ form, onBack, onContinue }: AddressStepProps) {
  const {
    control,
    register,
    formState: { errors },
  } = form;
  const defaultAddress = useAccountStore((state) => state.defaultAddress);
  const saved = [...DEMO_ADDRESSES].sort((a, b) => Number(b.id === defaultAddress) - Number(a.id === defaultAddress));
  const needsRegion = findCountry(useWatch({ control, name: 'country' }))?.needsRegion;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <SavedDetails>
        <p>Fill in a saved demo address:</p>
        <div className="mt-1 flex flex-wrap gap-x-6">
          {saved.map(({ id, label, ...address }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                form.reset(address);
              }}
              className="min-h-11 font-semibold text-ink underline underline-offset-4"
            >
              {label}, {address.city}
              {id === defaultAddress && ' (default)'}
            </button>
          ))}
        </div>
      </SavedDetails>
      <div className="grid gap-5 sm:grid-cols-2">
        <FieldShell id="country" label="Country" error={errors.country?.message} className="sm:col-span-2">
          {(aria) => (
            <div className="relative">
              <select {...aria} {...register('country', { deps: errors.region ? ['postalCode', 'region'] : ['postalCode'] })} autoComplete="country" className={cn(controlStyles, 'appearance-none pr-11')}>
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4.5 -translate-y-1/2" strokeWidth={1.8} aria-hidden="true" />
            </div>
          )}
        </FieldShell>
        <TextField id="address" label="Address" autoComplete="street-address" wrapperClassName="sm:col-span-2" error={errors.address?.message} {...register('address')} />
        <TextField id="city" label="City" autoComplete="address-level2" wrapperClassName="sm:col-span-2" error={errors.city?.message} {...register('city')} />
        <TextField id="region" label={needsRegion ? 'State / Province' : 'State / Province (optional)'} autoComplete="address-level1" error={errors.region?.message} {...register('region')} />
        <TextField id="postalCode" label="Postal code" autoComplete="postal-code" error={errors.postalCode?.message} {...register('postalCode')} />
      </div>
      <StepActions submitLabel="Continue to delivery" onBack={onBack} />
    </form>
  );
}

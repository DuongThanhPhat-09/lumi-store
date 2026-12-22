import type { UseFormReturn } from 'react-hook-form';
import { TextField } from '@/components/common/Field';
import { DEMO_PROFILE } from '@/data/demo-account';
import type { ContactDetails } from '@/lib/checkout-schema';
import { SavedDetails } from './SavedDetails';
import { StepActions } from './StepActions';

interface ContactStepProps {
  form: UseFormReturn<ContactDetails>;
  onContinue: () => void;
}

export function ContactStep({ form, onContinue }: ContactStepProps) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onContinue();
      }}
    >
      <SavedDetails>
        <button
          type="button"
          onClick={() => {
            form.reset(DEMO_PROFILE);
          }}
          className="min-h-11 font-semibold text-ink underline underline-offset-4"
        >
          Use the demo profile ({DEMO_PROFILE.fullName})
        </button>
      </SavedDetails>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="fullName" label="Full name" autoComplete="name" wrapperClassName="sm:col-span-2" error={errors.fullName?.message} {...register('fullName')} />
        <TextField id="email" label="Email" type="email" inputMode="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <TextField id="phone" label="Phone" type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
      </div>
      <p className="mt-5 text-sm text-muted">Sample details are fine. Nothing here is sent or saved.</p>
      <StepActions submitLabel="Continue to address" />
    </form>
  );
}

import type { UseFormReturn } from 'react-hook-form';
import { TextField } from '@/components/common/Field';
import type { ContactDetails } from '@/lib/checkout-schema';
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

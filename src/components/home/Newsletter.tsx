import { useState, type FormEvent } from 'react';
import { Button } from '@/components/common/Button';
import { controlStyles, FieldShell } from '@/components/common/Field';
import { isEmail } from '@/lib/is-email';

/** Validates only. The address is never stored or transmitted, and the interface says so. */
export function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [checked, setChecked] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const valid = isEmail(email);
    setChecked(valid);
    setError(valid ? undefined : email.trim() ? 'Enter an email address like name@example.com' : 'Enter your email address');
    if (valid) setEmail('');
  };

  return (
    <section aria-labelledby="newsletter-heading" className="bg-tile">
      <div className="shell grid gap-8 py-16 lg:grid-cols-2 lg:items-start lg:gap-16 lg:py-24">
        <div>
          <h2 id="newsletter-heading" className="max-w-[16ch] text-title">
            New arrivals, once a month.
          </h2>
          <p className="mt-4 max-w-md text-soft">This form is a demonstration. It checks the address you type, but nothing is sent or saved.</p>
        </div>
        <form onSubmit={submit} noValidate className="lg:pt-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <FieldShell id="newsletter-email" label="Email address" error={error} className="flex-1">
              {(aria) => (
                <input
                  {...aria}
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(undefined);
                    setChecked(false);
                  }}
                  className={controlStyles}
                />
              )}
            </FieldShell>
            <Button type="submit" className="h-12 sm:mt-7">
              Check address
            </Button>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm text-soft">
            {checked && 'That address is valid. Because this is a demo, you have not been subscribed and nothing was stored.'}
            {/* Shown by the field. Repeated here so it is announced however the form was sent. */}
            {error && <span className="sr-only">{error}</span>}
          </p>
        </form>
      </div>
    </section>
  );
}

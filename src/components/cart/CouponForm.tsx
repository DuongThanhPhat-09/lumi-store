import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/common/Button';
import { controlStyles } from '@/components/common/Field';
import { cn } from '@/lib/cn';
import { checkCoupon, COUPONS, findCoupon } from '@/lib/coupons';
import { useCartStore } from '@/stores/cart-store';

/** Demo codes. A code that stops applying stays in place with the reason, so it comes back when the cart grows again. */
export function CouponForm({ subtotal }: { subtotal: number }) {
  const code = useCartStore((state) => state.coupon);
  const setCoupon = useCartStore((state) => state.setCoupon);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState('');
  const id = useId();
  const active = findCoupon(code);
  const check = code ? checkCoupon(code, subtotal) : null;

  const apply = (input: string) => {
    const result = checkCoupon(input, subtotal);
    setError(result.ok ? undefined : result.reason);
    if (!result.ok) return;
    setCoupon(result.coupon.code);
    setValue('');
    setStatus(`Demo code ${result.coupon.code} applied`);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    apply(value);
  };

  return (
    <div>
      <p role="status" className="sr-only">
        {status}
      </p>
      {active ? (
        <div className="rounded-control border border-line bg-canvas p-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0">
              <span className="font-semibold">{active.code}</span> <span className="text-muted">Demo promotion: {active.label}</span>
            </p>
            <button
              type="button"
              aria-label={`Remove demo code ${active.code}`}
              onClick={() => {
                setCoupon(null);
                setStatus('Demo code removed');
              }}
              className="-my-1 min-h-11 shrink-0 font-medium underline underline-offset-4"
            >
              Remove
            </button>
          </div>
          {check && !check.ok && <p className="mt-1 text-danger">Not applied: {check.reason}.</p>}
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <label htmlFor={id} className="text-sm font-semibold">
            Demo code
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id={id}
              value={value}
              autoComplete="off"
              autoCapitalize="characters"
              maxLength={30}
              aria-invalid={Boolean(error)}
              aria-describedby={`${id}-help`}
              onChange={(event) => {
                setValue(event.target.value);
                setError(undefined);
              }}
              className={cn(controlStyles, 'h-11 min-w-0 flex-1 uppercase')}
            />
            <Button type="submit" variant="secondary">
              Apply
            </Button>
          </div>
          <div id={`${id}-help`} className="mt-2 text-sm">
            {error && <p className="text-danger">{error}.</p>}
            <p className="text-muted">Demo promotions, for this demo only:</p>
          </div>
          <ul className="mt-1.5 flex flex-wrap gap-2">
            {COUPONS.map((coupon) => (
              <li key={coupon.code}>
                <button
                  type="button"
                  title={coupon.label}
                  aria-label={`Use demo code ${coupon.code}: ${coupon.label}`}
                  onClick={() => {
                    apply(coupon.code);
                  }}
                  className="min-h-9 rounded-control border border-dashed border-control px-2.5 text-xs font-semibold transition-colors hover:border-ink max-lg:min-h-11"
                >
                  {coupon.code}
                </button>
              </li>
            ))}
          </ul>
        </form>
      )}
    </div>
  );
}

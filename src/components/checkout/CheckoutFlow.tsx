import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm, type FieldValues, type UseFormReturn } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { CouponForm } from '@/components/cart/CouponForm';
import { TotalsList } from '@/components/cart/TotalsList';
import { useCart } from '@/hooks/use-cart';
import { addressSchema, contactSchema, type AddressDetails, type ContactDetails, type DeliveryDetails } from '@/lib/checkout-schema';
import { findCoupon } from '@/lib/coupons';
import { createDemoOrder } from '@/lib/orders';
import { useCartStore } from '@/stores/cart-store';
import { useOrderStore } from '@/stores/order-store';
import type { PaymentMethodId } from '@/types';
import { AddressStep } from './AddressStep';
import { ContactStep } from './ContactStep';
import { DeliveryStep } from './DeliveryStep';
import { OrderItems } from './OrderItems';
import { PaymentStep } from './PaymentStep';
import { ReviewStep } from './ReviewStep';
import { StepIndicator } from './StepIndicator';
import { CHECKOUT_STEPS, type StepIndex } from './steps';

/** Checks a form and passes its values on. Returns false when something needs correcting. */
async function save<T extends FieldValues>(form: UseFormReturn<T>, onValid: (values: T) => void): Promise<boolean> {
  let valid = false;
  await form.handleSubmit((values) => {
    valid = true;
    onValid(values);
  })();
  return valid;
}

/**
 * Contact and address details live in this component's state and nowhere else.
 * They disappear when the page is left, refreshed or the demo order is placed.
 */
export function CheckoutFlow() {
  const [step, setStep] = useState<StepIndex>(0);
  // The forms live here rather than in their steps, so nothing typed is lost by moving between steps.
  const contactForm = useForm<ContactDetails>({ resolver: zodResolver(contactSchema), mode: 'onTouched', defaultValues: { fullName: '', email: '', phone: '' } });
  const addressForm = useForm<AddressDetails>({ resolver: zodResolver(addressSchema), mode: 'onTouched', defaultValues: { country: 'US', address: '', city: '', region: '', postalCode: '' } });
  // What passed its check, which is all that later steps show.
  const [contact, setContact] = useState<ContactDetails>();
  const [address, setAddress] = useState<AddressDetails>();
  const [delivery, setDelivery] = useState<DeliveryDetails>({ method: 'standard' });
  const [payment, setPayment] = useState<PaymentMethodId>('card');
  const { lines, totals } = useCart(delivery.method);
  const place = useOrderStore((state) => state.place);
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  // Where the shopper can jump to: everything already completed, plus the step after it.
  const reachable: StepIndex = !contact ? 0 : !address ? 1 : 4;

  /** Going forward checks every form on the way and stops at the first problem, so Review always shows what was typed last. */
  const goTo = async (target: StepIndex) => {
    if (target > step) {
      if (!(await save(contactForm, setContact))) {
        setStep(0);
        return;
      }
      if (target > 1 && !(await save(addressForm, setAddress))) {
        setStep(1);
        return;
      }
    }
    setStep(target);
  };

  const placeOrder = async () => {
    // The confirmation page empties the cart once it is on screen.
    place(createDemoOrder({ lines, totals, delivery: delivery.method, payment }), useCartStore.getState().items);
    await navigate('/order-confirmation', { replace: true });
  };

  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="text-title">Checkout</h1>
      <p role="note" className="mt-5 inline-block rounded-tile border-l-3 border-accent bg-accent/6 px-4 py-3 text-[0.9375rem] font-medium">
        Demo checkout — no payment will be processed.
      </p>
      <div className="mt-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16 xl:gap-24">
        <div className="min-w-0">
          <StepIndicator current={step} reachable={reachable} onSelect={(target) => void goTo(target)} />
          <h2 ref={heading} tabIndex={-1} className="mt-10 text-heading outline-none">
            {CHECKOUT_STEPS[step]}
          </h2>
          <div key={step} className="page-enter mt-6">
            {step === 0 && (
              <ContactStep
                form={contactForm}
                onContinue={() => void goTo(address ? 4 : 1)}
              />
            )}
            {step === 1 && (
              <AddressStep
                form={addressForm}
                onBack={() => {
                  setStep(0);
                }}
                onContinue={() => void goTo(2)}
              />
            )}
            {step === 2 && (
              <DeliveryStep
                subtotal={totals.subtotal}
                freeDelivery={findCoupon(totals.coupon)?.freeShipping ?? false}
                defaultValues={delivery}
                onChange={setDelivery}
                onBack={() => {
                  setStep(1);
                }}
                onComplete={(values) => {
                  setDelivery(values);
                  void goTo(3);
                }}
              />
            )}
            {step === 3 && (
              <PaymentStep
                value={payment}
                onChange={setPayment}
                onBack={() => {
                  setStep(2);
                }}
                onContinue={() => void goTo(4)}
              />
            )}
            {step === 4 && contact && address && (
              <ReviewStep contact={contact} address={address} method={delivery.method} payment={payment} lines={lines} totals={totals} onEdit={setStep} onPlaceOrder={placeOrder} />
            )}
          </div>
        </div>
        {step < 4 && (
          <section aria-labelledby="checkout-summary" className="rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] sm:p-8 lg:sticky lg:top-24">
            <h2 id="checkout-summary" className="text-heading">
              Your order
            </h2>
            <OrderItems lines={lines} />
            <div className="mb-6 border-y border-line py-5">
              <CouponForm subtotal={totals.subtotal} />
            </div>
            <TotalsList totals={totals} shippingLabel={step >= 2 ? 'Shipping' : 'Estimated shipping'} />
          </section>
        )}
      </div>
    </div>
  );
}

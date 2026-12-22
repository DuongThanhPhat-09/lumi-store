import { useState, type ReactNode } from 'react';
import { Button } from '@/components/common/Button';
import { TotalsList } from '@/components/cart/TotalsList';
import { deliveryMethod } from '@/lib/cart';
import { paymentMethod } from '@/lib/orders';
import { findCountry, type AddressDetails, type ContactDetails } from '@/lib/checkout-schema';
import type { CartLine, CartTotals, DeliveryMethodId, PaymentMethodId } from '@/types';
import { OrderItems } from './OrderItems';
import type { StepIndex } from './steps';

interface ReviewStepProps {
  contact: ContactDetails;
  address: AddressDetails;
  method: DeliveryMethodId;
  payment: PaymentMethodId;
  lines: CartLine[];
  totals: CartTotals;
  onEdit: (step: StepIndex) => void;
  onPlaceOrder: () => Promise<void>;
}

function Summary({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-line py-5">
      <div className="min-w-0">
        <h3 className="text-sm text-muted">{title}</h3>
        <div className="mt-1.5 leading-relaxed break-words">{children}</div>
      </div>
      <button type="button" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`} className="-my-2 h-11 shrink-0 text-sm font-semibold underline underline-offset-4">
        Edit
      </button>
    </div>
  );
}

export function ReviewStep({ contact, address, method, payment, lines, totals, onEdit, onPlaceOrder }: ReviewStepProps) {
  const [placing, setPlacing] = useState(false);
  const delivery = deliveryMethod(method);
  return (
    <div>
      <div className="border-t border-line">
        <Summary
          title="Contact"
          onEdit={() => {
            onEdit(0);
          }}
        >
          <p>{contact.fullName}</p>
          <p>{contact.email}</p>
          <p>{contact.phone}</p>
        </Summary>
        <Summary
          title="Shipping address"
          onEdit={() => {
            onEdit(1);
          }}
        >
          <p>{address.address}</p>
          <p>
            {address.city}, {`${address.region} ${address.postalCode}`.trim()}
          </p>
          <p>{findCountry(address.country)?.name}</p>
        </Summary>
        <Summary
          title="Delivery method"
          onEdit={() => {
            onEdit(2);
          }}
        >
          <p>{delivery.name}</p>
          <p className="text-muted">{delivery.estimate}</p>
        </Summary>
        <Summary
          title="Demo payment"
          onEdit={() => {
            onEdit(3);
          }}
        >
          <p>{paymentMethod(payment).name}</p>
          <p className="text-muted">Simulated. No money moves.</p>
        </Summary>
      </div>
      <h3 className="mt-10 text-heading">Items</h3>
      <OrderItems lines={lines} />
      <TotalsList totals={totals} shippingLabel="Shipping" />
      <div className="mt-8 flex flex-col gap-4">
        <Button
          size="lg"
          disabled={placing}
          onClick={() => {
            setPlacing(true);
            void onPlaceOrder();
          }}
        >
          Place demo order
        </Button>
        <p className="text-center text-sm text-muted">This saves a demo order on this device. No payment will be taken, and nothing will be shipped.</p>
      </div>
    </div>
  );
}

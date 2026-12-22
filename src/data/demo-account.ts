import type { AddressDetails, ContactDetails } from '@/lib/checkout-schema';

/** The one identity the demo account offers. The person, address and phone number are made up: example.com and 555-01xx are reserved for examples. */
export const DEMO_PROFILE: ContactDetails = { fullName: 'Demo Shopper', email: 'demo.shopper@example.com', phone: '+1 555 010 0142' };

export interface DemoAddress extends AddressDetails {
  id: string;
  label: string;
}

export const DEMO_ADDRESSES: readonly DemoAddress[] = [
  { id: 'home', label: 'Demo home', country: 'US', address: '100 Example Street', city: 'San Francisco', region: 'California', postalCode: '94107' },
  { id: 'office', label: 'Demo office', country: 'GB', address: '1 Sample Road', city: 'London', region: '', postalCode: 'SW1A 1AA' },
];

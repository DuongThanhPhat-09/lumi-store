import { describe, expect, it } from 'vitest';
import { addressSchema, contactSchema, COUNTRIES, deliverySchema, findCountry } from './checkout-schema';

const contact = { fullName: 'Sample Person', email: 'sample@example.com', phone: '+1 (555) 010-0199' };
const address = { address: '1 Sample Street', city: 'Springfield', region: 'California', postalCode: '94107', country: 'US' };

/** The first message per field, which is the one the form shows. */
function errors(schema: typeof contactSchema | typeof addressSchema, value: unknown): Record<string, string> {
  const result = schema.safeParse(value);
  return result.success ? {} : Object.fromEntries(result.error.issues.toReversed().map((issue) => [issue.path.join('.'), issue.message]));
}

describe('checkout validation', () => {
  it('accepts valid details and trims them', () => {
    expect(contactSchema.parse({ ...contact, fullName: '  Sample Person ', email: ' sample@example.com ' })).toEqual(contact);
    expect(addressSchema.parse(address)).toEqual(address);
  });

  it('names every empty field', () => {
    expect(errors(contactSchema, { fullName: ' ', email: '', phone: '' })).toEqual({ fullName: 'Enter your full name', email: 'Enter your email address', phone: 'Enter your phone number' });
    expect(Object.keys(errors(addressSchema, { address: '', city: '', region: '', postalCode: '', country: 'US' })).sort()).toEqual(['address', 'city', 'postalCode', 'region']);
  });

  it.each(['plain', 'a@b', '@example.com', 'two words@example.com'])('rejects the email %s', (email) => {
    expect(errors(contactSchema, { ...contact, email })).toHaveProperty('email');
  });

  it.each(['12345', 'call me', '1234567890123456'])('rejects the phone number %s', (phone) => {
    expect(errors(contactSchema, { ...contact, phone })).toHaveProperty('phone');
  });

  it.each(COUNTRIES)('accepts the example postal code for $name', ({ code, example }) => {
    expect(errors(addressSchema, { ...address, country: code, postalCode: example })).toEqual({});
  });

  it('checks the postal code against the chosen country, even while other fields are empty', () => {
    expect(errors(addressSchema, { ...address, country: 'CA' })).toEqual({ postalCode: 'Enter a valid Canada postal code, for example M5V 2T6' });
    expect(errors(addressSchema, { ...address, city: '', postalCode: 'ABC' })).toHaveProperty('postalCode');
  });

  it.each(['US', 'CA', 'AU', 'JP'])('needs a state or province in %s', (code) => {
    expect(errors(addressSchema, { ...address, country: code, region: ' ', postalCode: findCountry(code)?.example })).toEqual({ region: 'Enter your state or province' });
  });

  it.each(['GB', 'DE', 'FR', 'SG', 'VN'])('does not need a state or province in %s', (code) => {
    expect(errors(addressSchema, { ...address, country: code, region: '', postalCode: findCountry(code)?.example })).toEqual({});
  });

  it('rejects an unknown country or delivery method', () => {
    expect(errors(addressSchema, { ...address, country: 'ZZ' })).toHaveProperty('country');
    expect(deliverySchema.safeParse({ method: 'drone' }).success).toBe(false);
    expect(deliverySchema.safeParse({ method: 'express' }).success).toBe(true);
  });
});

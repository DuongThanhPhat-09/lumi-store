import { z } from 'zod';

/** `needsRegion`: a postal address there is incomplete without its state, province or prefecture. */
export const COUNTRIES = [
  { code: 'US', name: 'United States', postal: /^\d{5}(-\d{4})?$/, example: '94107', needsRegion: true },
  { code: 'CA', name: 'Canada', postal: /^[A-Z]\d[A-Z][ -]?\d[A-Z]\d$/i, example: 'M5V 2T6', needsRegion: true },
  { code: 'GB', name: 'United Kingdom', postal: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, example: 'SW1A 1AA', needsRegion: false },
  { code: 'AU', name: 'Australia', postal: /^\d{4}$/, example: '2000', needsRegion: true },
  { code: 'DE', name: 'Germany', postal: /^\d{5}$/, example: '10115', needsRegion: false },
  { code: 'FR', name: 'France', postal: /^\d{5}$/, example: '75001', needsRegion: false },
  { code: 'JP', name: 'Japan', postal: /^\d{3}-?\d{4}$/, example: '100-0001', needsRegion: true },
  { code: 'SG', name: 'Singapore', postal: /^\d{6}$/, example: '018956', needsRegion: false },
  { code: 'VN', name: 'Vietnam', postal: /^\d{5,6}$/, example: '700000', needsRegion: false },
] as const;

const countryCodes = COUNTRIES.map((country) => country.code);
export const findCountry = (code: string) => COUNTRIES.find((country) => country.code === code);

const optional = (max = 120) => z.string().trim().max(max, `Keep this under ${max} characters`);
const required = (message: string, max = 120) => optional(max).min(1, message);

export const contactSchema = z.object({
  fullName: required('Enter your full name').refine((value) => value.length === 0 || value.length >= 2, 'Enter your full name'),
  email: z.string().trim().min(1, 'Enter your email address').pipe(z.email('Enter an email address like name@example.com')),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter your phone number')
    .refine((value) => /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')), 'Enter a phone number with 7 to 15 digits'),
});

export const addressSchema = z
  .object({
    address: required('Enter your street address', 200),
    city: required('Enter your city'),
    region: optional(),
    postalCode: required('Enter your postal code', 12),
    country: z.enum(countryCodes, 'Choose a country'),
  })
  .refine(({ country, region }) => region !== '' || !findCountry(country)?.needsRegion, {
    path: ['region'],
    error: 'Enter your state or province',
    // Reported together with the other empty fields.
    when: ({ value }) => typeof (value as { region?: unknown }).region === 'string',
  })
  .refine(({ country, postalCode }) => findCountry(country)?.postal.test(postalCode) ?? false, {
    path: ['postalCode'],
    error: (issue) => {
      const country = findCountry((issue.input as { country: string }).country);
      return country ? `Enter a valid ${country.name} postal code, for example ${country.example}` : 'Enter a valid postal code';
    },
    // Check the format as soon as these two fields are filled in, even if others are still empty.
    when: ({ value }) => {
      const { country, postalCode } = value as { country?: string; postalCode?: string };
      return Boolean(findCountry(country ?? '') && postalCode?.trim());
    },
  });

export const deliverySchema = z.object({ method: z.enum(['standard', 'express'], 'Choose a delivery method') });

export type ContactDetails = z.infer<typeof contactSchema>;
export type AddressDetails = z.infer<typeof addressSchema>;
export type DeliveryDetails = z.infer<typeof deliverySchema>;

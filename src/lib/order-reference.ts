const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** The DEMO prefix keeps a reference from being mistaken for a real order number. */
export function createDemoReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `DEMO-${Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')}`;
}

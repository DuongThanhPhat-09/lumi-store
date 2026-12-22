/** Practical check for obviously wrong addresses. Kept separate so the homepage does not load Zod. */
export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim()) && value.trim().length <= 254;

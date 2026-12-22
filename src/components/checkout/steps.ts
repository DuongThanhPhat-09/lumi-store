export const CHECKOUT_STEPS = ['Contact information', 'Shipping address', 'Delivery method', 'Demo payment', 'Review your order'] as const;
/** The sixth step is the confirmation, which has its own page. */
export const STEP_LABELS = ['Contact', 'Address', 'Delivery', 'Payment', 'Review'] as const;
export type StepIndex = 0 | 1 | 2 | 3 | 4;

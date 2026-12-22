export const CHECKOUT_STEPS = ['Contact information', 'Shipping address', 'Delivery method', 'Review your order'] as const;
export const STEP_LABELS = ['Contact', 'Address', 'Delivery', 'Review'] as const;
export type StepIndex = 0 | 1 | 2 | 3;

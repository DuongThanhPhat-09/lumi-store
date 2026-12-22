import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'inverted' | 'ghost';
export type ButtonSize = 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-white hover:bg-neutral-700 disabled:bg-neutral-300 disabled:text-neutral-600 forced-colors:border',
  secondary: 'border border-ink/80 text-ink hover:bg-ink hover:text-white disabled:border-line disabled:text-muted disabled:hover:bg-transparent',
  inverted: 'bg-white text-ink hover:bg-neutral-200 forced-colors:border',
  ghost: 'text-ink hover:bg-ink/5',
};
/** Labels stay on one line, except where large text leaves no room for them. */
const bigText = 'big-text:h-auto! big-text:min-h-11 big-text:px-4 big-text:py-2 big-text:text-center big-text:whitespace-normal';
const sizes: Record<ButtonSize, string> = { md: 'h-11 px-5 text-sm', lg: 'h-13 px-7 text-[0.9375rem]' };

export const buttonStyles = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-200 active:scale-[0.98] disabled:active:scale-100',
    variants[variant],
    sizes[size],
    bigText,
    className,
  );

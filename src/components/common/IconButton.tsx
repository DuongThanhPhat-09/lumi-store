import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

/** 44px target with a required accessible name. */
export function IconButton({ label, className, children, ...props }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} className={cn('relative grid size-11 shrink-0 place-items-center rounded-control transition-colors hover:bg-ink/5', className)} {...props}>
      {children}
    </button>
  );
}

import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  as?: 'h1' | 'h2';
}

export function EmptyState({ title, children, action, as: Heading = 'h2' }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 py-16 sm:py-24">
      <Heading className="text-title">{title}</Heading>
      <p className="max-w-md text-muted">{children}</p>
      {action && <div className="mt-3 flex flex-wrap gap-3">{action}</div>}
    </div>
  );
}

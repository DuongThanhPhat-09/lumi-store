import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface SectionHeadingProps {
  id?: string;
  title: string;
  description?: string;
  link?: { to: string; label: string };
  actions?: ReactNode;
}

export function SectionHeading({ id, title, description, link, actions }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-10">
      <div>
        <h2 id={id} className="text-title">
          {title}
        </h2>
        {description && <p className="mt-3 max-w-lg text-muted">{description}</p>}
      </div>
      <div className="flex items-center gap-4">
        {link && (
          <Link to={link.to} className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold underline decoration-ink/25 underline-offset-6 transition-colors hover:decoration-ink">
            {link.label}
          </Link>
        )}
        {actions}
      </div>
    </div>
  );
}

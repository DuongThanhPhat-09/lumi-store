import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { cn } from '@/lib/cn';

const links = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/orders', label: 'Demo orders', end: false },
  { to: '/account/addresses', label: 'Addresses', end: true },
  { to: '/wishlist', label: 'Wishlist', end: true },
];

export function AccountLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <p className="text-sm font-semibold text-accent-deep">Demo account</p>
      <h1 className="mt-1 text-title wrap-anywhere">{title}</h1>
      <p role="note" className="mt-4 max-w-2xl text-[0.9375rem] text-muted">
        Everything here is stored in this browser only. It is not a real account, is not synchronized with a server, and disappears when you clear your browser data.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="Demo account">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => cn('flex min-h-11 items-center rounded-control px-4 text-[0.9375rem] font-medium transition-colors', isActive ? 'bg-ink text-white' : 'border border-line hover:border-ink lg:border-transparent lg:hover:border-transparent lg:hover:bg-ink/5')}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

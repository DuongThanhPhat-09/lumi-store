import { Link } from 'react-router';
import { Logo } from '@/components/common/Logo';
import { categories } from '@/data/categories';
import { useUiStore } from '@/stores/ui-store';

const link = 'inline-flex min-h-9 items-center text-[0.9375rem] text-neutral-300 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-white';
const heading = 'mb-3 text-sm font-semibold text-white';

const explore = [
  { to: '/shop', label: 'Shop all' },
  { to: '/shop?sort=newest', label: 'New arrivals' },
  { to: '/shop?discount=5', label: 'Offers' },
  { to: '/account', label: 'Demo account' },
  { to: '/account/orders', label: 'Demo orders' },
  { to: '/about', label: 'About' },
  { to: '/image-credits', label: 'Image credits' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
];

export function Footer() {
  const open = useUiStore((state) => state.open);
  return (
    <footer className="bg-night text-neutral-300">
      <div className="shell grid gap-12 pt-16 pb-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.6fr] lg:pt-20">
        <div>
          <Link to="/" aria-label="LUMI home" className="inline-block focus-visible:outline-white">
            <Logo inverted className="h-6 w-auto" />
          </Link>
          <p className="mt-5 max-w-60 text-[0.9375rem]">The devices people talk about, in one calm place.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className={heading}>Explore</h2>
          <ul>
            {explore.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={link}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  open('finder');
                }}
                className={link}
              >
                Smart Product Finder
              </button>
            </li>
          </ul>
        </nav>
        <nav aria-label="Categories">
          <h2 className={heading}>Categories</h2>
          <ul>
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/shop?category=${category.id}`} className={link}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className={heading}>About this demo</h2>
          <p className="max-w-sm text-[0.9375rem] leading-relaxed">
            LUMI Store is a frontend portfolio project, not a shop. The products are real models, but prices, stock, ratings and reviews are sample data. LUMI is not affiliated with or endorsed by any manufacturer, and all trademarks belong to their owners. Checkout takes no payment, and nothing you type is sent anywhere.
          </p>
        </div>
      </div>
      <div className="shell">
        <p className="border-t border-white/10 py-6 text-sm text-neutral-400">LUMI Store V2.0. A portfolio demonstration, not a real shop.</p>
      </div>
    </footer>
  );
}

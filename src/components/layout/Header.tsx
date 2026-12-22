import { Heart, Menu, Search, ShoppingBag, UserRound } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { IconButton } from '@/components/common/IconButton';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/cn';
import { pluralize } from '@/lib/format';
import { selectCartCount, useCartStore } from '@/stores/cart-store';
import { useUiStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import { CategoriesMenu } from './CategoriesMenu';
import { navLinkStyles } from './nav-styles';

/** Icons keep their size when the browser font grows, which leaves room for the logo. The badge grows upwards, off the icon. */
const control = 'size-[44px]!';

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span
      key={count}
      aria-hidden="true"
      className="page-enter absolute right-[2px] bottom-[22px] grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[0.6875rem] leading-none font-bold text-white tabular-nums"
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

export function Header() {
  const open = useUiStore((state) => state.open);
  const cartCount = useCartStore(selectCartCount);
  const wishlistCount = useWishlistStore((state) => state.productIds.length);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas">
      <div className="shell relative flex h-16 items-center">
        <IconButton
          label="Open menu"
          onClick={() => {
            open('menu');
          }}
          className={cn(control, '-ml-[10px] lg:hidden')}
        >
          <Menu className="size-[22px]" strokeWidth={1.6} />
        </IconButton>
        <Link to="/" aria-label="LUMI home" className="max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2 max-lg:px-[10px] max-lg:py-3 lg:mr-12">
          <Logo className="h-4.5 w-auto lg:h-5" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          <NavLink to="/shop" className={navLinkStyles}>
            Shop
          </NavLink>
          <CategoriesMenu />
          {/* A plain link: this is a filter of the shop, and only one item should be marked as the current page. */}
          <Link to="/shop?discount=5" className={navLinkStyles}>
            Offers
          </Link>
          <NavLink to="/about" className={navLinkStyles}>
            About
          </NavLink>
        </nav>
        <div className="-mr-[10px] ml-auto flex items-center">
          <IconButton
            label="Search"
            onClick={() => {
              open('search');
            }}
            className={control}
          >
            <Search className="size-[20px]" strokeWidth={1.7} />
          </IconButton>
          <Link to="/account" aria-label="Demo account" className="hidden size-11 place-items-center rounded-control transition-colors hover:bg-ink/5 lg:grid">
            <UserRound className="size-5" strokeWidth={1.7} aria-hidden="true" />
          </Link>
          <Link to="/wishlist" aria-label={`Wishlist, ${pluralize(wishlistCount, 'item')}`} className="relative hidden size-11 place-items-center rounded-control transition-colors hover:bg-ink/5 lg:grid">
            <Heart className="size-5" strokeWidth={1.7} />
            <CountBadge count={wishlistCount} />
          </Link>
          <IconButton
            label={`Cart, ${pluralize(cartCount, 'item')}`}
            onClick={() => {
              open('cart');
            }}
            className={control}
          >
            <ShoppingBag className="size-[20px]" strokeWidth={1.7} />
            <CountBadge count={cartCount} />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

import { Link } from 'react-router';
import { Dialog } from '@/components/common/Dialog';
import { categories } from '@/data/categories';
import { useUiStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';

const large = 'flex min-h-14 items-center justify-between text-2xl font-semibold tracking-tight';
const small = 'flex min-h-11 items-center justify-between text-[1.0625rem]';

export function MobileMenu() {
  const isOpen = useUiStore((state) => state.overlay === 'menu');
  const open = useUiStore((state) => state.open);
  const close = useUiStore((state) => state.close);
  const wishlistCount = useWishlistStore((state) => state.productIds.length);

  return (
    <Dialog open={isOpen} onClose={close} title="Menu" placement="left">
      <nav aria-label="Mobile" className="flex flex-col gap-6 px-6 py-4">
        <ul>
          <li>
            <Link to="/shop" onClick={close} className={large}>
              Shop all
            </Link>
          </li>
          <li>
            <Link to="/shop?discount=5" onClick={close} className={large}>
              Offers
            </Link>
          </li>
          <li>
            <Link to="/account" onClick={close} className={large}>
              Demo account
            </Link>
          </li>
          <li>
            <Link to="/about" onClick={close} className={large}>
              About
            </Link>
          </li>
          <li>
            <Link to="/wishlist" onClick={close} className={large}>
              Wishlist <span className="text-base font-medium text-muted tabular-nums">{wishlistCount}</span>
            </Link>
          </li>
        </ul>
        <div className="border-t border-line pt-6">
          <h3 className="mb-2 text-sm font-medium text-muted">Categories</h3>
          <ul>
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/shop?category=${category.id}`} onClick={close} className={small}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-line pt-3">
          <button
            type="button"
            onClick={() => {
              open('finder');
            }}
            className={`${small} w-full text-left`}
          >
            Smart Product Finder
          </button>
        </div>
      </nav>
    </Dialog>
  );
}

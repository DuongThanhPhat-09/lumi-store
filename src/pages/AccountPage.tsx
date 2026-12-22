import { Link } from 'react-router';
import { AccountLayout } from '@/components/account/AccountLayout';
import { OrderList } from '@/components/account/OrderList';
import { Button, ButtonLink } from '@/components/common/Button';
import { ProductGrid } from '@/components/products/ProductGrid';
import { DEMO_PROFILE } from '@/data/demo-account';
import { usePageTitle } from '@/hooks/use-page-title';
import { getProductById } from '@/lib/catalog';
import { pluralize } from '@/lib/format';
import { useAccountStore } from '@/stores/account-store';
import { useOrderStore } from '@/stores/order-store';
import { useRecentlyViewedStore } from '@/stores/recently-viewed-store';
import { useUiStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';

export default function AccountPage() {
  const signedIn = useAccountStore((state) => state.signedIn);
  usePageTitle(signedIn ? 'Demo account' : 'Demo sign-in');
  return signedIn ? <Overview /> : <SignIn />;
}

function SignIn() {
  const signIn = useAccountStore((state) => state.signIn);
  return (
    <div className="shell grid grid-cols-1 gap-10 pt-14 pb-24 lg:grid-cols-2 lg:gap-20 lg:pt-24">
      <div>
        <h1 className="max-w-[14ch] text-title">Try the store with a demo account</h1>
        <p className="mt-5 max-w-md leading-relaxed text-soft">
          There is no password and no registration, because this is not a real sign-in. The button below switches on one made-up shopper, so you can see how the account pages work.
        </p>
      </div>
      <section aria-labelledby="identity-heading" className="rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] sm:p-8">
        <h2 id="identity-heading" className="text-heading">
          Your demo identity
        </h2>
        <dl className="mt-5 grid gap-3 text-[0.9375rem]">
          <div>
            <dt className="text-sm text-muted">Name</dt>
            <dd className="font-semibold">{DEMO_PROFILE.fullName}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Email (reserved example address)</dt>
            <dd className="font-semibold wrap-anywhere">{DEMO_PROFILE.email}</dd>
          </div>
        </dl>
        <Button size="lg" onClick={signIn} className="mt-7 w-full">
          Continue as Demo Shopper
        </Button>
        <p className="mt-4 text-sm text-muted">Stored only in this browser. Please do not enter a real password anywhere on this site. It never asks for one.</p>
        <p className="mt-4 text-sm">
          <Link to="/account/orders" className="font-semibold underline underline-offset-4">
            View demo orders
          </Link>{' '}
          without the demo account.
        </p>
      </section>
    </div>
  );
}

function Overview() {
  const signOut = useAccountStore((state) => state.signOut);
  const notify = useUiStore((state) => state.notify);
  const orders = useOrderStore((state) => state.orders);
  const saved = useWishlistStore((state) => state.productIds.length);
  const recentIds = useRecentlyViewedStore((state) => state.productIds);
  const recent = recentIds.flatMap((id) => getProductById(id) ?? []).slice(0, 4);
  return (
    <AccountLayout title={`Hello, ${DEMO_PROFILE.fullName}`}>
      <section aria-labelledby="profile-heading" className="rounded-tile border border-line bg-surface p-[min(1.5rem,7.5vw)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="profile-heading" className="text-heading">
              Demo profile
            </h2>
            <p className="mt-3 wrap-anywhere">{DEMO_PROFILE.email}</p>
            <p>{DEMO_PROFILE.phone}</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              signOut();
              notify('You left the demo account');
            }}
          >
            Leave demo account
          </Button>
        </div>
      </section>
      <section aria-labelledby="orders-heading" className="mt-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="orders-heading" className="text-heading">
            Latest demo orders
          </h2>
          {orders.length > 0 && (
            <Link to="/account/orders" className="min-h-9 text-sm font-semibold underline underline-offset-4">
              All {orders.length}
            </Link>
          )}
        </div>
        {orders.length > 0 ? <OrderList orders={orders.slice(0, 3)} /> : <p className="text-muted">No demo orders on this device yet. Finish the demo checkout to see one here.</p>}
      </section>
      <section aria-labelledby="saved-heading" className="mt-12">
        <h2 id="saved-heading" className="text-heading">
          Wishlist
        </h2>
        <p className="mt-2 mb-4 text-muted">{saved === 0 ? 'Nothing saved yet.' : `${pluralize(saved, 'product')} saved.`}</p>
        <ButtonLink to={saved === 0 ? '/shop' : '/wishlist'} variant="secondary">
          {saved === 0 ? 'Browse products' : 'Open wishlist'}
        </ButtonLink>
      </section>
      {recent.length > 0 && (
        <section aria-labelledby="viewed-heading" className="mt-12">
          <h2 id="viewed-heading" className="mb-5 text-heading">
            Recently viewed
          </h2>
          <ProductGrid products={recent} />
        </section>
      )}
    </AccountLayout>
  );
}
